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
 const authored=await fetch(base+'/v2/research-papers.v1.json').then(r=>{assert(r.ok);return r.json();});
 assert.equal(receipt.existingAuthoredPapers,authored.papers.length);
 assert.equal(receipt.distinctEditionIdentities,239+authored.papers.length);
 assert(authored.papers.some(p=>p.id==='paper:contracts-public-assets'));
 assert.equal(receipt.mappedSubtopics,176);
 assert.equal(receipt.unmappedSubtopics.length,0);
 for(const width of [360,390,768]){
  const ctx=await browser.newContext({viewport:{width,height:850},javaScriptEnabled:false});
  const page=await ctx.newPage();
  await page.goto(base+'/v2/kos/money.html',{waitUntil:'domcontentloaded'});
  const card=page.locator('#knowledge-canonical-budget-2026');
  assert.equal(await card.count(),1);
  assert((await card.innerText()).includes('$128,202,143'));
  if(!await card.locator('details').evaluate(d=>d.open))await card.locator('details summary').click();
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
 await page.goto(base+'/',{waitUntil:'domcontentloaded'});
 assert.equal(await page.locator('main > section').first().getAttribute('id'),'rrr','Ask Q must be the first homepage tile');
 assert.equal(await page.locator('#contracts-public-assets h2 a').getAttribute('href'),'/v2/research/contracts-public-assets.html');
 await page.locator('#contracts-public-assets h2 a').click();
 assert((await page.locator('h1').innerText()).includes('Contracts & Public Assets'));
 assert.equal(await page.locator('#cases article').count(),7);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Contracts hub mobile overflow');
 await page.goto(base+'/v2/research/pueblo-airport-hangar-2026-11-26.html',{waitUntil:'domcontentloaded'});
 assert((await page.locator('h1').innerText()).includes('Pueblo Memorial Airport'));
 await page.goto(base+'/',{waitUntil:'domcontentloaded'});
 await page.locator('#rrr-query').fill('What happened at Aspen Acres?');
 await page.locator('#rrr-form button[type=submit]').click();
 await page.waitForURL('**/v2/kos/ask.html?**');
 await page.waitForFunction(()=>document.querySelector('#ask-kos-results')?.textContent.includes('319'),{},{timeout:20000});
 assert((await page.locator('#qified-output').inputValue()).includes('319'),'First tile automatically supplies research');
 reports.push({rrrFirstTile:true,oneSubmitAnswer:true});
 const link=base+'/v2/kos/ask.html?q='+encodeURIComponent('Pueblo’s 2026 adopted budget: what the ordinance actually authorizes')+'&record='+encodeURIComponent('paper:canonical-budget-2026');
 await page.goto(link,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#ask-kos-results')?.textContent.includes('$128,202,143'),{},{timeout:20000});
 assert((await page.locator('#ask-kos-status').innerText()).includes('exact published record'));
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'KOS mobile horizontal overflow');
 assert((await page.locator('#qified-output').inputValue()).includes('$128,202,143'));
 await page.goto(base+'/v2/record.html?id=connected%3Areg-025',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.querySelector('#record-body')?.textContent.includes('What our research already establishes'),{},{timeout:20000});assert((await page.locator('#record-body').innerText()).includes('319'));assert.equal(await page.locator('#record-body .qp-followup-form').count(),1);
 await page.goto(base+'/v2/kos/ask.html?q='+encodeURIComponent('Aspen Acres long-term recovery and regional shock absorption')+'&record=connected%3Areg-025',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.querySelector('#ask-kos-results')?.textContent.includes('319'),{},{timeout:20000});await page.locator('#qified-kind').selectOption('update');assert((await page.locator('#qified-output').inputValue()).includes('LATEST AVAILABLE RESEARCH BASELINE'));assert((await page.locator('#qified-output').inputValue()).includes('319'));assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Aspen mobile overflow');
 await page.goto(base+'/v2/research/county-budget-recovery-2026.html',{waitUntil:'domcontentloaded'});assert((await page.locator('.qp-scenario-table').innerText()).includes('0.7020M'));assert.equal(await page.locator('.qp-followup-form').count(),1);
 await ctx.close();
 reports.push({exactKOS:true,edition:'paper:canonical-budget-2026',aspenRecord:true,automaticProduct:true,datedFallback:true,budgetScenarios:true});
 const toolsReceipt=await fetch(base+'/v2/tools/restoration-receipt.v1.json').then(r=>r.json());
 assert.equal(toolsReceipt.calculatorForms,12);
 const checks=[
  ['resilience-tools','form[data-rs-tool="recovery-gap"]','output','$5,000.00'],
  ['regional-transition-tools','form[data-regional-model="budget"]','[data-result]','$33,300'],
  ['museums-culture-tools','#culture-calc','#results','$950,000']
 ];
 const tc=await browser.newContext({viewport:{width:360,height:850}});
 for(const [slug,form,result,expected] of checks){
  const p=await tc.newPage();await p.goto(base+'/v2/tools/'+slug+'.html',{waitUntil:'domcontentloaded'});
  await p.locator(form+' button[type=submit]').click();
  const resultNode=slug==='museums-culture-tools'?p.locator(result):p.locator(form+' '+result);
  assert((await resultNode.innerText()).includes(expected),slug+' worked result mismatch: '+await resultNode.innerText());
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Restored tool mobile overflow: '+slug);
  reports.push({restoredTool:slug,workedExample:true,width:360});
  await p.close();
 }

 const cp=await tc.newPage();
 await cp.goto(base+'/v2/tools/civic-figures.html',{waitUntil:'domcontentloaded'});
 await cp.waitForFunction(()=>document.querySelector('#cf-count')?.textContent.includes('121 matching figures'));
 await cp.locator('#cf-search').fill('Police');
 assert((await cp.locator('#cf-records').innerText()).includes('43,655,487'));
 assert(await cp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Civic figures mobile overflow');
 await cp.goto(base+'/v2/tools/civic-math.html',{waitUntil:'domcontentloaded'});
 assert.equal(await cp.locator('#tool option').count(),11);
 await cp.locator('#example').click();
 await cp.locator('#calc button[type=submit]').click();
 assert((await cp.locator('#output').innerText()).includes('Practice / hold'));
 assert(await cp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Civic math mobile overflow');
 await cp.close();
 reports.push({civicFigures:121,civicCalculators:11,practiceHold:true,width:360});

 await tc.close();
 console.log('Q_PUEBLO_KNOWLEDGE_BROWSER_AUDIT '+JSON.stringify({reports,failures:0}));
}finally{await browser.close();}
