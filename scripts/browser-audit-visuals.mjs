// Browser audit for accessible public visual explainers and mobile navigation.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(path.join(process.env.AUDIT_TOOLS,'package.json'));
const {chromium}=require('playwright'),axe=require('axe-core');
const base='http://127.0.0.1:8765',results=[];
const browser=await chromium.launch({headless:true});
const visualNames=['topics','sources','connected','entities','decisions','money','stages','timeline','proof','ai'];
try{
 for(const width of [390,768,1440]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
  const errors=[],failed=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('requestfailed',r=>{if(r.url().startsWith(base))failed.push(r.url());});
  const response=await page.goto(base+'/v2/visuals.html',{waitUntil:'networkidle'});
  assert.equal(response.status(),200,'Visual Explorer route');
  await page.waitForFunction(()=>/Showing the published/.test(document.querySelector('#qp-visual-status')?.textContent||''),{timeout:12000});
  for(const name of visualNames)assert(await page.locator('[data-visual="'+name+'"] > *').count()>0,name+' did not render');
  assert(await page.locator('.qp-vis-bars li').count()>10,'Bar comparison absent');
  assert.equal(await page.locator('svg[role="img"]').count(),2,'Both interconnection diagrams should render');
  const select=page.locator('#qp-visual-issue');
  await select.selectOption({index:2});
  assert(await page.locator('#visual-connected .qp-vis-associations a').count()>1,'Subject edges not linked');
  await page.evaluate(axe.source);
  const audit=await page.evaluate(async()=>window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));
  const serious=audit.violations.filter(v=>['serious','critical'].includes(v.impact));
  const layout=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,nav:[...document.querySelectorAll('header.site .nav-links a')].map(x=>({text:x.textContent.trim(),left:x.getBoundingClientRect().left,right:x.getBoundingClientRect().right})),frame:document.querySelector('.qp-vis-graph-scroller')?.getBoundingClientRect().width}));
  assert(layout.scroll<=layout.width+3,'Body horizontal overflow '+JSON.stringify(layout));
  assert(layout.nav.every(x=>x.left>=-1&&x.right<=layout.width+1),'Clipped header link '+JSON.stringify(layout.nav));
  assert.equal(errors.length,0,'JS exceptions '+errors.join('; '));
  assert.equal(failed.length,0,'Local network failures '+failed.join('; '));
  assert.equal(serious.length,0,'Serious a11y '+serious.map(x=>x.id).join(','));
  results.push({width,renderedVisuals:visualNames.length,barItems:await page.locator('.qp-vis-bars li').count(),graphs:2,seriousA11y:0,jsErrors:0,failedLocalRequests:0,mobileHeaderClipped:false});
  await page.close();
 }
 // Professional Atlas linked views, scoped independently from the existing visual explorer.
 for(const width of [320,768,1440]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce',acceptDownloads:true});
  const errors=[],external=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',req=>{if(/^https?:/.test(req.url())&&!req.url().startsWith(base+'/'))external.push(req.url());});
  const res=await page.goto(base+'/v2/maps.html',{waitUntil:'networkidle'});
  assert.equal(res.status(),200);
  const root=page.locator('#atlas-visual-model');
  await root.locator('#av-export').waitFor({state:'visible'});
  await page.waitForFunction(()=>document.querySelectorAll('#av-canvas svg').length===6);
  assert.equal(await root.locator('#av-table tbody tr').count(),3);
  await root.locator('#av-zone').selectOption('1');
  assert.equal(await root.locator('#av-table tbody tr').count(),1);
  await root.locator('#av-domain').selectOption('energy');
  assert.match(await root.locator('#av-title').textContent(),/Energy capacity/);
  for(const v of ['map','bars','timeline','flow','network','matrix','table','dashboard']){
   await root.locator('#av-view').selectOption(v);
   assert.equal(await root.locator('#av-canvas svg').count(),v==='table'?0:v==='dashboard'?6:1);
  }
  await root.locator('#av-view').selectOption('map');
  await root.locator('#av-supply').uncheck();
  assert(!((await root.locator('#av-canvas').textContent()).includes('Supply ')));
  await root.locator('#av-loss').fill('51');
  assert(await root.locator('#av-export').isDisabled());
  assert.match(await root.locator('#av-summary').textContent(),/blocked/i);
  await root.locator('#av-reset').click();
  assert.equal(await root.locator('#av-canvas svg').count(),6);
  for(const fmt of ['json','csv','svg','html','vega','print']){
   await root.locator('#av-format').selectOption(fmt);
   const [download]=await Promise.all([page.waitForEvent('download'),root.locator('#av-export').click()]);
   const file=await download.path();assert(file);
   const data=fs.readFileSync(file,'utf8');assert(data.length>100,fmt+' empty output');
   if(fmt==='json'){const out=JSON.parse(data);assert.equal(out.model.classification,'SIMULATED_SYNTHETIC');assert.equal(out.model.publicationAuthorized,false);}
   if(fmt==='csv')assert.equal(data.trim().split('\n').length,16);
   if(fmt==='svg')assert(data.includes('SIMULATED / SYNTHETIC'));
   if(fmt==='html'||fmt==='print')assert.equal((data.match(/<svg /g)||[]).length,6);
   if(fmt==='vega')assert.equal(JSON.parse(data).data.values.length,15);
  }
  const local=page.locator('#atlas-local-research');
  const fixture={schema:'q10.atlas.local-research.v1',datasetId:'browser-fixture',source:'Synthetic audit only',concept:'Audit measurement',unit:'units',rights:'LOCAL_ONLY',entities:[{id:'a',label:'Area A'},{id:'b',label:'Area B'}],periods:['2024','2025'],observations:[{entity:'a',period:'2024',value:12},{entity:'b',period:'2025',value:9}]};
  await local.locator('#al-file').setInputFiles({name:'audit.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
  await local.locator('#al-tools').waitFor({state:'visible'});
  assert.match(await local.locator('#al-table').textContent(),/Unknown/);
  for(const v of ['comparison','timeline','matrix','table']){await local.locator('#al-view').selectOption(v);assert.equal(await local.locator('#al-canvas svg').count(),v==='table'?0:1);}
  assert(await local.locator('#al-export').isDisabled());
  await local.locator('#al-rights').check();
  const [localDownload]=await Promise.all([page.waitForEvent('download'),local.locator('#al-export').click()]);
  const localData=JSON.parse(fs.readFileSync(await localDownload.path(),'utf8'));
  assert.equal(localData.selection.classification,'USER_SUPPLIED_UNVERIFIED');
  assert.equal(localData.selection.rows.filter(r=>r.value===null).length,2);
  await local.locator('#al-clear').click();assert(await local.locator('#al-tools').isHidden());
  await page.evaluate(axe.source);
  const audit=await page.evaluate(async()=>window.axe.run(document.querySelector('#atlas-visual-model'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));
  const serious=audit.violations.filter(v=>['serious','critical'].includes(v.impact));
  assert.equal(serious.length,0,'Atlas a11y '+serious.map(v=>v.id).join(','));
  const layout=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,page:document.documentElement.scrollWidth,model:document.querySelector('#atlas-visual-model').getBoundingClientRect().width}));
  assert(layout.page<=layout.viewport+3,'Atlas body overflow '+JSON.stringify(layout));
  assert.equal(errors.length,0,'Atlas page errors '+errors.join(';'));
  assert.equal(external.length,0,'Unexpected remote requests '+external.join(';'));
  fs.mkdirSync('release-audit',{recursive:true});
  await root.locator('#av-view').selectOption('bars');
  await root.screenshot({path:'release-audit/atlas-visual-'+width+'.png'});
  results.push({width,atlasLinkedViews:7,downloadFormats:6,seriousA11y:0,jsErrors:0,externalRequests:0});
  await page.close();
 }
}finally{await browser.close();}
fs.mkdirSync('release-audit',{recursive:true});fs.writeFileSync('release-audit/qpueblo-visuals-browser-audit.json',JSON.stringify(results,null,2)+'\n');
console.log('PASS Q Pueblo visual and mobile nav browser audit '+JSON.stringify(results));
