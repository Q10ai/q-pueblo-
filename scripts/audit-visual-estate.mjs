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
    const data=await page.evaluate(async()=>{
     const visible=e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&getComputedStyle(e).visibility!=='hidden';};
     const box=e=>{const b=e.getBoundingClientRect();return {width:Math.round(b.width),height:Math.round(b.height),x:Math.round(b.x),y:Math.round(b.y)};};
     const artwork=[...document.querySelectorAll('img,.art,.qp-atlas-preview,.qp-visual-picture,.qp-original-scene')].filter(visible).map(e=>{const c=getComputedStyle(e);return {tag:e.tagName,cls:typeof e.className==='string'?e.className:'',src:e.currentSrc||c.backgroundImage,position:c.backgroundPosition,size:c.backgroundSize,fit:c.objectFit,box:box(e),naturalWidth:e.naturalWidth||null,naturalHeight:e.naturalHeight||null,broken:e.tagName==='IMG'&&e.complete&&!e.naturalWidth,alt:e.getAttribute('alt')};});
     const cards=[...document.querySelectorAll('.subject-tile,.qp-top10-tile,.qp-directory-tile,.qp-visual-card,.qp-vis-tile')].filter(visible).map(e=>{const c=getComputedStyle(e);return {class:e.className,label:(e.innerText||'').trim().slice(0,120),box:box(e),border:c.borderTopColor,borderWidth:c.borderTopWidth,radius:c.borderRadius};});
     // Artwork acceptance is separate from link/decode success. Record the actual tile placement.
     const tileNodes=[...document.querySelectorAll('.subject-tile,.qp-top10-tile,.qp-directory-tile,.qp-visual-card,.qp-vis-tile,.qp-feature-tile,.qp-restored-visual-tile,.qp-q10-service-card')].filter(visible);
     const fingerprints=new Map();
     const fingerprint=async(img,key)=>{
      if(!img||!img.naturalWidth||!img.naturalHeight)return null;
      if(fingerprints.has(key))return fingerprints.get(key);
      const result=(()=>{try{
       const canvas=document.createElement('canvas');canvas.width=9;canvas.height=8;
       const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,9,8);
       const p=ctx.getImageData(0,0,9,8).data;
       const l=i=>.299*p[i*4]+.587*p[i*4+1]+.114*p[i*4+2];
       let bits='';for(let y=0;y<8;y++)for(let x=0;x<8;x++)bits+=l(y*9+x)>l(y*9+x+1)?'1':'0';
       return bits;
      }catch{return null;}})();
      fingerprints.set(key,result);return result;
     };
     const tileArt=await Promise.all(tileNodes.map(async(tile,index)=>{
      const label=(tile.querySelector('.tile-title,.qp-feature-label strong,.qp-top10-copy strong,h2,h3')?.textContent||tile.getAttribute('aria-label')||tile.innerText||'').trim().replace(/\s+/g,' ').slice(0,180);
      const href=tile.getAttribute('data-record-href')||tile.getAttribute('href')||tile.querySelector('a[href]')?.getAttribute('href')||null;
      const art=tile.querySelector('.art,.qp-research-picture,.qp-visual-art-slot,.qp-contact-picture,.qp-top10-art,.qp-support-art')||tile;
      const img=(art.tagName==='IMG'?art:art.querySelector('img'))||tile.querySelector('img');
      const sheet=art.querySelector('svg image')||tile.querySelector('svg image');
      const svg=sheet?.closest('svg'),vb=svg?.viewBox?.baseVal;
      const computed=getComputedStyle(art),background=computed.backgroundImage;
      const url=img?.currentSrc||img?.src||sheet?.getAttribute('href')||sheet?.getAttribute('xlink:href')||background.match(/url\(["']?([^"')]+)["']?\)/)?.[1]||null;
      let source=url;try{if(url){const u=new URL(url,location.href);source=u.origin===location.origin?u.pathname:u.href;}}catch{}
      const b=box(art),nativeWidth=img?.naturalWidth||null,nativeHeight=img?.naturalHeight||null;
      const sheetDerived=!!(sheet&&vb)||/pueblo-(entry|report)-art\.webp/.test(source||'')||art.matches('.qp-original-scene,.qp-isolated-scene');
      const effectiveWidth=sheet&&vb?vb.width:nativeWidth,effectiveHeight=sheet&&vb?vb.height:nativeHeight;
      const effectiveDensity=effectiveWidth&&effectiveHeight&&b.width&&b.height?Math.min(effectiveWidth/b.width,effectiveHeight/b.height):null;
      const issues=[];
      if(!source)issues.push('no-resolved-artwork');
      if(sheetDerived)issues.push('legacy-sheet-crop');
      if(effectiveWidth&&effectiveHeight&&Math.min(effectiveWidth,effectiveHeight)<768)issues.push('small-native-source');
      if(effectiveDensity!==null&&effectiveDensity<2)issues.push('low-effective-pixel-density');
      if(source&&!img&&!sheet)issues.push('background-source-needs-native-size-review');
      if(img&&(!nativeWidth||!nativeHeight))issues.push('image-not-decoded');
      return {index,label,href,source,artBox:b,nativeWidth,nativeHeight,effectiveWidth,effectiveHeight,effectiveDensity,sheetDerived,issues,dHash:sheetDerived?null:await fingerprint(img,source)};
     }));
     const smallControls=[...document.querySelectorAll('button,input:not([type=hidden]),select,summary')].filter(visible).map(e=>({label:(e.innerText||e.getAttribute('aria-label')||e.name||'').trim().slice(0,80),box:box(e)})).filter(x=>x.box.height<24||x.box.width<24);
     return {title:document.title,overflow:Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth),artwork,cards,smallControls,tileArt};
    });
    const key=crypto.createHash('sha256').update(route).digest('hex').slice(0,16)+'-'+width+'.jpg';
    if(width===390||width===1440)await page.screenshot({path:path.join(views,key),type:'jpeg',quality:80,fullPage:route==='index.html'||route==='v2/index.html',timeout:20000});
    report.rendered.push({route,width,http:response?.status(),errors,...data,screenshot:width===390||width===1440?key:null});
   }catch(e){report.rendered.push({route,width,error:String(e),errors});}finally{page.off('pageerror',handler);}
  }
  await context.close();
 }));
 }finally{await browser.close();report.rendered.sort((a,b)=>a.route.localeCompare(b.route)||a.width-b.width);save();}
}
// Report only: candidates for visual review, never an automated aesthetic certification.
const canonicalRoute=r=>r==='v2/index.html'?'index.html':r;
const placements=report.rendered.filter(r=>r.width===390&&canonicalRoute(r.route)===r.route).flatMap(r=>(r.tileArt||[]).map(t=>({route:r.route,...t})));
const bySource=new Map(),byIdentity=new Map();
for(const t of placements){
 const identity=t.route+'|'+t.index+'|'+t.label+'|'+(t.href||'');
 if(byIdentity.has(identity))continue;byIdentity.set(identity,t);
 if(t.source){if(!bySource.has(t.source))bySource.set(t.source,[]);bySource.get(t.source).push(t);}
}
const reuse=[...bySource.entries()].map(([source,items])=>({source,placements:items.map(({route,label,href,index})=>({route,label,href,index}))})).filter(x=>x.placements.length>1);
const distinct=[...bySource.values()].map(items=>items.find(t=>t.dHash)).filter(Boolean);
const similarity=[];
for(let i=0;i<distinct.length;i++)for(let j=i+1;j<distinct.length;j++){
 const a=distinct[i],b=distinct[j];if(a.dHash.length!==b.dHash.length)continue;
 let distance=0;for(let k=0;k<a.dHash.length;k++)if(a.dHash[k]!==b.dHash[k])distance++;
 if(distance<=6)similarity.push({sourceA:a.source,sourceB:b.source,labelA:a.label,labelB:b.label,distance});
}
report.visualAcceptance={status:base?'REVIEW_REQUIRED':'NOT_RENDERED',scope:'390px canonical pages; root/v2 homepage alias deduplicated',placements:byIdentity.size,sourceReuse:reuse,nearDuplicateCandidates:similarity,qualityExceptions:[...byIdentity.values()].filter(t=>t.issues.length),limitations:['Source reuse is flagged even when intentional; adjudicate distinct subjects versus genuine aliases.','dHash is a screening heuristic, not proof of visual uniqueness.','Native-size checks cannot detect artificial upscaling; inspect master provenance and rendered artwork.','Human style review is still required.']};
save();
console.log(JSON.stringify({sourcePages:pages.length,stylesheets:css.length,assets:art.length,missingReferences:report.source.missingReferences.length,renderedChecks:report.rendered.length,renderFailures:report.rendered.filter(x=>x.error||x.http>=400||x.overflow>3||x.errors?.length||x.artwork?.some(a=>a.broken)).length,output:out}));
