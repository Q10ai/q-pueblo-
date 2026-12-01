import assert from 'node:assert/strict';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(path.join(process.env.AUDIT_TOOLS,'package.json')),{chromium}=require('playwright');
const browser=await chromium.launch({headless:true});
try{for(const width of [360,390,768,1440]){
 const page=await browser.newPage({viewport:{width,height:900}});
 await page.goto('http://127.0.0.1:8766/',{waitUntil:'networkidle'});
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


 await page.close();
}}finally{await browser.close();}
console.log('PASS actual clean production layout at phone, tablet and desktop widths');
