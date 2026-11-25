import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import path from 'node:path';
const require=createRequire(path.join(process.env.AUDIT_TOOLS,'package.json'));
const {chromium}=require('playwright');
const base='http://127.0.0.1:8766';
const browser=await chromium.launch({headless:true});
const reports=[];
try{
 const res=await fetch(base+'/v2/research/knowledge-projection-receipt.v1.json');
 assert(res.ok,'Projected research receipt must be available');
 const receipt=await res.json();
 assert.equal(receipt.canonicalEditions,18);
 assert.equal(receipt.livingEditions,53);
 assert.equal(receipt.distinctEditionIdentities,215);
 assert(receipt.mappedSubtopics>93);
 for(const width of [360,390,768]){
  const ctx=await browser.newContext({viewport:{width,height:850},javaScriptEnabled:false});
  const page=await ctx.newPage();
  await page.goto(base+'/v2/kos/money.html',{waitUntil:'domcontentloaded'});
  const card=page.locator('#knowledge-canonical-budget-2026');
  assert.equal(await card.count(),1);
  assert((await card.innerText()).includes('$128,202,143'));
  await card.locator('details summary').click();
  assert((await card.locator('.qp-authored-body').innerText()).includes('$43,655,487'));
  const link=await card.locator('a[download]').getAttribute('href');
  const download=await fetch(base+link);
  assert(download.ok);assert((await download.text()).includes('$43,655,487'));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Mobile horizontal overflow');
  await ctx.close();
  reports.push({width,offlineReading:true,download:true});
 }
 const ctx=await browser.newContext({viewport:{width:390,height:850}});
 const page=await ctx.newPage();
 const link=base+'/v2/kos/ask.html?q='+encodeURIComponent('Pueblo’s 2026 adopted budget: what the ordinance actually authorizes')+'&record='+encodeURIComponent('paper:canonical-budget-2026');
 await page.goto(link,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#ask-kos-results')?.textContent.includes('$128,202,143'),{},{timeout:20000});
 assert((await page.locator('#ask-kos-status').innerText()).includes('exact published record'));
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'KOS mobile horizontal overflow');
 await ctx.close();
 reports.push({exactKOS:true,edition:'paper:canonical-budget-2026'});
 console.log('Q_PUEBLO_KNOWLEDGE_BROWSER_AUDIT '+JSON.stringify({reports,failures:0}));
}finally{await browser.close();}
