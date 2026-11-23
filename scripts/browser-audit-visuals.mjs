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
}finally{await browser.close();}
fs.mkdirSync('release-audit',{recursive:true});fs.writeFileSync('release-audit/qpueblo-visuals-browser-audit.json',JSON.stringify(results,null,2)+'\n');
console.log('PASS Q Pueblo visual and mobile nav browser audit '+JSON.stringify(results));
