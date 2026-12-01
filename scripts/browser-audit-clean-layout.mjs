import assert from 'node:assert/strict';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(path.join(process.env.AUDIT_TOOLS,'package.json')),{chromium}=require('playwright');
const browser=await chromium.launch({headless:true});
try{for(const width of [360,390,768,1440,1920]){
 const page=await browser.newPage({viewport:{width,height:900}});
 await page.goto('http://127.0.0.1:8766/',{waitUntil:'networkidle'});
 const frame=await page.evaluate(()=>{
  const box=s=>{const e=document.querySelector(s),b=e?.getBoundingClientRect();return b?{x:b.x,y:b.y,w:b.width,h:b.height,right:b.right,bottom:b.bottom}:null};
  const img=document.querySelector('.qp-top-masthead img'),banner=box('.qp-top-masthead'),art=box('.qp-top-masthead img');
  return {banner,art,nav:box('header.site .nav-inner'),welcome:box('.qp-compact-welcome'),discovery:box('.qp-first-discovery'),topic:box('#subject-jump'),needs:box('#resident-needs'),prompt:box('#q10-prompt-builder'),contacts:box('#contact-pueblo'),fit:img&&getComputedStyle(img).objectFit,loaded:img?.complete&&img.naturalWidth>0,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth};
 });
 assert(frame.loaded&&frame.fit==='contain'&&frame.art.y>=frame.banner.y-1&&frame.art.bottom<=frame.banner.bottom+1,'Full original banner must fit without cropping');
 assert(frame.banner.h<=246,'Masthead uses too much vertical space');
 for(const k of ['nav','welcome','discovery','needs','prompt','contacts']){
  assert(frame[k]&&Math.abs(frame[k].x-frame.banner.x)<=2&&Math.abs(frame[k].right-frame.banner.right)<=2,'Shared frame mismatch: '+k+' at '+width);
 }
 assert(frame.topic.h>=47&&frame.topic.bottom<650,'Direct subject selector must be readable and near the top');
 assert(frame.welcome.h<180,'Welcome consumes too much vertical space');
 assert(frame.overflow<=3,'Horizontal page overflow at '+width);
 const budget=page.locator('#budget-focus .qp-finance-feature');
 assert.equal(await budget.count(),2,'Two budget cards expected');
 const budgetMetrics=()=>budget.evaluateAll(cards=>cards.map(c=>{const b=c.getBoundingClientRect(),t=c.querySelector('.tile-body').getBoundingClientRect();return {ratio:t.width/b.width,inside:t.left>=b.left&&t.right<=b.right+1,height:b.height};}));
 assert((await budgetMetrics()).every(x=>x.ratio>=.53&&x.inside&&x.height<360),'Budget card text squeezed or clipped');
 // Reproduce the reported missing-art layout without depending on image-network failure.
 await budget.first().locator('img').evaluate(img=>img.remove());
 assert((await budgetMetrics())[0].ratio>=.85,'Budget text must span the card if art is absent');
 await page.reload({waitUntil:'networkidle'});
 const prompt=await page.locator('#q10-prompt-builder').boundingBox();
 assert(prompt&&prompt.x>=0&&prompt.x+prompt.width<=width+1,'Prompt Builder exceeds viewport');
 const contacts=await page.locator('#contact-pueblo .qp-contact-tile').evaluateAll(cards=>cards.map(c=>{const b=c.getBoundingClientRect(),t=c.querySelector('.tile-body').getBoundingClientRect();return t.width/b.width;}));
 assert(contacts.length===6&&contacts.every(x=>x>.8),'Contact card copy squeezed');


 // Direct discovery: one link from home to named topic index and one to entity directory.
 const direct=page.locator('nav[aria-label="Find information directly"]');
 assert.equal(await direct.count(),1);
 await direct.getByRole('link',{name:'Who & what is involved?'}).click();
 await page.waitForURL('**/v2/who-what.html');
 assert((await page.locator('[data-entity-card]').count())>=76,'Recovered entity directory missing baseline entries');
 await page.locator('#entity-find').fill('PEDCO');
 assert((await page.locator('[data-entity-card]:visible').count())>0,'Entity search returned no known PEDCO record');
 await page.locator('#entity-find').fill('');
 await page.locator('#subject-economy h3 a').click();
 await page.waitForURL('**/v2/kos/economy.html');
 assert.equal(await page.locator('#who-involved').count(),1,'Subject must connect directly to entities');
 assert.equal(await page.locator('nav[aria-label="Jump to information"] a[href="#scope"]').count(),1);
 await page.close();
}}finally{await browser.close();}
console.log('PASS actual clean production layout at phone, tablet and desktop widths');
