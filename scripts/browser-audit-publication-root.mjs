import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(path.join(process.env.AUDIT_TOOLS,'package.json')),{chromium}=require('playwright'),axe=require('axe-core');
const browser=await chromium.launch({headless:true}),rows=[];
try{for(const width of [390,768,1440]){
 const page=await browser.newPage({viewport:{width,height:900}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/',{waitUntil:'networkidle'});
 assert.equal(await page.locator('[data-entry-card]').count(),26);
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

 await page.waitForFunction(()=>document.querySelector('#guided-explorer')?.dataset.ready==='true');
 await page.locator('#guide-areas > button.guide-option').first().click();
 assert(await page.locator('#guide-level-3').isVisible(),'Direct topic must reveal detailed choices');
 await page.locator('#guide-topics button').first().click();
 const href=await page.locator('#guide-views a').first().getAttribute('href');assert(href.startsWith('/v2/'));
 await page.evaluate(axe.source);
 const audit=await page.evaluate(async()=>window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));
 const bad=audit.violations.filter(v=>['serious','critical'].includes(v.impact));assert.equal(bad.length,0);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
 assert.equal(errors.length,0);rows.push({width,rootEntrances:26,guidedPath:href,seriousAccessibility:bad.length,javascriptErrors:errors.length});
 await page.close();
}}finally{await browser.close();}
fs.mkdirSync('release-audit',{recursive:true});fs.writeFileSync('release-audit/v2-promoted-root-browser.json',JSON.stringify(rows,null,2)+'\n');
console.log('PASS promoted homepage at phone, tablet and desktop sizes');
