import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
const root=path.resolve(process.argv[2]||'public');
const out=path.resolve(process.argv[3]||'release-audit/visual-estate');
const base=process.env.QP_VISUAL_BASE;
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isSymbolicLink()?[]:e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
const rel=f=>path.relative(root,f).split(path.sep).join('/');
const all=walk(root), pages=all.filter(f=>f.endsWith('.html')), css=all.filter(f=>f.endsWith('.css'));
const art=all.filter(f=>/\.(webp|png|jpe?g|svg|gif|avif)$/i.test(f)).map(f=>({path:rel(f),bytes:fs.statSync(f).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')}));
const references=[];
const add=(file,src,kind)=>{if(!src||/^(data:|https?:|#|\/\/)/i.test(src)||!/\.(webp|png|jpe?g|svg|gif|avif)(?:[?#]|$)/i.test(src))return;let target;try{target=decodeURIComponent(new URL(src,'https://local.invalid/'+rel(file)).pathname).replace(/^\/+/,'');}catch{return;}references.push({file:rel(file),target,kind,exists:fs.existsSync(path.join(root,target))});};
for(const f of [...pages,...css]){const raw=fs.readFileSync(f,'utf8');for(const m of raw.matchAll(/\b(?:src|poster)\s*=\s*["']([^"']+)["']/gi))add(f,m[1],'attribute');for(const m of raw.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi))add(f,m[1],'css');for(const m of raw.matchAll(/\bsrcset\s*=\s*["']([^"']+)["']/gi))for(const src of m[1].split(','))add(f,src.trim().split(/\s+/)[0],'srcset');}
const report={schema:'qp.visual-estate-audit.v1',root,source:{pages:pages.length,stylesheets:css.length,assets:art,missingReferences:references.filter(x=>!x.exists),repeatedReferences:art.map(a=>({asset:a.path,placements:references.filter(r=>r.target===a.path)})).filter(x=>x.placements.length>1),identicalFiles:art.filter((a,i)=>art.findIndex(b=>a.sha256===b.sha256)!==i),oversizeEditorialAssets:art.filter(a=>a.bytes>200000)},rendered:[],limitations:['Reference reuse is a candidate for editorial review, not necessarily a duplicate scene.','Artwork authenticity, perceptual similarity and aesthetic quality require human visual review.','Viewport screenshots do not replace manual testing of all interactive states.']};
fs.mkdirSync(out,{recursive:true});
const save=()=>fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
save();
if(base){
 if(!process.env.AUDIT_TOOLS)throw Error('AUDIT_TOOLS required for rendered scan');
 const require=createRequire(path.join(process.env.AUDIT_TOOLS,'package.json'));
 const {chromium}=require('playwright');
 const browser=await chromium.launch({headless:true});
 const widths=[320,390,768,1440];
 const routes=pages.map(rel).filter(p=>p!=='404.html');
 const queue=routes.flatMap(route=>widths.map(width=>({route,width})));
 const views=path.join(out,'screenshots');fs.mkdirSync(views,{recursive:true});
 try{await Promise.all(Array.from({length:4},async()=>{
  const context=await browser.newContext({reducedMotion:'reduce',serviceWorkers:'block'});
  await context.route('**/*',route=>{const u=route.request().url();return u.startsWith(base+'/')||u.startsWith('data:')||u.startsWith('blob:')?route.continue():route.abort();});
  const page=await context.newPage();
  for(let item; (item=queue.shift());){
   const {route,width}=item,errors=[];
   const handler=e=>errors.push(e.message);page.on('pageerror',handler);
   try{
    await page.setViewportSize({width,height:900});
    const response=await page.goto(base+'/'+route,{waitUntil:'load',timeout:20000});
    await page.evaluate(async()=>{const imgs=[...document.images];for(const img of imgs)img.loading='eager';await Promise.race([Promise.allSettled(imgs.map(i=>i.decode())),new Promise(r=>setTimeout(r,1800))]);});
    const data=await page.evaluate(()=>{
     const visible=e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&getComputedStyle(e).visibility!=='hidden';};
     const box=e=>{const b=e.getBoundingClientRect();return {width:Math.round(b.width),height:Math.round(b.height),x:Math.round(b.x),y:Math.round(b.y)};};
     const artwork=[...document.querySelectorAll('img,.art,.qp-atlas-preview,.qp-visual-picture,.qp-original-scene')].filter(visible).map(e=>{const c=getComputedStyle(e);return {tag:e.tagName,cls:typeof e.className==='string'?e.className:'',src:e.currentSrc||c.backgroundImage,position:c.backgroundPosition,size:c.backgroundSize,fit:c.objectFit,box:box(e),naturalWidth:e.naturalWidth||null,naturalHeight:e.naturalHeight||null,broken:e.tagName==='IMG'&&e.complete&&!e.naturalWidth,alt:e.getAttribute('alt')};});
     const cards=[...document.querySelectorAll('.subject-tile,.qp-top10-tile,.qp-directory-tile,.qp-visual-card,.qp-vis-tile')].filter(visible).map(e=>{const c=getComputedStyle(e);return {class:e.className,label:(e.innerText||'').trim().slice(0,120),box:box(e),border:c.borderTopColor,borderWidth:c.borderTopWidth,radius:c.borderRadius};});
     const smallControls=[...document.querySelectorAll('button,input:not([type=hidden]),select,summary')].filter(visible).map(e=>({label:(e.innerText||e.getAttribute('aria-label')||e.name||'').trim().slice(0,80),box:box(e)})).filter(x=>x.box.height<24||x.box.width<24);
     return {title:document.title,overflow:Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth),artwork,cards,smallControls};
    });
    const key=crypto.createHash('sha256').update(route).digest('hex').slice(0,16)+'-'+width+'.jpg';
    if(width===390||width===1440)await page.screenshot({path:path.join(views,key),type:'jpeg',quality:65,fullPage:false,timeout:10000});
    report.rendered.push({route,width,http:response?.status(),errors,...data,screenshot:width===390||width===1440?key:null});
   }catch(e){report.rendered.push({route,width,error:String(e),errors});}finally{page.off('pageerror',handler);}
  }
  await context.close();
 }));
 }finally{await browser.close();report.rendered.sort((a,b)=>a.route.localeCompare(b.route)||a.width-b.width);save();}
}
console.log(JSON.stringify({sourcePages:pages.length,stylesheets:css.length,assets:art.length,missingReferences:report.source.missingReferences.length,renderedChecks:report.rendered.length,renderFailures:report.rendered.filter(x=>x.error||x.http>=400||x.overflow>3||x.errors?.length||x.artwork?.some(a=>a.broken)).length,output:out}));
