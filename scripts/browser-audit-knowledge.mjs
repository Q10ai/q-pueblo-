import {decodeAuditImage} from './audit-image-decode.mjs';
import {financeTileArt} from './project-homepage.mjs';
import {entranceArt,toolsArt} from './project-taco-home.mjs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import path from 'node:path';
const require=createRequire(path.join(process.env.AUDIT_TOOLS,'package.json'));
const linkPolicy=createRequire(import.meta.url)('../public/v2/public-link-policy.js');
const {chromium}=require('playwright');
const base='http://127.0.0.1:8766';
const browser=await chromium.launch({headless:true});
const reports=[];
async function assertAlignedTopicDoors(page) {
 const metrics=await page.evaluate(()=>{
  const cards=[...document.querySelectorAll('.qp-explore-grid > li > .qp-family-door')];
  const rows=new Map();let clipped=[],art=[];
  for(const card of cards){
   const b=card.getBoundingClientRect(),summary=card.querySelector('summary');
   const row=Math.round(b.top);if(!rows.has(row))rows.set(row,[]);
   rows.get(row).push(b.height);
   const copy=summary.querySelector('.ke-card-copy'),img=summary.querySelector('img');const sb=summary.getBoundingClientRect(),ib=img.getBoundingClientRect();art.push({id:card.id,w:ib.width/sb.width,h:ib.height/sb.height,fit:getComputedStyle(img).objectFit});
   if(b.left< -1||b.right>innerWidth+1||summary.scrollWidth>summary.clientWidth+2||copy.scrollWidth>copy.clientWidth+2)clipped.push(copy.textContent);
  }
  return {count:cards.length,rows:[...rows.values()],clipped,art};
 });
 assert.equal(metrics.count,12);
 assert(metrics.art.every(a=>a.w>=.98&&a.h>=.98&&a.fit==='cover'),'Illustration fills the whole clickable tile: '+JSON.stringify(metrics.art));
 const utilities=await page.locator('.qp-compact-tools>a').evaluateAll(xs=>xs.map(a=>({id:a.id,height:a.getBoundingClientRect().height,images:a.querySelectorAll('img').length})));
 assert.equal(utilities.length,3);assert(utilities.every(a=>a.height>=44&&a.height<=72&&a.images===0),'Three compact top tools with usable tap targets '+JSON.stringify(utilities));
 assert(await page.locator('#help-first').evaluate(el=>{const b=el.getBoundingClientRect();return b.height<=155&&[...el.querySelectorAll('a[href^="tel:"]')].every(a=>a.getBoundingClientRect().height>=44)}),'Compact help strip with direct emergency calls');
 assert(await page.locator('#qp-front-search-open').evaluate(el=>{const b=el.getBoundingClientRect();return b.height>=44&&b.height<130&&el.querySelectorAll('img').length===0&&el.querySelectorAll('svg').length===1}),'Single compact Search utility, not a cropped image banner');
 assert.equal(await page.locator('.qp-welcome-art').count(),0,'Unrelated welcome montage removed');
 assert(await page.locator('.qp-compact-welcome').evaluate(w=>{const b=w.getBoundingClientRect(),d=w.querySelector(':scope>div').getBoundingClientRect();return getComputedStyle(w).display==='block'&&d.width/b.width>=.95&&b.height<330&&d.height>60}),'Welcome is compact, readable and uses the original navy-gold brand under the unchanged header');
 assert(metrics.rows.every(row=>Math.max(...row)-Math.min(...row)<=2),'Closed cards align across each row: '+JSON.stringify(metrics));
 assert.equal(metrics.clipped.length,0,'Topic titles and descriptions fit their cards: '+JSON.stringify(metrics));
}
async function openHomepageReadingPaths(page) {
 const panels=page.locator('.ke-home-group');
 assert.equal(await panels.count(),5,'Five resident reading paths');
 assert(await page.locator('#qp-front-search-open').isVisible(),'One search entrance is available without opening a topic');
 assert.equal(await page.locator('#qp-front-search-open').count(),1);
 assert.equal(await page.locator('#ke-front-q').count(),0);
 assert.equal(await page.locator('#subject-search').count(),0,'No legacy duplicate search input');
 assert.equal(await page.locator('main form[role="search"],main input[type="search"]').count(),0,'No search field outside its flyout');
 assert.equal(await page.locator('main a[href="/v2/library.html"]').count(),1,'Only the single homepage search entrance links to the library search');
 await assertAlignedTopicDoors(page);
 if(await page.evaluate(()=>innerWidth<=700)){
  const helpDoor=page.locator('#qp-home-help');await helpDoor.locator(':scope > summary').press('Enter');assert(await helpDoor.evaluate(e=>{const b=e.getBoundingClientRect(),g=e.closest('.qp-explore-grid').getBoundingClientRect();return e.open&&b.width/g.width>=.95&&e.querySelector('.qp-family-guide').getBoundingClientRect().width>=b.width*.8}),'Expanded help spans the mobile grid, with readable guidance');await helpDoor.locator(':scope > summary').press('Enter');assert.equal(await helpDoor.evaluate(e=>e.open),false);
 }
 assert(await page.evaluate(()=>{const help=document.querySelector('#help-first'),welcome=document.querySelector('.qp-welcome-scene'),tools=document.querySelector('.qp-top-tools'),last=document.querySelector('#qp-door-research'),search=document.querySelector('#qp-front-search-open');return help.nextElementSibling===tools&&tools.nextElementSibling===welcome&&tools.contains(search)&&!!(welcome.compareDocumentPosition(last)&Node.DOCUMENT_POSITION_FOLLOWING)}),'Help, compact top tools, welcome, topic entrances');
 const ai=page.locator('#qp-ai-intro');
 assert(await ai.isVisible(),'AI introduction is immediately accessible');
 assert(await page.evaluate(()=>document.querySelector('.qp-welcome-scene').nextElementSibling===document.querySelector('#qp-ai-intro')),'AI section follows welcome directly');
 assert.equal(await page.locator('#qp-ai-reading').evaluate(e=>e.open),false);
 assert.equal(await ai.locator('.qp-ai-quick a').count(),3);
 await ai.locator('#qp-ai-reading>summary').click();
 assert(await ai.locator('#ai-future').isVisible(),'Original AI research tiles open from the welcome');
 assert.equal(await ai.locator('.qp-ai-pathways section').count(),4);
 for(const href of await ai.locator('.qp-ai-pathways a[href^="/"]').evaluateAll(es=>es.map(e=>e.getAttribute('href'))))assert((await fetch(base+href)).ok,'AI resource is reachable: '+href);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Expanded AI section fits viewport');
 for(const panel of await panels.all()){
  assert.equal(await panel.evaluate(e=>e.open),false,'Reading path starts collapsed');
  await panel.locator(':scope > summary').click();
  assert.equal(await panel.evaluate(e=>e.open),true,'Reading path opens through its public summary');
 }
}
try{
 const conceptPage=await browser.newPage({viewport:{width:390,height:850}});
 await conceptPage.goto(base+'/v2/research/data-centers-2026-11-30.html',{waitUntil:'domcontentloaded'});
 const concept=conceptPage.locator('.dc-concept-art');
 await concept.scrollIntoViewIfNeeded();
 await conceptPage.waitForFunction(()=>{const img=document.querySelector('.dc-concept-art img');return img?.complete&&img.naturalWidth===1400});
 assert.match(await concept.locator('figcaption').innerText(),/Hypothetical concept illustration, not an actual Pueblo site/);
 assert.equal(await conceptPage.locator('svg.dc-art').count(),0);
 assert(await concept.evaluate(e=>{const img=e.querySelector('img'),b=img.getBoundingClientRect();return b.x>=0&&b.right<=innerWidth+1&&b.width>=e.clientWidth-2}));
 await conceptPage.close();
 const artwork=await fetch(base+'/v2/research/header-style-art-receipt.v1.json').then(r=>{assert(r.ok);return r.json()});
 assert.equal(Object.keys(artwork.subjectMap).length,25);assert.equal(new Set(Object.values(artwork.subjectMap)).size,25);
 assert(artwork.replaced>0&&artwork.originalAssetsPreserved);
 const subjectArtPage=await browser.newPage({viewport:{width:390,height:850}});
 await subjectArtPage.goto(base+'/v2/knowledge-explorer.html#all-subjects',{waitUntil:'domcontentloaded'});
 const subjectTiles=subjectArtPage.locator('#all-subjects .ke-illustrated-subject');
 assert.equal(await subjectTiles.count(),25);
 const subjectGeometry=await subjectTiles.first().locator(':scope > summary').evaluate(e=>{const img=e.querySelector('img'),a=e.getBoundingClientRect(),b=img.getBoundingClientRect();return {w:b.width/a.width,h:b.height/a.height,fit:getComputedStyle(img).objectFit}});
 assert(subjectGeometry.w>=.98&&subjectGeometry.h>=.98&&subjectGeometry.fit==='cover');
 await subjectTiles.first().locator(':scope > summary').press('Enter');assert(await subjectTiles.first().evaluate(e=>e.open));
 await subjectArtPage.close();
 const res=await fetch(base+'/v2/research/knowledge-projection-receipt.v1.json');
 assert(res.ok,'Projected research receipt must be available');
 const receipt=await res.json();
 assert.equal(receipt.canonicalEditions,18);
 assert.equal(receipt.livingEditions,53);
 const authored=await fetch(base+'/v2/research-papers.v1.json').then(r=>{assert(r.ok);return r.json();});
 // The existing supplement now participates in the same full research crosswalk.
 const supplements=authored.papers.filter(p=>p.id==='paper:budget-evidence-2026-11-28');
 assert.equal(supplements.length,1,'Expected exactly one preserved financial supplement');
 assert.equal(new Set(authored.papers.map(p=>p.id)).size,authored.papers.length,'Duplicate authored edition');
 const recovered=await fetch(base+'/v2/research/knowledge-editions.v1.json').then(r=>{assert(r.ok);return r.json();});
 const aspen=await fetch(base+'/v2/research/aspen-acres-packets.v1.json').then(r=>{assert(r.ok);return r.json();});
 const integrity=await fetch(base+'/v2/research/edition-integrity.v1.json').then(r=>{assert(r.ok);return r.json();});
 const allIds=[...authored.papers,...recovered.papers,...aspen.papers].map(p=>p.id).sort();
 assert.equal(new Set(allIds).size,allIds.length,'All research IDs unique across catalogs');
 assert.equal(receipt.existingAuthoredPapers,authored.papers.length);
 assert.equal(receipt.distinctEditionIdentities,allIds.length);
 assert.equal(receipt.editionIntegrityRecords,allIds.length);
 assert.deepEqual(integrity.records.map(p=>p.id).sort(),allIds,'Every published research record is crosswalk mapped');
 assert.deepEqual(integrity.records.find(p=>p.id===supplements[0].id).targets,['money:1','money:5']);
 const scoped=integrity.records.filter(r=>r.sourceReviewDate==='2026-12-28');
 const expectedReviewed=['canonical-wastewater-2026','living-spill-infrastructure','living-case-wastewater','living-extra-water-security','living-extra-resilience','canonical-food-assistance','canonical-csac-2027','living-extra-creative-future','living-chapter-children-museum','living-chapter-nature-center','living-chapter-college-careers','living-chapter-ai-families','living-air-service','living-nonprofit','living-county-fiscal','living-energy-rates','living-gap-help-3','living-gap-social-1','living-gap-healthcare-2','living-gap-healthcare-4','living-chapter-four-towns','living-chapter-trading-post','living-chapter-historic-neighborhoods','living-chapter-rail-state-fair','living-chapter-prairie-pollinators','living-chapter-wetland-habitats','living-chapter-workers-families','living-chapter-industry-labor','living-chapter-indigenous-history','living-chapter-chile-festival','living-chapter-municipal-band','living-chapter-slovenian-heritage','living-chapter-ai-infrastructure','living-chapter-ai-healthcare','living-gap-places-5','living-gap-help-6','living-gap-energy-2','living-gap-economy-1','living-gap-recreation-2','living-gap-recreation-4','living-ai','living-year-end-ai','living-transition-2027','living-extra-ai-world'].map(id=>'paper:'+id).sort();
 assert.deepEqual(scoped.map(r=>r.id).sort(),expectedReviewed,'Exact dated source review identities, not a count-only gate');
 for(const id of ["paper:living-ai","paper:living-year-end-ai","paper:living-transition-2027","paper:living-extra-ai-world"]){const p=recovered.papers.find(x=>x.id===id);assert(p,'Colorado final rule review identity '+id);assert(p.abstract.includes('January 14, 2027')&&p.abstract.includes('three-month ADMT enforcement pause'));assert(p.sources.some(s=>s.url==='https://www.coloradosos.gov/CCR/eDocketDetails.do?trackingNum=2026-00360'));assert(p.sources.some(s=>s.url==='https://coag.gov/app/uploads/2026/12/2026.12.11-ADMT-Chatbot-Cover-Letter_.pdf'));assert(p.review===undefined||typeof p.review==='string');assert(p.text.includes('do not')||p.text.includes('Do not'));assert(p.originalSources.some(s=>s.url==='https://coag.gov/ai/'));}
 for(const id of ['paper:canonical-csac-2027','paper:living-nonprofit']){const p=recovered.papers.find(x=>x.id===id);assert(p,'CSAC reviewed edition');assert.equal(p.sources[0].url,'https://www.pueblo.us/m/newsflash/Home/Detail/5027');assert(p.sources.some(s=>s.url.endsWith('/4996')&&/unavailable/i.test(s.title)));assert(p.sources.some(s=>s.url.includes('/2695/CSAC-Application-Process')));assert(p.sourceReviewLimits.includes('not-found'));assert(p.originalSources.some(s=>s.url.endsWith('/4996')));}
 for(const id of ["canonical-wastewater-2026", "living-spill-infrastructure", "living-case-wastewater", "living-extra-water-security", "living-extra-resilience"]){const p=recovered.papers.find(x=>x.id==='paper:'+id);assert(p,'Scoped wastewater source review');assert.equal(p.sources[0].url,"https://www.pueblo.us/106/Wastewater");assert(p.sources.some(s=>s.url==="https://www.pueblo.us/m/newsflash/home/detail/5002"&&/unavailable/.test(s.title)));assert(p.originalSources.some(s=>s.url==="https://www.pueblo.us/m/newsflash/home/detail/5002"));assert(p.sourceReviewLimits.includes('not verified'));}
 const food=recovered.papers.find(x=>x.id==='paper:canonical-food-assistance');assert.equal(food.sources[0].url,"https://county.pueblo.org/human-services-department/emergency-food-assistance-program-tefap");assert(food.sources.some(s=>s.url==="https://county.pueblo.org/public-health-department/food-assistance"&&/redirects/.test(s.title)));assert(food.originalSources.some(s=>s.url==="https://county.pueblo.org/public-health-department/food-assistance"));assert(food.readerOptions.includes('719-583-6199')&&food.readerOptions.includes('211'));
 const eia=authored.papers.find(p=>p.id==='paper:black-hills-energy-2026-12-04');assert(eia&&eia.sourceReviewDate==='2026-12-29');assert(eia.text.includes('19.24%')&&eia.text.includes('$18.11'));assert.deepEqual(integrity.records.filter(r=>r.sourceReviewDate==='2026-12-29').map(r=>r.id).sort(),[eia.id,'paper:council-dec28-2026','paper:living-year-end-leap'].sort());const eiaPage=await fetch(base+eia.url);assert(eiaPage.ok&&(await eiaPage.text()).includes('eia861-2025-replay'));const eiaDownload=await fetch(base+eia.download);assert(eiaDownload.ok&&await eiaDownload.text()===eia.text);const eiaPacket=await fetch(base+'/v2/data/qp-energy-packet-2026-12-04.json').then(r=>{assert(r.ok);return r.json()});assert.equal(eiaPacket.primaryWorkbookReview20261229.rawWorkbookReconciliation,'REPRODUCED');
 const council=authored.papers.find(p=>p.id==='paper:council-dec28-2026');assert(council&&council.sourceReviewDate==='2026-12-29'&&council.sourceReviewLimits.includes('AGENDA ONLY'));assert(council.text.includes('$4,406,000')&&council.text.includes('$5,371,007.30'));
 const councilPage=await fetch(base+council.url);assert(councilPage.ok);const councilHtml=await councilPage.text();assert(councilHtml.includes('id="dec29-agenda-recheck"')&&councilHtml.includes('id="dec28-council-packet-7498"'));const councilDownload=await fetch(base+council.download);assert(councilDownload.ok&&await councilDownload.text()===council.text);
 const currentLeap=recovered.papers.find(p=>p.id==='paper:living-year-end-leap');assert(currentLeap&&currentLeap.sourceReviewDate==='2026-12-29'&&currentLeap.originalTextSha256);
 const verified=new Map(integrity.records.map(r=>[r.id,r]));
 for(const row of [...scoped,verified.get(eia.id),verified.get(council.id),verified.get(currentLeap.id)]){assert(row.checks.sourceLinksPresent&&row.originalTextSha256&&row.originalAbstractSha256);for(const id of row.relatedResearch)assert(verified.get(id)?.relatedBy.includes(row.id));}
 const help=await fetch(base+'/v2/data/community-resources-2026-12-26.json').then(r=>{assert(r.ok);return r.json();});
 assert.equal(help.records.length,79);
 assert.deepEqual(help.sourceReview.reviewedRecords,['211','988','aa','acova','aging','behavioral211','care-share','casa','catholic-charities','cccap','childhood','city-housing','cls','colorado-peak','cooperative-care','county-dhs','county-family','county-food','county-health','county-housing','court','crossroads','csup-support','ctsr','d60','dav','disaster','dv-hotline','find-treatment','food-map','friendly-harbor','grandparents','health-solutions','health-solutions-referrals','housing-authority','hsppr','kinship','kinship-foster','library','mariposa','medidrive','medride','mental-county','nemt-state','older-health','opioid19','ownpath','paws','pcc','pchc','pet-access','pet-pantry','plentiful','poison-control','posada','pueblo-shelter','raising-co','recovery-nexus','residential','samhsa-helpline','snap','soco-spay','socohr','soup-kitchen','srda','srda-rides','state-treatment','sure','transport','tre','tre-food','united-way','va','van-plan','veterans-crisis','victim','volunteer','wic','workforce']);
 for(const [id,p] of Object.entries({'ctsr':'719-546-1271','library':'719-562-5600','pcc':'719-549-3315','volunteer':'719-545-8900'})){assert.equal(help.records.find(x=>x.id===id).phone,p);}
 for(const id of help.sourceReview.reviewedRecords){const item=help.records.find(r=>r.id===id);assert.equal(item.directConfirmation,false);assert.equal(item.sourceReviewed,'2026-12-28');assert(item.priorPublishedAccess);}
 assert.equal(help.records.find(r=>r.id==='wic').phone,'719-583-4392');
 assert.equal(help.records.find(r=>r.id==='county-dhs').phone,'719-583-6160');
 assert.equal(help.records.find(r=>r.id==='aging').phone,'719-583-6120');
 assert.equal(help.records.find(r=>r.id==='srda-rides').phone,'719-543-9983');
 assert.equal(help.records.find(r=>r.id==='dav').fallbackPhone,'720-857-5419');
 assert.equal(help.records.find(r=>r.id==='transport').fallbackPhone,'719-553-2727');
 const supplement=await fetch(base+supplements[0].url);assert(supplement.ok,'Financial supplement route missing');
 const supplementDownload=await fetch(base+supplements[0].download);assert(supplementDownload.ok,'Financial supplement download missing');
 assert.equal(await supplementDownload.text(),supplements[0].text,'Financial supplement download drift');
 assert(authored.papers.some(p=>p.id==='paper:contracts-public-assets'));
 const completion=authored.papers.find(p=>p.id==='paper:regional-intelligence-completion-2026-11-28');assert(completion,'Integrated synthesis catalog record');
 const completeText=await fetch(base+completion.download);assert(completeText.ok);assert.equal(await completeText.text(),completion.text,'Published paper bytes match catalog');
 const completePage=await fetch(base+completion.url);assert(completePage.ok);assert((await completePage.text()).includes('regional outcomes'));
 assert.equal(receipt.mappedSubtopics,176);
 assert.equal(receipt.unmappedSubtopics.length,0);
 for(const width of [360,390,768]){
  const ctx=await browser.newContext({viewport:{width,height:850},javaScriptEnabled:false});
  const page=await ctx.newPage();
  await page.goto(base+'/v2/kos/money.html',{waitUntil:'domcontentloaded'});
  const card=page.locator('#knowledge-canonical-budget-2026');
  assert.equal(await card.count(),1);
  assert((await card.innerText()).includes('$128,202,143'));
  const depth=card.locator(':scope > details.qp-reading-depth');
  assert.equal(await depth.count(),1,'Exactly one complete research disclosure');
  const originalSummary=card.locator(':scope > details.qp-technical-answer');
  assert.equal(await originalSummary.count(),1,'Original technical summary remains available');
  assert.equal(await originalSummary.evaluate(d=>d.open),false,'Technical summary starts closed');
  if(!await depth.evaluate(d=>d.open))await depth.locator(':scope > summary').click();
  assert((await card.locator('.qp-authored-body').innerText()).includes('$43,655,487'));
  const link=await card.locator('a[download]').getAttribute('href');
  const download=await fetch(base+link);
  assert(download.ok);assert((await download.text()).includes('$43,655,487'));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Mobile horizontal overflow');
  await ctx.close();
  reports.push({width,offlineReading:true,download:true});
 }
 for(const width of [360,768]){
  const ctx=await browser.newContext({viewport:{width,height:850},javaScriptEnabled:false});
  const page=await ctx.newPage();
  await page.goto(base+'/v2/community-resources.html#food',{waitUntil:'domcontentloaded'});
  assert(await page.locator('#food a[href="tel:7195834392"]').count()>0,'Direct Pueblo nutrition clinic phone');
  assert(await page.locator('#food a[href="https://www.coloradowic.gov/find-wic-clinic/pueblo-wic-clinic"]').count()>0,'Direct official WIC pathway');
  assert(await page.locator('#transport a[href="tel:8002213943"]').count()>0,'Escalation beyond broker');
  for(const tel of ['3038180618','7194045415','7195436464','7195643776']) assert(await page.locator('#animals .qp-help-guide a[href="tel:'+tel+'"]').count()>0,'Pet-specific start contact '+tel);
  assert((await page.locator('#animals .qp-help-guide').innerText()).includes('not emergency care'));
  assert(await page.locator('#food a[href="tel:7195836160"]').count()>0,'SNAP and county application call');
  assert(await page.locator('#children a[href="tel:7192537929"]').count()>0,'CCCAP direct intake call');
  for (const tel of ['7199248413','7195458776','7195426741','8449266632','7195456708','211']) assert(await page.locator('#housing a[href="tel:'+tel+'"]').count()>0,'Housing direct or fallback '+tel);
  assert(await page.locator('#housing a[href="https://www.211colorado.org/housing-and-shelter/"]').count()>0,'Housing backup subject-specific directory');
  for (const tel of ['7195456540','7195437484','7195836160','7196663849','211']) assert(await page.locator('#food a[href="tel:'+tel+'"]').count()>0,'Food direct or fallback '+tel);
  assert(await page.locator('#food a[href="https://careandshare.org/findfood/food-locator/"]').count()>0,'Direct partner food locator');
  for(const tel of ['988','911','7195452746','211'])assert(await page.locator('#mental a[href="tel:'+tel+'"]').count()>0,'Mental health contact '+tel);
  for(const tel of ['988','911','7195466666','7192897149','211'])assert(await page.locator('#addiction a[href="tel:'+tel+'"]').count()>0,'Treatment and recovery contact '+tel);
  assert(await page.locator('#addiction a[href="https://www.211colorado.org/behavioral-health-resources/"]').count()>0,'Behavioral health fallback directory');
  for(const [id,p] of [['medical','7195438711'],['medical','7195834380'],['medical','8002221222'],['safety','7195458195'],['safety','7195836434'],['safety','7195532460'],['safety','7195836030'],['veterans','988']])assert(await page.locator('#'+id+' a[href="tel:'+p+'"]').count()>0,'Scoped access path '+id+' '+p);
  assert(await page.locator('#veterans a[href="https://www.veteranscrisisline.net/"]').count()>0);
  assert(await page.locator('#medical a[href="https://www.pueblochc.org/becoming-a-patient/"]').count()>0);

  assert(await page.locator('#food a[href="https://www.pueblocounty.gov/human-services-department/emergency-food-assistance-program-tefap"]').count()>0,'County food program direct route');


  assert(await page.locator('#children a[href="tel:7195493411"]').count()>0,'Children First fallback call');
  assert(await page.locator('#children a[href="https://pueblocc.edu/ChildCare"]').count()>0,'Children First direct referral');
  assert(await page.locator('#children a[href="https://www.211colorado.org/child-care-and-education/"]').count()>0,'Current 211 limitation source');
  assert(await page.locator('#jobs a[href="tel:7195623731"]').count()>0,'Workforce center call');
  assert(await page.locator('#children a[href="tel:7196016008"]').count()>0,'Kinship navigation call');
  assert(await page.locator('#children a[href="tel:7195836359"]').count()>0,'County kinship path');
  assert(await page.locator('#bills a[href="tel:7195836987"]').count()>0,'Heating assistance call');

  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Help mobile horizontal overflow');
  await ctx.close();
 }
 // The eight directly prioritized dated living papers must expose their direct official source and optional historical text on small screens.
 for(const width of [360,768]){
  const reviewContext=await browser.newContext({viewport:{width,height:850},javaScriptEnabled:false});
  const reviewPage=await reviewContext.newPage();
  for(const [id,source] of [
    ['paper:living-air-service','https://www.pueblo.us/m/newsflash/Home/Detail/5051'],
    ['paper:living-nonprofit','https://www.pueblo.us/m/newsflash/Home/Detail/5027'],
    ['paper:living-county-fiscal','https://pueblocounty.gov/budget-and-finance-department/2027-budget'],
    ['paper:living-energy-rates','https://www.pueblo.us/m/newsflash/Home/Detail/5034'],
    ['paper:living-gap-help-3','https://www.ccsoco.org/kinship'],
    ['paper:living-gap-social-1','https://www.pueblocounty.gov/human-services-department/foster-care-and-adoption'],
    ['paper:living-gap-healthcare-2','https://connectforhealthco.com/dec-15-is-the-final-day-to-enroll/'],
    ['paper:living-gap-healthcare-4','https://www.988colorado.com/en/colorado-crisis-services']
  ]){
   const paper=recovered.papers.find(p=>p.id===id);assert(paper&&paper.originalAbstract&&paper.originalSources,'Original metadata preserved: '+id);
   await reviewPage.goto(base+paper.url,{waitUntil:'load'});
   assert.equal(await reviewPage.locator('html').evaluate(el=>getComputedStyle(el).scrollBehavior),'auto','Deep research links settle immediately');
   const card=reviewPage.locator('#knowledge-'+id.replace(/^paper:/,''));
   assert.equal(await card.count(),1,'Unique exact reader '+id);
   const depth=card.locator(':scope > details.qp-reading-depth');assert.equal(await depth.count(),1);assert.equal(await depth.evaluate(d=>d.open),false);
   const summary=depth.locator(':scope > summary');await summary.scrollIntoViewIfNeeded();await summary.click();
   assert.equal(await depth.evaluate(d=>d.open),true,'Reader opens through native disclosure');
   assert((await card.locator('.qp-authored-body').innerText()).includes('DATED SOURCE REVIEW'));
   assert(await card.locator('.qp-reading-sources a[href="'+source+'"]').isVisible(),'Direct official source visible: '+id);
   const download=await fetch(base+paper.download);assert(download.ok);assert.equal(await download.text(),paper.text);
   assert(await reviewPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Dated research mobile overflow '+id);
  }
  await reviewContext.close();reports.push({width,datedReviewOfficialSources:8,exactDownloads:8});
 }
 // Dated reviewed findings must appear immediately in Ask Q with options, limits, direct links and report.
 for(const width of [360,768]){
  const c=await browser.newContext({viewport:{width,height:850}});
  const page=await c.newPage();
  for(const id of expectedReviewed){
   const paper=recovered.papers.find(p=>p.id===id);assert(paper,'Exact reviewed source '+id);
   await page.goto(base+'/v2/kos/ask.html?q='+encodeURIComponent(paper.title.slice(0,180))+'&record='+encodeURIComponent(id),{waitUntil:'domcontentloaded'});
   const current=page.locator('#ask-kos-results .qp-reviewed-journey');await current.waitFor({timeout:20000});
   const visible=await current.innerText();assert(visible.includes(paper.abstract));assert(visible.includes(paper.readerOptions));assert(visible.includes(paper.sourceReviewLimits));
   assert(visible.includes(paper.sourceReviewDate));assert(visible.includes(paper.edition));
   const directRows=await current.locator('.qp-direct-source-links a').evaluateAll(xs=>xs.map(a=>({href:a.href,original:a.getAttribute('data-qp-original-source'),label:a.textContent,title:a.getAttribute('title'),state:a.getAttribute('data-qp-link-state')})));
   const direct=directRows.map(a=>a.href);
   // Preserve historical cross-project locators in the source ledger without activating
   // unapproved Big Q routes on the public Ask surface (existing QLink policy).
   const withheld=id==='paper:living-case-wastewater'?new Set([
    'https://q10asi.com/projects/q-pueblo/issues/case-wastewater/#main',
    'https://q10asi.com/projects/q-pueblo/entities/ent-1d07f2b59d68/',
    'https://q10asi.com/projects/q-pueblo/entities/ent-2bf079571fbe/',
    'https://q10asi.com/projects/q-pueblo/entities/ent-9ffdc1de3253/',
    'https://q10asi.com/projects/q-pueblo/entities/ent-c88e6d5dc564/'
   ]):id==='paper:living-extra-ai-world'?new Set([
    'https://github.com/datacommonsorg',
    'https://github.com/udst/urbansim',
    'https://github.com/PolicyEngine/policyengine-us'
   ]):new Set();
   for(const historical of withheld){assert(paper.originalSources.some(s=>s.url===historical),'Original source retained: '+historical);assert(paper.sources.some(s=>s.url===historical),'Ledger source retained: '+historical);assert(!direct.includes(historical),'Unapproved cross-project link remains withheld: '+historical);}
   const expectedSources=paper.sources.filter(s=>!withheld.has(s.url));
   assert.deepEqual(directRows.map(a=>a.original||a.href),expectedSources.map(s=>new URL(s.url,base).href),'All allowed original source identities retained in exact order');
   for(const [i,source] of expectedSources.entries()){
    const actual=directRows[i], fallback=linkPolicy.reviewedFallback(source.url,source.title||'');
    if(fallback){
     assert.equal(actual.href,fallback.url,'Exact checked alternate, not unavailable original: '+source.url);
     assert.equal(actual.original,source.url,'Original historical citation retained');
     assert.equal(actual.state,'reviewed-fallback');
     assert(actual.label.includes(fallback.label)&&actual.label.includes('original link unavailable')&&actual.title.includes(fallback.date),'Explicit fallback label and date');
    }else{assert.equal(actual.original,null);assert.equal(actual.href,new URL(source.url,base).href,'Unchanged allowed source');}
   }
   for(const r of paper.relatedResearch){const target=recovered.papers.find(x=>x.id===r.id)||authored.papers.find(x=>x.id===r.id)||aspen.papers.find(x=>x.id===r.id);if(target)assert.equal(await current.locator('.qp-direct-related a[href="'+target.url+'"]').count(),1);}
   assert.equal(await page.locator('#ask-kos-results .qp-technical-answer').evaluate(d=>d.open),false);
   const report=page.getByRole('link',{name:'Read or download the Qified report for this answer',exact:true});assert(await report.isVisible());await report.click();
   assert.equal(await page.locator('#qp-optional-products').evaluate(d=>d.open),true);
   const output=await page.locator('#qified-output').inputValue();assert(output.includes(paper.readerOptions));assert(output.includes(paper.sourceReviewLimits));
   await page.locator('#qified-kind').selectOption('paper');assert.equal(await page.locator('#qified-output').inputValue(),paper.text);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Reviewed Ask mobile overflow '+id);
  }
  await c.close();reports.push({width,reviewedAskJourneys:expectedReviewed.length});
 }
 // Creative Corner is an existing community-door deeper route, not another homepage search.
 for(const width of [320,390,768,1440]){
  const ctx=await browser.newContext({viewport:{width,height:850},javaScriptEnabled:false});
  const page=await ctx.newPage();
  await page.goto(base+'/v2/community-life.html#arts',{waitUntil:'load'});
  assert.equal(await page.locator('html').evaluate(el=>getComputedStyle(el).scrollBehavior),'auto','Directory anchors land immediately without scripted scrolling');
  const door=page.locator('#arts a[href="/v2/creative-corner.html"]');
  assert.equal(await door.count(),1);await door.click();
  assert(page.url().includes('/v2/creative-corner'));
  assert.equal(await page.locator('main article.support-card').count(),12);
  assert.equal(await page.locator('main input[type="search"]').count(),1,'Only the inherited Ask Q story form, no extra directory search');
  assert.equal(await page.locator('form.qp-followup-form input[type="search"]').count(),1);
  assert(await page.getByRole('link',{name:'Digital Memory Lab — Pueblo library'}).isVisible());
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Creative directory horizontal overflow');
  await page.getByRole('link',{name:'Creative access and public-art working research'}).click();
  assert(page.url().includes('/v2/research/creative-pueblo-2026-12-28'));
  assert(await page.locator('main').getByText('The remaining $500',{exact:false}).isVisible());
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Creative research horizontal overflow');
  await ctx.close();reports.push({width,creativeDirectory:true,creativeResearch:true});
 }
 // Verify the same visual maintenance across compact phones, tablets and wide desktops.
 for(const width of [320,390,768,1024,1440]){
  const vc=await browser.newContext({viewport:{width,height:900}});
  const vp=await vc.newPage();
  await vp.goto(base+'/',{waitUntil:'domcontentloaded'});
  await openHomepageReadingPaths(vp);
  await vp.locator('#qp-research-archive > summary').click();await vp.locator('#qp-current-stories > summary').click();
  assert.equal(await vp.locator('section.qp-research-feature .qp-feature-tile').count(),5,'Five existing canonical research entrances');
  assert.equal(await vp.locator('#public-technology-observatory a.qp-feature-tile[href="/v2/research/public-technology-observatory-2026-12-05.html"]').count(),1,'One public technology entrance');
  assert.equal(await vp.locator('.qp-research-feature').count(),6,'All six research entrances preserved');
  assert.equal(await vp.locator('.qp-finance-feature .qp-research-picture').count(),3);
  for(const asset of Object.values(financeTileArt)){
   const img=vp.locator('img[src="/assets/story-tiles/'+asset+'.webp"]');
   assert.equal(await img.count(),1,'One original per finance subject');
   const decoded=await img.evaluate(decodeAuditImage);
   assert(decoded.ok&&decoded.width===1024&&decoded.height===1024,'Sharp, equal-sized finance artwork');
   assert.equal(await img.evaluate(e=>getComputedStyle(e).filter),'none','Use the original crisp palette');
  }
  const financeSizes=await vp.locator('#budget-focus .qp-finance-feature,[aria-label="County financial recovery research"] .qp-feature-tile').evaluateAll(es=>es.map(e=>{const b=e.getBoundingClientRect();return [b.width,b.height];}));
  assert.equal(financeSizes.length,4);
  assert(financeSizes.every(([w,h])=>Math.abs(w-financeSizes[0][0])<2&&Math.abs(h-financeSizes[0][1])<2),'All four finance tiles share the same dimensions at '+width+' '+JSON.stringify(financeSizes));
  assert.equal(await vp.locator('[data-entry-card]').count(),26);
  assert.equal(await vp.locator('.qp-tile-suggestions').count(),8);
  const disclosure=vp.locator('#airport-veto-briefing-20261130 .qp-tile-suggestions');
  assert.equal(await disclosure.evaluate(d=>d.open),false);await disclosure.locator('summary').click();assert.equal(await disclosure.evaluate(d=>d.open),true);
  assert.equal(await disclosure.locator('a[href^="/v2/kos/ask.html?q="]').count(),3);
  assert.equal(await disclosure.locator('a[href="/v2/records-access.html"]').count(),1);
  const related=disclosure.locator('a[href^="/v2/now.html#issue-"]');assert(await related.count()<=2);
  for(const a of await related.all()){assert.match(await a.innerText(),/\(\d{4}-\d{2}-\d{2}\)/);const href=await a.getAttribute('href');const response=await fetch(base+href);assert(response.ok);const body=await response.text();assert(body.includes('id="'+href.split('#')[1]+'"'));}
  assert.equal(await disclosure.locator('a').count(),4+await related.count());
  assert(await vp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Expanded suggestions overflow at '+width);
  await disclosure.locator('summary').click();
  const destinations=await vp.locator('.qp-prompt-panel .qp-prompt-destinations a').evaluateAll(xs=>xs.map(x=>x.href));
  assert.equal(destinations.length,8);assert.equal(new Set(destinations).size,8);
  const input=await vp.locator('#qp-prompt-destination').boundingBox();
  assert(input&&input.height>=44&&input.height<=62,'Website field must remain a compact accessible input at '+width);
  for(const img of await vp.locator('.qp-research-picture').all()){
   const art=await img.evaluate(decodeAuditImage);assert(art.ok,'Illustration must decode '+JSON.stringify(art));
   const box=await img.boundingBox();assert(box&&box.width>0&&box.height>0&&box.x>=-2&&box.x+box.width<=width+2,'Illustration must fit '+width);
   assert.equal(await img.evaluate(el=>getComputedStyle(el).objectFit),await img.evaluate(el=>el.closest('.qp-finance-feature,.qp-feature-tile')?'cover':'contain'));
  }
  assert(await vp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Homepage overflow at '+width);
  await vc.close();reports.push({width,visualMaintenance:true,uniqueDestinations:8});
 }
 const ctx=await browser.newContext({viewport:{width:390,height:850}});
 const page=await ctx.newPage();
 await page.goto(base+'/',{waitUntil:'domcontentloaded'});
 // Larger user-selected type can move the topic cards to one column instead of squeezing words.
 await page.evaluate(()=>{document.documentElement.style.fontSize='125%'});
 await assertAlignedTopicDoors(page);
 await page.evaluate(()=>{document.documentElement.style.removeProperty('font-size')});
 await assertAlignedTopicDoors(page);
 // Three independent, keyboard-dismissable flyouts retain one canonical control each.
 assert.equal(await page.locator('.qp-front-flyouts [data-qp-front-flyout]').count(),3);
 assert.equal(await page.locator('.qp-help-grid>li').count(),8);
 assert.equal(await page.locator('.qp-featured-decisions>li').count(),10);
 assert.equal(await page.locator('.qp-explore-grid>li').count(),12);assert.equal(await page.locator('.qp-family-door').count(),12);assert.equal(await page.locator('#this-week').evaluate(e=>e.open),false);await page.locator('#qp-door-now>summary').click();await page.locator('#qp-door-now a[href="#this-week"]').click();await page.locator('#this-week .qp-featured-decisions').waitFor({state:'visible'});assert.equal(await page.locator('#this-week').evaluate(e=>e.open),true);await page.locator('#this-week>summary').click();await page.locator('#qp-door-now>summary').click();await page.locator('#qp-home-help>summary').click();assert(await page.locator('#qp-home-help a[href="/v2/community-resources.html#food"]').isVisible());await page.locator('#qp-home-help>summary').click();
 await page.locator('#qp-front-prompt').click();
 assert(await page.locator('.qp-front-dialog[open] #q10-prompt-builder').isVisible());
 assert.equal(await page.locator('#q10-prompt-builder').count(),1);
 await page.locator('.qp-front-dialog .ke-sheet-close').click();
 assert.equal(await page.locator('.qp-front-dialog[open]').count(),0);
 await page.locator('.ke-home-content #q10-prompt-builder').waitFor({state:'attached'});assert.equal(await page.locator('.ke-home-content #q10-prompt-builder').count(),1);
 await page.locator('#qp-front-ask').click();
 assert(await page.locator('.qp-front-dialog[open] #rrr-query').isVisible());
 assert.equal(await page.locator('#rrr').count(),1);
 await page.keyboard.press('Escape');
 await page.locator('.qp-front-dialog').waitFor({state:'hidden'});
 await page.locator('.ke-home-content #rrr').waitFor({state:'attached'});assert.equal(await page.locator('.ke-home-content #rrr').count(),1);
 await page.locator('#qp-front-search-open').click();
 assert(await page.locator('.qp-front-dialog[open] #library-query').isVisible());
 assert.equal(await page.locator('input[type="search"]').count(),1,'Exactly one search input during the search flyout');
 await page.locator('#library-query').fill('county budget');
 await page.locator('#library-results .direct-answer').waitFor({state:'visible',timeout:15000});
 assert((await page.locator('#library-results').innerText()).includes('What Q Pueblo knows'));
 await page.locator('.qp-front-dialog .ke-sheet-close').click();
 assert.equal(await page.locator('.qp-front-dialog[open]').count(),0);
 await openHomepageReadingPaths(page);
  await page.locator('#qp-research-archive > summary').click();await page.locator('#qp-current-stories > summary').click();
 assert(await page.locator('#help-first').evaluate(el=>Boolean(el.compareDocumentPosition(document.querySelector('#qp-front-search-open')) & Node.DOCUMENT_POSITION_FOLLOWING)),'Emergency contacts precede general research search');
 assert(await page.locator('main > section').first().evaluate(el=>el.classList.contains('hero')&&el.getAttribute('aria-label')==='Q Pueblo identity and introduction'),'Welcome remains immediately after emergency help');
 assert(await page.locator('#explore').evaluate(e=>Boolean(e.compareDocumentPosition(document.querySelector('#rrr'))&Node.DOCUMENT_POSITION_FOLLOWING)));assert.equal(await page.locator('#ask-q-inline').count(),0);
 assert.equal(await page.locator('#rrr-prompt-link').getAttribute('href'),'#q10-prompt-builder','Optional Prompt Builder stays reachable');
 assert.equal(await page.locator('#rrr').count(),1,'Exactly one primary Ask Q tile');
 assert.equal(await page.locator('.qp-compact-tools a[href="#rrr"]').count(),1,'One prominent Ask Q flyout');
 const safety=page.locator('#ai-future .qp-priority-subjects>a').first();assert(await safety.evaluate(e=>e.classList.contains('qp-ai-safety-entrance')),'AI Safety must lead the three AI entrances');
 const safetyHref=await safety.getAttribute('href');assert.equal(safetyHref,'/v2/research/universal-ai-safety-2026-12-03.html');assert.equal(await safety.locator('img').getAttribute('src'),'/assets/story-tiles/qp-ai-safety.webp');
 const safetyResponse=await fetch(base+safetyHref);assert(safetyResponse.ok);const safetyText=await safetyResponse.text();assert(!safetyText.includes('universal-ai-safety-art.svg')&&!safetyText.includes('/assets/story-tiles/qp-ai-safety.webp'),'Article must not duplicate safety tile artwork');for(const id of ['fears','how-to-use','abstract','checklist','gaps','sources'])assert(safetyText.includes('id="'+id+'"'),'Safety section missing '+id);
 const safetyPaper=authored.papers.find(p=>p.id==='paper:universal-ai-safety-2026-12-03');assert(safetyPaper);const safetyDownload=await fetch(base+safetyPaper.download);assert(safetyDownload.ok);assert.equal(await safetyDownload.text(),safetyPaper.text,'Safety paper bytes match catalog');
 const safetyPage=await ctx.newPage();await safetyPage.goto(base+safetyHref,{waitUntil:'domcontentloaded'});assert.equal(await safetyPage.locator('#fears details').count(),12);await safetyPage.locator('#fears details summary').first().click();assert(await safetyPage.locator('#fears details').first().evaluate(d=>d.open));assert(await safetyPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Safety page mobile overflow');await safetyPage.close();
 const pulseTile=page.locator('section[aria-label="Regional news and community perspectives"] a.qp-community-tile[href="/v2/regional-pulse-2026-11-27.html"]');
 const mediaTile=page.locator('#news-media-information a.qp-community-tile[href="/v2/research/news-media-information-infrastructure.html"]');
 assert.equal(await pulseTile.count(),1,'Regional news entrance must retain its own illustrated destination');
 assert.equal(await mediaTile.count(),1,'Information and media entrance must retain its own illustrated destination');
 const newsTiles=page.locator('a.qp-community-tile[href="/v2/regional-pulse-2026-11-27.html"], a.qp-community-tile[href="/v2/research/news-media-information-infrastructure.html"]');
 assert.equal(await newsTiles.count(),2,'Two unique news entrance identities, independent of unrelated research tiles');
 const newsPictures=await newsTiles.locator('.qp-news-picture').evaluateAll(xs=>xs.map(x=>x.getAttribute('src')));assert.equal(newsPictures.length,2);assert.equal(new Set(newsPictures).size,2);for(const src of newsPictures)assert((await fetch(base+src)).ok,'News illustration must load');assert.equal(await page.locator('.qp-news-illustration').count(),0);assert.equal(await page.locator('#subject-jump option[data-route]').count(),26);
 assert.equal(await pulseTile.locator('img.qp-news-picture').count(),1);
 // Test actual browser decoding, not only HTTP success. Lazy images are explicitly requested here.
 const artworks=await Promise.all((await page.locator('.qp-news-picture,.qp-visual-picture').all()).map(img=>img.evaluate(decodeAuditImage)));
 assert.equal(artworks.length,6);assert(artworks.every(x=>x.ok),'Artwork decode failed: '+JSON.stringify(artworks));
 const preview=page.locator('.qp-visual-art-slot').last();
 await preview.locator('.qp-visual-picture').evaluate(art=>art.dispatchEvent(new Event('error')));
 assert(await preview.locator('svg').isVisible(),'Visual diagram must remain available when art fails');
 // Exercise the observatory's actual browser controls and native reset timing.
 const ptdio=await ctx.newPage();
 await ptdio.goto(base+'/v2/research/public-technology-observatory-2026-12-05.html',{waitUntil:'domcontentloaded'});
 const ptdioCost=ptdio.locator('#ptdio-cost-output'),ptdioRisk=ptdio.locator('#ptdio-risk-output');
 await ptdio.waitForFunction(()=>document.getElementById('ptdio-cost-output')?.textContent.includes('$6,001,527'));
 await ptdio.locator('#ptdio-cost [name="growth"]').fill('0');assert((await ptdioCost.innerText()).includes('$5,500,000'));
 await ptdio.locator('#ptdio-cost [name="purchase"]').fill('');assert((await ptdioCost.innerText()).includes('Complete every input'));
 await ptdio.locator('#ptdio-cost button[type="reset"]').click();await ptdio.waitForFunction(()=>document.getElementById('ptdio-cost-output').textContent.includes('$6,001,527'));
 assert((await ptdioRisk.innerText()).includes('0.0–100.0'));
 await ptdio.locator('#ptdio-risk [name="factor0"]').selectOption('5');assert((await ptdioRisk.innerText()).includes('15.0–100.0'));assert((await ptdioRisk.innerText()).includes('independent review'));
 for(let i=0;i<8;i++)await ptdio.locator('#ptdio-risk [name="factor'+i+'"]').selectOption('5');assert((await ptdioRisk.innerText()).includes('100.0 / 100'));
 await ptdio.locator('#ptdio-risk button[type="reset"]').click();await ptdio.waitForFunction(()=>document.getElementById('ptdio-risk-output').textContent.includes('no final score'));
 assert(await ptdio.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Observatory mobile overflow');
 await ptdio.close();console.log('PTDIO_BROWSER_CONTROLS_PASS');
 const news=pulseTile;
 await news.locator('img').evaluate(img=>img.dispatchEvent(new Event('error')));
 assert(await news.locator('.qp-news-fallback').isVisible(),'News fallback should be readable');
 assert.equal(await mediaTile.locator('img.qp-news-picture').count(),1);
 const aiSafety=page.locator('#ai-future a[href="/v2/research/universal-ai-safety-2026-12-03.html"]');
 assert.equal(await aiSafety.count(),1,'AI safety is an independent research entrance, not a third news tile');
 const safetyArt=await aiSafety.locator('img').evaluate(decodeAuditImage);assert(safetyArt.ok,'AI safety illustration must load: '+JSON.stringify(safetyArt));console.log('AI_SAFETY_ART_PASS',JSON.stringify(safetyArt));
 assert.equal(await page.locator('main > section').last().getAttribute('id'),'contact-pueblo','Contact must finish the homepage');
 assert(await page.evaluate(()=>Boolean(window.QPLinkPolicy)),'QLink policy must load on public home');
 assert.equal(await page.locator('a[href^="https://q10asi.com/"]').count(),0);
 assert(await page.locator('a[href^="mailto:"]').evaluateAll(xs=>xs.every(a=>!a.href.toLowerCase().includes('@gmail.com')||a.href.toLowerCase().startsWith('mailto:q10pueblo@gmail.com'))));
 assert.equal(await page.evaluate(async()=>{const a=document.createElement('a');a.href='https://github.com/example/private-repo';a.textContent='Test blocked navigation';document.body.append(a);await new Promise(r=>setTimeout(r,0));const valid=!a.hasAttribute('href')&&a.getAttribute('aria-disabled')==='true';a.remove();return valid;}),true,'Dynamic anchors fail closed');
 assert.equal(await page.locator('#q10-contact').count(),1);assert.equal(await page.locator('#explore #q10-contact').count(),0);
 assert(await page.locator('#contact-pueblo').evaluate(e=>Boolean(e.compareDocumentPosition(document.querySelector('#q10-services-footer'))&Node.DOCUMENT_POSITION_PRECEDING)));
 const ranked=await (await fetch(base+'/v2/now-2027.json')).json();assert.deepEqual(await page.locator('#regional-priorities .qp-top10-card').evaluateAll(xs=>xs.map(x=>x.dataset.watchId)),ranked.featuredIssueIds);
 assert.equal(await page.locator('#regional-priorities .qp-top10-card').count(),10);
 const priorityArt=await Promise.all((await page.locator('.qp-top10-art').all()).map(img=>img.evaluate(decodeAuditImage)));assert.equal(priorityArt.length,10);assert.equal(new Set(priorityArt.map(x=>x.src)).size,10);assert(priorityArt.every(x=>x.ok),'Priority artwork: '+JSON.stringify(priorityArt));console.log('PRIORITY_ART_PASS',JSON.stringify(priorityArt));
 assert(await page.locator('#regional-resilience').evaluate(e=>Boolean(e.compareDocumentPosition(document.querySelector('#airport-veto-briefing-20261130'))&Node.DOCUMENT_POSITION_FOLLOWING)));
 for(const route of ['/','/v2/index.html']){const raw=await (await fetch(base+route)).text();assert(raw.indexOf('id="contact-pueblo"')>=0&&raw.indexOf('id="q10-services-footer"')<raw.indexOf('id="contact-pueblo"'));assert.equal((raw.match(/class="qp-top10-art"/g)||[]).length,10);}
 const connect=page.locator('#contact-pueblo .qp-connect-link');assert.equal(await connect.count(),1);assert.equal(await page.locator('#contact-pueblo .qp-contact-tile').count(),0);
 const cp=await page.context().newPage();await cp.goto(base+'/v2/connect.html',{waitUntil:'domcontentloaded'});
 const contactCards=cp.locator('.qp-contact-option');assert.equal(await contactCards.count(),6);assert.equal(await contactCards.locator('img').count(),0);
 const contactLinks=await contactCards.locator('.qp-contact-guide a').evaluateAll(links=>links.map(a=>a.getAttribute('href')));
 assert.equal(contactLinks.length,6);assert.equal(new Set(contactLinks).size,6);assert(contactLinks.every(h=>h.startsWith('mailto:Q10pueblo@gmail.com?subject=')));
 for(const card of await contactCards.all()){
  assert.equal(await card.locator('.qp-contact-guide').isVisible(),false);const before=cp.url();await card.locator('summary').click();assert.equal(cp.url(),before);
  assert(await card.locator('.qp-contact-guide').isVisible());assert(await card.locator('.qp-contact-address').isVisible());
  const draft=card.locator('.qp-contact-message');await draft.fill('Please share the public record for this topic.');
  assert.match(decodeURIComponent(await card.locator('.qp-contact-mail').getAttribute('href')),/body=Please share the public record for this topic\./);
  await draft.fill('x'.repeat(2500));assert(!(await card.locator('.qp-contact-mail').getAttribute('href')).includes('&body='));assert.match(await card.locator('.qp-contact-status').innerText(),/Copy your message/);assert(await card.locator('.qp-contact-copy').isVisible());
  const panel=await card.locator('.qp-contact-guide').boundingBox(),entry=await card.locator('summary').boundingBox();assert(panel&&entry&&panel.width>=entry.width*.9,'Readable full-width draft');await card.locator('summary').click();
 }
 assert(await cp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Contact page mobile overflow');await cp.close();

 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Homepage mobile horizontal overflow');
 assert.equal(await page.locator('#rrr-suggestion optgroup').count(),6);
 assert.equal(await page.locator('#rrr-suggestion optgroup').evaluateAll(groups=>groups.slice(0,4).reduce((n,g)=>n+g.querySelectorAll('option').length,0)),14);
 const catalog=await (await fetch(base+'/v2/entry-stories.v1.json')).json();
 const watch=await (await fetch(base+'/v2/now-2027.json')).json();
 assert.deepEqual(await page.locator('#rrr-suggestion optgroup[label="All topic starting points"] option').evaluateAll(xs=>xs.map(x=>x.textContent)),[...new Set(catalog.entries.map(e=>e.question).filter(q=>typeof q==='string'&&q.trim()))]);
 assert.deepEqual(await page.locator('#rrr-suggestion optgroup[label="Dated regional research"] option').evaluateAll(xs=>xs.map(x=>x.textContent)),[...new Set(watch.items.filter(i=>i?.publicAnswer?.answer&&typeof i.title==='string').map(i=>i.title))].slice(0,10));
 assert.equal(await page.locator('.qp-first-discovery a[href="/v2/everyday-resources.html"]').count(),0);
 assert.equal(await page.locator('#resident-needs .qp-priority-subjects > .qp-resource-entrance[href="/v2/everyday-resources.html"]').count(),1);
 const freeTile=page.locator('#resident-needs .qp-resource-entrance');
 assert.equal(await page.locator('#resident-needs .qp-priority-subjects > a').first().getAttribute('href'),'/v2/everyday-resources.html');
 assert.equal(await page.locator('#resident-needs .qp-priority-subjects > a').nth(1).getAttribute('href'),'/v2/kos/help.html');
 const cultureTile=page.locator('#living-heritage a[href="/v2/cultural-atlas.html"]');assert.equal(await cultureTile.count(),1);
 const cultureArt=await cultureTile.locator('img.art').evaluate(decodeAuditImage);assert(cultureArt.ok&&cultureArt.width>=192&&cultureArt.height>=192,'Cultural discovery artwork');
 const freeArt=await freeTile.locator('img.art').evaluate(decodeAuditImage);assert(freeArt.ok&&freeArt.width>=192&&freeArt.height>=192,'Free resource artwork: '+JSON.stringify(freeArt));console.log('FREE_RESOURCE_ART_PASS',JSON.stringify(freeArt));
 const freeRect=await freeTile.boundingBox(),neighbor=await page.locator('#resident-needs [data-topic="safety"]').boundingBox();
 assert(freeRect&&neighbor&&Math.abs(freeRect.width-neighbor.width)<2&&Math.abs(freeRect.height-neighbor.height)<2,'Free resources must match the other illustrated subject tiles');
 assert.equal(await page.locator('#resident-needs [data-topic="help"]').count(),1);
 const shortcuts=page.locator('.qp-first-discovery .qp-reading-shortcuts a');
 assert.deepEqual(await shortcuts.evaluateAll(xs=>xs.map(a=>a.getAttribute('href'))),['#rrr','/v2/kos/index.html','/v2/who-what.html','#q10-prompt-builder'],'Legacy shortcuts retain non-search routes; the single search entrance is above this group');
 const positions=await shortcuts.evaluateAll(xs=>xs.map(a=>{const r=a.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width};}));
 assert(positions[0].w>positions[1].w*1.8&&Math.abs(positions[1].y-positions[2].y)<2&&positions[3].y>positions[2].y&&Math.abs(positions[0].w-positions[3].w)<2,'Full-width Ask and Prompt Builder surround the two retained topic shortcuts');
 assert.equal(await page.locator('.qp-first-discovery a[href="#q10-prompt-builder"]').count(),1);
 assert.equal(await page.locator('#contracts-public-assets h2 a').getAttribute('href'),'/v2/research/contracts-public-assets.html');
 await page.locator('#contracts-public-assets h2 a').click();
 assert((await page.locator('h1').innerText()).includes('Contracts & Public Assets'));
 assert.equal(await page.locator('#cases article').count(),7);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Contracts hub mobile overflow');
 await page.goto(base+'/v2/research/pueblo-airport-hangar-2026-11-26.html',{waitUntil:'domcontentloaded'});
 assert((await page.locator('h1').innerText()).includes('Pueblo Memorial Airport'));
 await page.goto(base+'/',{waitUntil:'domcontentloaded'});
 await page.locator('#qp-front-ask').click();
 assert(await page.locator('#rrr').isVisible(),'Old Ask Q shortcut opens its parent reading path');
 await page.locator('#rrr-suggestion').selectOption({label:'What happened at Aspen Acres and what can we learn from recovery?'});
 assert.equal(await page.locator('#rrr-query').inputValue(),'What happened at Aspen Acres and what can we learn from recovery?','Dropdown must populate the editable question');
 await page.locator('#rrr-query').fill('What happened at Aspen Acres?');
 await page.locator('#rrr-form button[type=submit]').click();
 await page.waitForURL('**/v2/kos/ask.html?**');
 await page.waitForFunction(()=>document.querySelector('#ask-kos-results')?.textContent.includes('319'),{},{timeout:20000});
 assert((await page.locator('#qified-output').inputValue()).includes('319'),'Ask Q automatically supplies research');
 reports.push({rrrBeforePrompt:true,guidedDropdown:true,newsTiles:2,communityContactTiles:6,oneSubmitAnswer:true});
 // Verify the original resident complaint on the actual clean production package.
 await page.goto(base+'/v2/kos/ask.html?q='+encodeURIComponent('What are the costs of the municipal jail agreement?')+'&record='+encodeURIComponent('paper:municipal-jail-2026-11-24'),{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#ask-kos-results .qp-plain-answer'),{},{timeout:20000});
 const plain=page.locator('#ask-kos-results .qp-plain-answer');
 assert((await plain.innerText()).includes('$844,902.00'));assert((await plain.innerText()).includes('$913,996.50'));
 assert.equal(await page.locator('#ask-kos-results .qp-technical-answer').evaluate(d=>d.open),false);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Plain jail answer mobile overflow');
 await page.goto(base+'/v2/research/municipal-jail-2026-11-24.html',{waitUntil:'domcontentloaded'});
 assert((await page.locator('#qp-plain-jail-story').innerText()).includes('$821,250.00'));
 assert.equal(await page.locator('#leadership-evidence-20261204 > details').evaluate(d=>d.open),false);

 await page.goto(base+'/v2/kos/ask.html?q='+encodeURIComponent('What are the latest dated regional developments?'),{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#ask-kos-results .qp-current-briefs')?.children.length>0);
 assert((await page.locator('#ask-kos-status').innerText()).includes('not a live search'));
 await page.locator('#ask-kos-query').fill('What are Ecoasis water and cooling requirements?');
 assert.equal(await page.locator('#ask-kos-results').innerText(),'','Editing a question must not leave its old answer displayed');
 await page.locator('#ask-kos-form button[type=submit]').click();
 await page.waitForFunction(()=>document.querySelector('#ask-kos-results .qp-question-passage'));
 const water=await page.locator('#ask-kos-results .qp-question-passage').allTextContents();
 await page.locator('#ask-kos-query').fill('How many jobs and workers are proposed for Ecoasis?');
 await page.locator('#ask-kos-form button[type=submit]').click();
 await page.waitForFunction(()=>document.querySelector('#ask-kos-results .qp-question-passage'));
 const jobs=await page.locator('#ask-kos-results .qp-question-passage').allTextContents();
 assert.notDeepEqual(water,jobs,'Distinct questions must retrieve different evidence passages');
 const readingLinks=await page.locator('#ask-kos-results a').evaluateAll(xs=>xs.filter(a=>['Read the full research paper','Read the matching information','Supporting research'].includes(a.textContent.trim())).map(a=>a.href));
 assert.equal(readingLinks.length,new Set(readingLinks).size,'Do not repeat primary/related research links');
 // Airport-specific exact-paper answers: different questions must expose different passages.
 const airportRecord='paper:pueblo-airport-hangar-2026-11-26';
 const airportQuestions=['How much did the Pueblo airport hangar veto estimate in market rental revenue?','What did the October 13 Pueblo airport aviation asset defense legal funding authorization pay?','What happened to the API master lease in state court and the May possession order?'];
 const airportPassages=[];
 for(const question of airportQuestions){
  await page.goto(base+'/v2/kos/ask.html?q='+encodeURIComponent(question)+'&record='+encodeURIComponent(airportRecord),{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelector('#ask-kos-results .qp-question-passage'),{},{timeout:20000});
  const passages=await page.locator('#ask-kos-results .qp-question-passage').allTextContents();
  assert(passages.length>0&&passages.some(t=>t.trim().length>40),'Airport question needs a substantive passage');
  assert.equal(await page.locator('#ask-kos-results a').filter({hasText:'Read the full research paper'}).getAttribute('href'),'/v2/research/pueblo-airport-hangar-2026-11-26.html');
  airportPassages.push(passages.join('\n'));
  await page.locator('#ask-kos-query').fill('A different question about Pueblo airport grant funding');
  assert.equal(await page.locator('#ask-kos-results').innerText(),'','Airport question edit must clear stale answer');
 }
 assert.equal(new Set(airportPassages).size,airportQuestions.length,'Airport questions must retrieve different evidence passages');
 reports.push({airportDistinctQuestionPassages:airportQuestions.length,airportStaleAnswerCleared:true,airportExactResearchRoute:true});

 for(const slug of ['pediatric-medicaid-continuity-2026-12-01','regional-resilience-2026-12-01']){
  await page.goto(base+'/v2/research/'+slug+'.html',{waitUntil:'domcontentloaded'});
  assert.equal(await page.locator('h1').count(),1);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'New research mobile overflow: '+slug);
 }
 const waterModel=page.locator('#water-model');
 assert.equal(await waterModel.count(),1);
 // The model may be inside a reader disclosure; open enclosing details before interaction.
 await waterModel.evaluate(el=>{for(let e=el.parentElement;e;e=e.parentElement)if(e.tagName==='DETAILS')e.open=true;});
 await waterModel.locator('button[type=submit]').click();
 assert((await page.locator('#water-output').innerText()).includes('deficit 7.5 units'));
 reports.push({distinctQuestionPassages:true,regionalNewsRouting:true,noRepeatedResearchLinks:true,medicaidAndResilienceReaders:true});

 const link=base+'/v2/kos/ask.html?q='+encodeURIComponent('Pueblo’s 2026 adopted budget: what the ordinance actually authorizes')+'&record='+encodeURIComponent('paper:canonical-budget-2026');
 await page.goto(link,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#ask-kos-results')?.textContent.includes('$128,202,143'),{},{timeout:20000});
 assert((await page.locator('#ask-kos-status').innerText()).includes('exact published record'));
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'KOS mobile horizontal overflow');
 assert((await page.locator('#qified-output').inputValue()).includes('$128,202,143'));
 await page.goto(base+'/v2/record.html?id=connected%3Areg-025',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.querySelector('#record-body')?.textContent.includes('What our research already establishes'),{},{timeout:20000});assert((await page.locator('#record-body').innerText()).includes('319'));assert.equal(await page.locator('#record-body .qp-followup-form').count(),1);
 await page.goto(base+'/v2/kos/ask.html?q='+encodeURIComponent('Aspen Acres long-term recovery and regional shock absorption')+'&record=connected%3Areg-025',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.querySelector('#ask-kos-results')?.textContent.includes('319'),{},{timeout:20000});await page.locator('#qp-optional-products > summary').click();await page.locator('#qified-kind').selectOption('update');assert((await page.locator('#qified-output').inputValue()).includes('LATEST AVAILABLE RESEARCH BASELINE'));assert((await page.locator('#qified-output').inputValue()).includes('319'));assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Aspen mobile overflow');
 await page.goto(base+'/municipal-jail-community-safety.html',{waitUntil:'domcontentloaded'});assert.equal(await page.locator('.qp-story-abstract').count(),1);assert((await page.locator('#qp-jail-baseline').innerText()).includes('$591,431.40'));assert.equal(await page.locator('.archive-text > details').count(),1);assert.equal(await page.locator('.archive-text > details').evaluate(d=>d.open),false);
 await page.goto(base+'/v2/research/regional-information-infrastructure.html',{waitUntil:'domcontentloaded'});assert.equal(await page.locator('[data-story-abstract="true"]').count(),1);assert.equal(await page.locator('#section-9 > details').count(),1);
 await page.goto(base+'/v2/kos/money.html',{waitUntil:'domcontentloaded'});assert((await page.locator('.qp-topic-answer h2').innerText()).includes('story'));assert.equal(await page.locator('#qp-budget-crosswalk').count(),1);
 await page.goto(base+'/v2/research/county-budget-recovery-2026.html',{waitUntil:'domcontentloaded'});assert((await page.locator('.qp-scenario-table').allTextContents()).join(' ').includes('0.7020M'));assert.equal(await page.locator('#qp-finance-departments tbody tr').count(),22);assert.equal(await page.locator('#qp-finance-funds tbody tr').count(),17);assert.equal(await page.locator('.qp-followup-form').count(),1);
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
  if(slug==='regional-transition-tools'){
   const connected=p.locator('#qf-connected');
   assert.equal(await connected.count(),1);
   const scenarioB=connected.locator('.qf-grid > .qf-card').nth(1);
   await scenarioB.getByLabel('Net one-time proceeds less costs ($M)',{exact:true}).fill('5');
   const row=connected.locator('.qf-data-table').first().locator('tbody tr').first();
   assert((await row.innerText()).includes('$7,160,000'),'One-time proceeds must change closing stock only');
   await scenarioB.getByLabel('Scenario dedicated revenue ($M)',{exact:true}).fill('2.37');
   assert((await row.innerText()).includes('$1,260,000'),'Unconfirmed debt gap must stay separate');
   await scenarioB.getByRole('combobox',{name:'Debt gap scope',exact:false}).selectOption('include');
   assert((await row.innerText()).includes('$2,260,000'),'Confirmed delta must affect annual balance once');
   await connected.getByRole('button',{name:'Reset both scenarios'}).click();
   assert((await row.innerText()).includes('$2,160,000'),'Reset restores opening and annual balance');
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Connected QFiscal mobile overflow');
   reports.push({connectedQFiscal:true,oneTimeIsolation:true,scopeGate:true,reset:true});
  }
  reports.push({restoredTool:slug,workedExample:true,width:360});
  await p.close();
 }
 const coco=await tc.newPage();
 await coco.goto(base+'/v2/tools/colorado-connector.html',{waitUntil:'domcontentloaded'});
 assert((await coco.locator('#result').innerText()).includes('$59.94'),'CoCo annual tax worked example');
 assert((await coco.locator('#result').innerText()).includes('$29.97'),'CoCo half-year tax worked example');
 await coco.locator('#spend').fill('3000');
 assert((await coco.locator('#result').innerText()).includes('$119.88'),'CoCo adjusted spending');
 assert.equal(await coco.locator('a[href="/v2/tools/coco-evidence.json"]').count(),1);
 assert((await fetch(base+'/v2/tools/coco-evidence.json')).ok,'CoCo evidence packet missing');
 assert(await coco.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'CoCo mobile overflow');
 await coco.close();reports.push({cocoTaxScenario:true,evidencePacket:true,width:360});
 await tc.close();
 for(const width of [320,390,768,1024,1440]){
 const ac=await browser.newContext({viewport:{width,height:850}});const ap=await ac.newPage();
 await ap.goto(base+'/v2/maps.html',{waitUntil:'domcontentloaded'});
 assert.equal(await ap.locator('.qp-atlas-view').count(),14);assert.equal(await ap.locator('[data-studio-preset]').count(),7);
 assert.equal(await ap.locator('#studio-model > details').evaluate(d=>d.open),false);
 await ap.locator('[data-studio-preset="water"]').click();
 assert.equal(await ap.locator('#studio-layer-flood').getAttribute('display'),'inline');
 assert.equal(await ap.locator('#studio-layer-parcels').getAttribute('display'),'none');
 await ap.locator('#studio-data-options summary').click();await ap.locator('#studio-mode').selectOption('local');
 assert(await ap.locator('#studio-empty-map').isVisible());assert.equal(await ap.locator('#studio-import').evaluate(d=>d.open),true);
 await ap.locator('[data-studio-preset="all"]').click();assert.equal(await ap.locator('#studio-layer-parcels').getAttribute('display'),'inline');
 assert(await ap.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Atlas overflow '+width);
 await ac.close();reports.push({width,atlasSimpleViews:14,practicePresets:7,localEmptyState:true});
 }
 const visualReceipt=await fetch(base+'/v2/research/illustrated-story-receipt.v1.json').then(r=>{assert(r.ok);return r.json();});
 assert(visualReceipt.heroes>=26);assert.equal(visualReceipt.subcategories,176);
 for(const width of [320,390,768,1024,1440]){
  const sc=await browser.newContext({viewport:{width,height:850}}),sp=await sc.newPage();
  for(const route of ['/v2/kos/history.html','/v2/kos/ai-rights.html','/v2/maps.html']){
   await sp.goto(base+route,{waitUntil:'domcontentloaded'});
   assert.equal(await sp.locator('.qp-story-hero').count(),1);
   if(route.includes('/kos/')){assert(await sp.locator('.qp-story-subhead').count()>0);assert.equal(await sp.locator('.qp-knowledge-stack .qp-editorial-thumb').count(),0,'No duplicate reading thumbnails');const art=await sp.locator('.qp-story-hero img,.qp-story-subhead img').evaluateAll(xs=>xs.map(x=>x.getAttribute('src')));assert.equal(new Set(art).size,art.length,'No duplicate topic artwork');const cards=sp.locator('.qp-answer-first');assert(await cards.count()>0);assert(await cards.evaluateAll(xs=>xs.every(x=>x.querySelector('.qp-story-summary')&&x.querySelector('.qp-reading-depth')&&!x.querySelector('.qp-reading-depth').open&&x.querySelector('.qp-story-summary').compareDocumentPosition(x.querySelector('.qp-reading-depth'))&Node.DOCUMENT_POSITION_FOLLOWING)));if(route.includes('history')){const first=sp.locator('#topic-indigenous-histories .qp-knowledge-reading').first();assert.equal(await first.getAttribute('id'),'knowledge-living-chapter-indigenous-history');assert((await first.locator('.qp-story-summary').innerText()).includes('Indigenous nations'));assert(await first.locator('.qp-reading-sources a').count());}}
   assert(await sp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Illustrated story overflow '+route+' '+width);
  }
  assert.equal(await sp.locator('.qp-atlas-view').count(),14);
  assert.equal(await sp.locator('[data-studio-preset]').count(),7);
  const atlasPictures=await sp.locator('.qp-story-hero img,.qp-mode-art').evaluateAll(xs=>xs.map(x=>x.getAttribute('src')));assert.equal(new Set(atlasPictures).size,atlasPictures.length,'No repeated decorative Atlas pictures');assert(await sp.locator('[data-studio-preset="water"] .qp-local-art').count());
  const previews=await sp.locator('.qp-atlas-preview').evaluateAll(xs=>xs.map(e=>({id:Number(e.dataset.atlasArt),background:getComputedStyle(e).backgroundImage,w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height})));assert.equal(previews.length,25);assert.equal(new Set(previews.map(x=>x.id)).size,25);assert(previews.every(x=>x.background.includes('qp-atlas-preview-sheet.webp')&&x.w>0&&x.h>0));const sheet=await sp.evaluate(async()=>{const img=new Image();img.src='/assets/story-tiles/qp-atlas-preview-sheet.webp';let timer;try{await Promise.race([img.decode(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Atlas preview decode timeout')),10000);})]);return {width:img.naturalWidth,height:img.naturalHeight};}finally{clearTimeout(timer);}});assert.deepEqual(sheet,{width:1200,height:1200});
  assert.equal(await sp.locator('.qp-atlas-view .qp-atlas-preview').count(),14);assert.equal(await sp.locator('[data-studio-preset] .qp-atlas-preview,[data-studio-preset] .qp-local-art').count(),7);assert.equal(await sp.locator('[data-sandbox-choice] .qp-atlas-preview').count(),5);
  await sp.locator('[data-sandbox-choice="utility"]').click();
  assert.equal(await sp.locator('#sandbox-scenario').inputValue(),'utility');
  await sp.locator('#sandbox-run').click();assert.equal(await sp.locator('#sandbox-results tr').count(),3);
  await sc.close();reports.push({width,illustratedStories:true,gameChoice:true});
 }
 // Cover every subject, not just two sample pages, using the authoritative subject registry.
 const allSubjects=await fetch(base+'/v2/subjects.v1.json').then(r=>{assert(r.ok);return r.json();});
 const rc=await browser.newContext({viewport:{width:390,height:850},javaScriptEnabled:false}),rp=await rc.newPage();let checkedTopics=0;
 for(const subject of allSubjects.subjects){
  await rp.goto(base+'/v2/kos/'+subject.slug+'.html',{waitUntil:'domcontentloaded'});
  const topics=await rp.locator('.kos-topic-panel').evaluateAll(xs=>xs.map(x=>{const first=x.querySelector('.qp-knowledge-stack > .qp-answer-first');const lead=first?.querySelector('.qp-story-summary');const d=first?.querySelector('.qp-reading-depth');return {id:x.id,answer:!!lead&&lead.innerText.trim().length>=40&&getComputedStyle(lead).display!=='none',optional:!!d&&!d.open};}));
  assert.equal(topics.length,subject.subtopics.length,'Subject subtopic count '+subject.slug);
  assert(topics.every(x=>x.answer&&x.optional),'Each subject needs visible answer and optional depth '+subject.slug+' '+JSON.stringify(topics));
  const art=await rp.locator('.qp-story-hero img,.qp-story-subhead img').evaluateAll(xs=>xs.map(x=>x.getAttribute('src')));assert.equal(new Set(art).size,art.length,'Duplicate story art '+subject.slug);
  assert.equal(await rp.locator('.qp-knowledge-stack .qp-editorial-thumb').count(),0);
  assert(await rp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Subject mobile overflow '+subject.slug);
  checkedTopics+=topics.length;
 }
 assert.equal(checkedTopics,176);
 await rp.goto(base+'/v2/kos/ask.html',{waitUntil:'domcontentloaded'});
 const inheritedLink=rp.locator('a[href="/v2/research/civic-learning-empowerment-2026.html#learning-publication-convergence"]');
 assert.equal(await inheritedLink.count(),1,'One optional inherited learning path');
 await rp.goto(base+'/v2/research/civic-learning-empowerment-2026.html#learning-publication-convergence',{waitUntil:'domcontentloaded'});
 const inherited=rp.locator('#learning-publication-convergence');assert.equal(await inherited.count(),1);
 assert((await inherited.innerText()).includes('120 finish and 180 remain'));
 assert(await inherited.locator('details').count());assert(await rp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 await rc.close();reports.push({allSubjectGuides:allSubjects.subjects.length,visibleTopicAnswers:checkedTopics,width:390,inheritedLearningMethod:true});
 for(const width of [320,390,768,1440]){
 const cc=await browser.newContext({viewport:{width,height:850}}),cp=await cc.newPage();
 await cp.goto(base+'/v2/kos/ask.html?q='+encodeURIComponent('What’s Happening Now current findings'),{waitUntil:'domcontentloaded'});
 await cp.waitForSelector('.qp-current-brief');
 assert.equal(await cp.locator('.qp-current-brief').count(),10);const currentArt=await cp.locator('.qp-current-brief .qp-editorial-thumb').evaluateAll(xs=>xs.map(x=>x.getAttribute('src')));assert.equal(currentArt.length,10);assert.equal(new Set(currentArt).size,currentArt.length,'Current briefing pictures must be distinct');
 assert.equal(await cp.locator('#ask-kos-results .qp-followup-form').count(),0);
 assert.equal(await cp.locator('.qp-story-hero').count(),0);
 assert.equal(await cp.locator('#qp-optional-products').evaluate(d=>d.open),false);
 const b=await cp.locator('#ask-kos-query').boundingBox();assert(b&&b.y<650,'Question field should be near top '+width);
 assert(await cp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Compact Ask overflow '+width);
 await cc.close();reports.push({width,compressedAsk:true,currentOverview:true});
 }
 // Resident-first routes are static and must remain useful even without script.
 for(const width of [320,390,768,1440]){
  const ctx=await browser.newContext({viewport:{width,height:850},javaScriptEnabled:false}), hp=await ctx.newPage();
  await hp.goto(base+'/',{waitUntil:'domcontentloaded'});
  assert(await hp.locator('#help-first a[href="tel:911"]').isVisible(),'Emergency call on home');
  assert.equal(await hp.locator('a[href*="#es-help"], a[href="/v2/es.html"], a[href="/v2/es"]').count(),0,'No incomplete Spanish entrance');
  assert.equal(await hp.locator('link[hreflang="es"]').count(),0,'No incomplete translation equivalence');
  await hp.goto(base+'/v2/community-resources.html',{waitUntil:'domcontentloaded'});
  for(const phone of ['911','988','211'])assert(await hp.locator('#urgent-help a[href="tel:'+phone+'"]').isVisible(),'Help without script: '+phone);
  assert(await hp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Help page overflow '+width);
  await hp.locator('#needs a[href="#housing"]').first().click();
  assert(await hp.locator('#housing').isVisible(),'Shelter path works offline');
  assert.equal(await hp.locator('section#es-help').count(),0,'No incomplete Spanish quick guide');
  assert.equal(await hp.locator('a[href="#es-help"]').count(),0,'No incomplete translation entrance');
  assert.equal(await hp.locator('#es-help[hidden]').count(),1,'Legacy bookmark retained without a visible panel');
  await ctx.close();reports.push({width,helpFirst:true,offlineDirectory:true});
 }
 const hc=await browser.newContext({viewport:{width:390,height:850}}),hp=await hc.newPage();
 await hp.goto(base+'/v2/community-resources.html',{waitUntil:'domcontentloaded'});
 assert.equal(await hp.locator('.resource-group .qp-help-guide').count(),18);
 assert(await hp.locator('#housing .qp-help-guide').isVisible());
 assert.match(await hp.locator('#housing .qp-help-guide .qp-help-purpose').innerText(),/place to stay tonight/);
 assert(await hp.locator('#housing .qp-resource-lane').count()>=2);
 await hp.locator('#resource-search').fill('zzzznoanswer999');
 assert.match(await hp.locator('#resource-status').innerText(),/No matching resource/);
 assert(await hp.locator('#resource-no-answer a[href="tel:211"]').isVisible());
 await hp.locator('#resource-search').fill('naloxone');
 assert(await hp.locator('#addiction').isVisible(),'Search returns recovery category');
 await hp.locator('#needs a[href="#food"]').first().click();
 assert.equal(await hp.locator('#resource-search').inputValue(),'','Category navigation clears incompatible filter');
 assert(await hp.locator('#food').isVisible());
 await hp.goto(base+'/v2/kos/healthcare.html',{waitUntil:'domcontentloaded'});
 assert(await hp.locator('.qp-subject-guide[data-qp-guide="healthcare"]').isVisible());
 assert(await hp.locator('.qp-subject-guide a[href="/v2/community-resources.html#medical"]').isVisible());
 assert(await hp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 await hp.goto(base+'/',{waitUntil:'domcontentloaded'});
 assert(await hp.locator('#help-first').evaluate(e=>getComputedStyle(e).backgroundColor==='rgb(185, 24, 55)'));
 await hp.locator('#qp-home-help>summary img').scrollIntoViewIfNeeded();
 await hp.waitForFunction(()=>{const img=document.querySelector('#qp-home-help>summary img');return img?.complete&&img.naturalWidth>0});
 assert(await hp.locator('#qp-home-help>summary img').evaluate(e=>e.complete&&e.naturalWidth>0&&e.getBoundingClientRect().width>=e.parentElement.getBoundingClientRect().width-2));
 assert(await hp.locator('#qp-home-help>summary img').getAttribute('src')==='/assets/pueblo-illustrations/header-style-help-20261231.webp');
 const localIllustrations=await hp.locator('.qp-family-door>summary img, .qp-front-flyouts img').evaluateAll(xs=>xs.map(x=>x.getAttribute('src')));
 assert.equal(localIllustrations.length,12);assert.equal(new Set(localIllustrations).size,12);assert(localIllustrations.every(src=>src.startsWith('/assets/pueblo-illustrations/')),'Use exact source-attributed artwork, never the source photographs');assert.deepEqual(new Set(localIllustrations),new Set(Object.values(entranceArt).map(x=>'/assets/'+x+'.webp')));
 const credits=hp.locator('#pueblo-photo-credits');assert.equal(await credits.locator('li').count(),22);assert.equal(await credits.locator('a').count(),44);assert((await credits.locator('p').first().textContent()).includes('artistic interpretations, not photographs'));

 await hp.locator('#qp-home-help>summary').click();
 assert(await hp.locator('#qp-home-help .qp-family-guide').isVisible());
 assert.equal(await hp.locator('#qp-front-search-open').count(),1);
 const realArt=await fetch(base+'/v2/research/documentary-local-art-receipt.v1.json').then(r=>{assert(r.ok);return r.json();});
 assert.equal(realArt.schema,'qp.local-documentary-art.v2');assert.equal(realArt.placements.length,8);
 for(const route of [...new Set(realArt.placements.map(x=>x.route))]){
  await hp.goto(base+'/'+route,{waitUntil:'domcontentloaded'});
  for(const item of realArt.placements.filter(x=>x.route===route)){
   assert.equal(item.displayType,'illustration');
   const actual=hp.locator('img.qp-local-art[src="'+item.display+'"]');
   assert.equal(await actual.count(),1,'One original local illustration '+route);
   const decoded=await actual.evaluate(decodeAuditImage);
   assert(decoded.ok&&decoded.width===item.displaySize[0]&&decoded.height===item.displaySize[1],'Decoded original illustration dimensions: '+route+' '+JSON.stringify(decoded));
   assert((await actual.getAttribute('title')).toLowerCase().includes('illustration'));
   assert.equal(await hp.locator('img[src="'+item.previousPhoto+'"]').count(),0,'Prior photo remains a reference, not displayed artwork');
   assert(await hp.locator('a[href="'+item.referenceSource+'"]').count()>0,'Real Pueblo reference retained');
  }
  assert(await hp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Illustrated route mobile overflow '+route);
 }
 reports.push({width:390,originalLocalityArtPlacements:realArt.placements.length});
 const council320Context=await browser.newContext({viewport:{width:320,height:900}});const council320Page=await council320Context.newPage();
 await council320Page.goto(base+'/v2/research/council-dec28-2026.html',{waitUntil:'domcontentloaded'});
 assert(await council320Page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Council report 320px overflow');
 assert.equal(await council320Page.locator('.qp-story-hero img[src="/assets/story-tiles/qp-refresh-governance.webp"]').count(),1);
 assert.equal(await council320Page.locator('figure img[src="/assets/story-tiles/qp-refresh-governance.webp"]').count(),0);
 assert.equal(await council320Page.locator('img[src="/assets/pueblo-photographs/cityhall.webp"]').count(),0);
 await council320Context.close();reports.push({width:320,councilOriginalIllustrationAndNoOverflow:true});

 await hc.close();reports.push({width:390,helpLocalSearch:true,helpCategoryReset:true});

 // Qualify the new discovery and learning paths against the actual clean release, not fixtures.
 for(const width of [320,390,1024]){
  const ctx=await browser.newContext({viewport:{width,height:850}}),dp=await ctx.newPage();
  const open=async()=>{await dp.goto(base+'/v2/knowledge-explorer.html#discovery-pathways',{waitUntil:'domcontentloaded'});await dp.waitForFunction(()=>document.querySelector('#qp-discovery-collection')?.options.length===26);await dp.locator('#qp-discovery-topic').fill('Great Pueblo Flood');};
  await open();
  await dp.getByRole('button',{name:'Discover',exact:true}).click();
  const flood=dp.locator('#qp-discovery-pathways a[href="/v2/time-machine.html?story=heritage-flood"]');
  await flood.waitFor({state:'visible'});
  assert.match(await dp.locator('#qp-discovery-pathways [role=status]').innerText(),/catalog (title or alias )?match/i);
  assert(!/Not all indexes loaded/.test(await dp.locator('#qp-discovery-pathways [role=status]').innerText()),'All production discovery indexes load');
  assert(await dp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Discovery mobile width '+width);
  await dp.locator('#qp-discovery-topic').fill('zzzznoanswer999');
  await dp.getByRole('button',{name:'Discover',exact:true}).click();
  await dp.waitForFunction(()=>/research lead/.test(document.querySelector('#qp-discovery-pathways [role=status]')?.innerText||''));
  await dp.locator('#qp-discovery-topic').fill('Great Pueblo Flood');
  await dp.getByRole('button',{name:'Read',exact:true}).click();
  await dp.waitForURL('**/v2/library.html?q=Great%20Pueblo%20Flood');
  assert.equal(await dp.locator('#library-query').inputValue(),'Great Pueblo Flood');
  for(const [label,goal,format] of [['Investigate','research','deep'],['Create','write','summary']]){
   await open();await dp.getByRole('button',{name:label,exact:true}).click();
   await dp.waitForFunction(()=>document.querySelector('#qp-prompt-question')?.value.includes('Great Pueblo Flood'));
   assert.equal(await dp.locator('#qp-prompt-goal').inputValue(),goal);
   assert.equal(await dp.locator('#qp-prompt-format').inputValue(),format);
   assert.match(await dp.locator('#qp-prompt-question').inputValue(),/existing evidence; label gaps and uncertainty; cite original sources/);
  }
  await dp.goto(base+'/v2/time-machine.html?story=heritage-flood',{waitUntil:'domcontentloaded'});
  await dp.locator('#tm-results .qp-tm-card').waitFor({state:'visible'});assert.equal(await dp.locator('#tm-results .qp-tm-card').count(),1);
  await dp.locator('#tm-age').selectOption('4-7');assert.match(await dp.locator('#tm-results article').innerText(),/very big flood/);
  await dp.locator('#tm-age').selectOption('15-17');assert.match(await dp.locator('#tm-results article').innerText(),/flood-protection records/);
  await dp.getByText('Quiz — Which two waterways overflowed?',{exact:true}).click();assert.match(await dp.locator('#tm-results article').innerText(),/The Arkansas River and Fountain Creek/);
  await dp.getByText('Explore original sources with an adult',{exact:true}).click();assert(await dp.locator('#tm-results article a[href^="https://"]').first().isVisible());
  assert(await dp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Time Machine mobile width '+width);
  await dp.locator('#tm-era').selectOption('ancient');assert.match(await dp.locator('#tm-status').innerText(),/research lead/);
  await dp.locator('#tm-surprise').click();assert.equal(await dp.locator('#tm-results .qp-tm-card').count(),1);
  await ctx.close();reports.push({width,discoveryFourPaths:true,unknownResearchLead:true,timeMachineAgeQuizSources:true});
 }
 console.log('Q_PUEBLO_KNOWLEDGE_BROWSER_AUDIT '+JSON.stringify({reports,failures:0}));
}finally{await browser.close();}

