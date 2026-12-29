import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {applySourceReview,sourceReviews,sourceReviewDate,eia861Replay} from '../../scripts/project-source-review.mjs';
import {projectBudgetEvidence,budgetEvidenceText} from '../../scripts/project-financial-story.mjs';
const sha=s=>createHash('sha256').update(s).digest('hex');
for(const [id,review] of Object.entries(sourceReviews))test(id+' preserves original and adds scoped findings',()=>{
 const original={id,edition:'2026-11-21',title:'Historical reading',abstract:'Original abstract, preserved.',text:'Original narrative, preserved verbatim.\n',url:'/v2/old.html',download:'/v2/old.txt',sources:[]};
 const initial=JSON.stringify(original);
 const next=applySourceReview(original);
 assert.equal(JSON.stringify(original),initial);
 assert.equal(next.edition,original.edition);
 assert.equal(next.id,id);
 assert.equal(next.url,original.url);
 assert.equal(next.download,original.download);
 assert.equal(next.originalAbstract,original.abstract);
 assert.equal(next.originalTextSha256,sha(original.text));
 assert.ok(next.text.startsWith(original.text));
 assert.equal(next.abstract,review.finding);
 assert.equal(next.readerOptions,review.options);
 assert.equal(next.sourceReviewDate,review.date||sourceReviewDate);
 assert.ok(next.text.includes(review.limits));
 assert.ok(next.sources.length>=2);
 assert.equal(new Set(next.sources.map(s=>s.url)).size,next.sources.length);
 for(const s of next.sources)assert.equal(new URL(s.url).protocol,'https:');
 assert.ok(next.relatedResearch.every(x=>x.id.startsWith('paper:')));
});
test('unrelated historical record not changed',()=>{const original={id:'paper:another'};assert.equal(applySourceReview(original),original);});
test('budget supplement is returned to canonical mapping without rewriting existing paper',()=>{
 const prior={id:'paper:county-budget-recovery-2026',title:'County research',text:'Original',sources:[]};
 const adapterMap=new Map([['v2/research-papers.v1.json',JSON.stringify({papers:[prior]})]]);
 const adapter={read:p=>adapterMap.get(p),write:(p,data)=>adapterMap.set(p,data)};
 const paper=projectBudgetEvidence(adapter);
 assert.equal(paper.id,'paper:budget-evidence-2026-11-28');
 assert.equal(paper.text,budgetEvidenceText());
 assert.equal(paper.sources.length,5);
 const data=JSON.parse(adapterMap.get('v2/research-papers.v1.json'));
 assert.deepEqual(data.papers,[prior,paper]);
 assert.throws(()=>projectBudgetEvidence(adapter),/Repeated budget evidence edition/);
});
import fs from 'node:fs';
import {reviewResidentSourceData,reviewResidentSourcePage,residentReviews} from '../../scripts/project-resident-source-review.mjs';
test('resident access update preserves the existing 79 identities, categories and original anchors',()=>{
 const original=JSON.parse(fs.readFileSync('public/v2/data/community-resources-2026-12-26.json','utf8'));
 const html=fs.readFileSync('public/v2/community-resources.html','utf8');
 const next=reviewResidentSourceData(original),result=reviewResidentSourcePage(html,original,next);
 assert.equal(next.records.length,original.records.length);
 assert.deepEqual(next.categories,original.categories);
 assert.deepEqual(next.records.map(r=>r.id),original.records.map(r=>r.id));
 assert.equal(result.count,254);
 assert.equal(result.html.split('Source last reviewed:</strong> 2026-12-28').length-1,254);
 const ids=s=>[...s.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
 assert.deepEqual(ids(result.html),ids(html));
 for(const r of original.records){
  const item=next.records.find(x=>x.id===r.id);
  if(!residentReviews[r.id])assert.deepEqual(item,r);
  else {assert.equal(item.sourceReviewed,'2026-12-28');assert.equal(item.priorPublishedAccess.sourceReviewed,r.sourceReviewed);assert.equal(item.availability,'not_verified');assert.equal(item.directConfirmation,false);}
 }
 assert.ok(result.html.includes('tel:7195834392'));
 assert.ok(result.html.includes('tel:8002213943'));
 assert.deepEqual(next.sourceReview.reviewedRecords,['211','988','aa','acova','aging','behavioral211','care-share','casa','catholic-charities','cccap','childhood','city-housing','cls','colorado-peak','cooperative-care','county-dhs','county-family','county-food','county-health','county-housing','court','crossroads','csup-support','ctsr','d60','dav','disaster','dv-hotline','find-treatment','food-map','friendly-harbor','grandparents','health-solutions','health-solutions-referrals','housing-authority','hsppr','kinship','kinship-foster','library','mariposa','medidrive','medride','mental-county','nemt-state','older-health','opioid19','ownpath','paws','pcc','pchc','pet-access','pet-pantry','plentiful','poison-control','posada','pueblo-shelter','raising-co','recovery-nexus','residential','samhsa-helpline','snap','soco-spay','socohr','soup-kitchen','srda','srda-rides','state-treatment','sure','transport','tre','tre-food','united-way','va','van-plan','veterans-crisis','victim','volunteer','wic','workforce']);
 for(const [id,phone] of Object.entries({'hsppr':'719-404-5415','pet-pantry':'303-818-0618','paws':'719-543-6464','soco-spay':'719-564-3776'})){
  const item=next.records.find(x=>x.id===id);
  assert.equal(item.phone,phone);assert.equal(item.availability,'not_verified');assert.equal(item.directConfirmation,false);assert.ok(result.html.includes('tel:'+phone.replace(/\D/g,'')));
 }
 assert.ok(next.records.find(x=>x.id==='pet-pantry').accessGuidance.includes('not a current opening or guaranteed stock'));
 assert.ok(next.records.find(x=>x.id==='hsppr').accessGuidance.includes('not emergency treatment'));
 assert.ok(result.html.includes('If the pantry is unavailable or you need help sooner'));
 for(const [id,phone] of Object.entries({'county-family':'719-583-6160','d60':'719-423-3325','court':'719-404-8752','samhsa-helpline':'800-662-4357','find-treatment':'800-662-4357'})){
  const item=next.records.find(x=>x.id===id);
  assert.equal(item.phone,phone);assert.equal(item.directConfirmation,false);assert.ok(result.html.includes('tel:'+phone.replace(/\D/g,'')));
 }
 assert.equal(next.records.find(x=>x.id==='childhood').priorPublishedAccess.originalDirectoryUrl,'https://county.pueblo.org/public-health-department/pueblo-county-childhood-resources');
 assert.ok(next.records.find(x=>x.id==='court').accessGuidance.includes('not legal advice'));
 assert.ok(next.records.find(x=>x.id==='samhsa-helpline').accessGuidance.includes('does not provide counseling'));
 assert.ok(next.records.find(x=>x.id==='find-treatment').accessGuidance.includes('does not confirm an opening'));
 assert.ok(result.html.includes('href="https://findtreatment.gov/"'));
 for(const [id,phone] of Object.entries({'snap':'719-583-6160','cccap':'719-253-7929','workforce':'719-562-3731','kinship':'719-601-6008','kinship-foster':'719-583-6359','residential':'719-583-6987'})) {
  const r=next.records.find(x=>x.id===id);
  assert.equal(r.phone,phone);assert.ok(result.html.includes('tel:'+phone.replace(/\D/g,'')));assert.equal(r.directConfirmation,false);
 }
 const c=next.records.find(x=>x.id==='cccap');
 assert.equal(c.fallbackPhone,'719-549-3411');assert.ok(c.accessGuidance.includes('dated count'));assert.ok(c.accessGuidance.includes('not a freeze'));
 assert.ok(next.records.find(x=>x.id==='211').accessGuidance.includes('no longer supplies direct child-care provider referrals'));
 assert.ok(result.html.includes('href="https://pueblocc.edu/ChildCare"'));assert.ok(result.html.includes('href="https://www.211colorado.org/child-care-and-education/"'));
 for(const [id,p] of Object.entries({'posada':'719-545-8776','pueblo-shelter':'719-924-8413','county-housing':'719-583-6160','housing-authority':'719-542-6741','cls':'719-545-6708'})){
  const record=next.records.find(x=>x.id===id);assert.equal(record.phone,p);assert.ok(result.html.includes('tel:'+p.replace(/\D/g,'')));assert.equal(record.directConfirmation,false);
 }
 assert.ok(next.records.find(x=>x.id==='city-housing').accessGuidance.includes('conflicting'));
 assert.ok(next.records.find(x=>x.id==='housing-authority').hours.includes('appointment only'));
 assert.ok(next.records.find(x=>x.id==='pueblo-shelter').accessGuidance.includes('separate residence'));
 assert.ok(next.records.find(x=>x.id==='cls').accessGuidance.includes('pending case on their court date'));
 assert.ok(result.html.includes('tel:8449266632'));
 assert.ok(result.html.includes('href="https://www.211colorado.org/housing-and-shelter/"'));

 const countyFood=next.records.find(x=>x.id==='county-food');
 assert.equal(countyFood.priorPublishedAccess.originalDirectoryUrl,'https://county.pueblo.org/public-health-department/food-assistance');
 assert.equal(countyFood.url,countyFood.verificationSource);
 assert.ok(result.html.includes('href="'+countyFood.url+'">Pueblo County food assistance'));
 assert.ok(next.records.find(x=>x.id==='care-share').accessGuidance.includes('not a walk-in food pickup'));
 assert.ok(next.records.find(x=>x.id==='soup-kitchen').accessGuidance.includes('Saturday'));
 assert.ok(next.records.find(x=>x.id==='cooperative-care').hours.includes('closed Fridays'));
 for(const p of ['7195456540','7195437484','7196663849','7195836160']) assert.ok(result.html.includes('tel:'+p));
 assert.ok(result.html.includes('href="https://careandshare.org/findfood/food-locator/"'));
 for(const [id,tel] of Object.entries({'988':'988','health-solutions':'719-545-2746','crossroads':'719-546-6666','socohr':'719-289-7149','behavioral211':'211'})){const r=next.records.find(x=>x.id===id);assert.equal(r.phone,tel);assert.ok(result.html.includes('tel:'+tel.replace(/\D/g,'')));assert.equal(r.directConfirmation,false);}
 assert.ok(next.records.find(x=>x.id==='mental-county').accessGuidance.includes('not mental health treatment'));
 assert.ok(next.records.find(x=>x.id==='crossroads').accessGuidance.includes('not necessarily all admissions'));
 assert.ok(next.records.find(x=>x.id==='sure').accessGuidance.includes('not a clinical intake service'));
 assert.ok(next.records.find(x=>x.id==='988').accessGuidance.includes('July 1, 2025'));
 for(const [id,p] of Object.entries({'pchc':'719-543-8711','county-health':'719-583-4300','acova':'719-583-6434','victim':'719-583-6030','mariposa':'719-545-8195','poison-control':'800-222-1222','veterans-crisis':'988'})){
  const record=next.records.find(x=>x.id===id);
  assert.equal(record.phone,p);assert.ok(result.html.includes('tel:'+p.replace(/\D/g,'')));assert.equal(record.directConfirmation,false);
 }
 assert.equal(next.records.find(x=>x.id==='mariposa').address,null);
 assert.equal(next.records.find(x=>x.id==='county-health').fallbackPhone,'719-583-4380');
 assert.equal(next.records.find(x=>x.id==='acova').fallbackPhone,'719-553-2460');
 assert.ok(next.records.find(x=>x.id==='pchc').accessGuidance.includes('not a guaranteed same-day'));
 assert.ok(next.records.find(x=>x.id==='victim').hours.includes('December 1, 2026'));
 assert.ok(next.records.find(x=>x.id==='veterans-crisis').accessGuidance.includes('838255'));
 assert.ok(next.records.find(x=>x.id==='poison-control').alternatives.includes('911'));
 assert.ok(result.html.includes('href="https://www.pueblochc.org/becoming-a-patient/"'));
 assert.ok(result.html.includes('href="https://www.veteranscrisisline.net/"'));
 assert.ok(result.html.includes('tel:7195532460'));
 for(const [id,phone] of Object.entries({'aging':'719-583-6120','srda':'719-583-6611','srda-rides':'719-543-9983','transport':'719-553-2725','va':'719-583-4544','dav':'719-295-7261'})){
  const record=next.records.find(x=>x.id===id);assert.equal(record.phone,phone);assert.ok(result.html.includes('tel:'+phone.replace(/\D/g,'')));assert.equal(record.directConfirmation,false);assert.equal(record.availability,'not_verified');
 }
 assert.ok(next.records.find(x=>x.id==='aging').accessGuidance.includes('funds are limited'));
 assert.ok(next.records.find(x=>x.id==='srda').accessGuidance.includes('18–59'));
 assert.ok(next.records.find(x=>x.id==='srda-rides').accessGuidance.includes('three business days'));
 assert.ok(next.records.find(x=>x.id==='srda-rides').cost.includes('optional'));
 assert.ok(next.records.find(x=>x.id==='transport').accessGuidance.includes('not a ride provider')||next.records.find(x=>x.id==='transport').accessGuidance.includes('rather than a ride provider'));
 assert.ok(next.records.find(x=>x.id==='dav').accessGuidance.includes('without driver assistance'));
 assert.equal(next.records.find(x=>x.id==='dav').fallbackPhone,'720-857-5419');
 assert.ok(result.html.includes('href="https://www.pueblo.us/3128/Citi-Lift-Program"'));
 assert.ok(result.html.includes('tel:7208575419'));

 for(const [id,phone] of Object.entries({'ctsr':'719-546-1271','library':'719-562-5600','pcc':'719-549-3315','volunteer':'719-545-8900'})){const r=next.records.find(x=>x.id===id);assert.equal(r.phone,phone);assert.equal(r.directConfirmation,false);assert.equal(r.availability,'not_verified');assert.ok(result.html.includes('tel:'+phone.replace(/\D/g,'')));}
 assert.ok(next.records.find(x=>x.id==='ctsr').accessGuidance.includes('not currently taking new applications'));
 assert.ok(next.records.find(x=>x.id==='library').accessGuidance.includes('card/PIN'));
 assert.ok(next.records.find(x=>x.id==='pcc').accessGuidance.includes('currently enrolled students'));assert.ok(next.records.find(x=>x.id==='pcc').accessGuidance.includes('separate public mobile pantry'));
 assert.equal(next.records.find(x=>x.id==='pcc').fallbackPhone,'719-549-3080');
 assert.ok(next.records.find(x=>x.id==='volunteer').accessGuidance.includes('not emergency assistance or employment placement'));
 for(const id of ['catholic-charities','casa','tre-food']){const r=next.records.find(x=>x.id===id);assert.equal(r.sourceReviewed,'2026-12-28');assert.equal(r.availability,'not_verified');assert.equal(r.directConfirmation,false);assert(r.accessLinks.length>=2);}
 for(const n of ['7195444233','7195836326','8442645437'])assert(result.html.includes('tel:'+n));

});



test('reviewed disaster, aging and transport routes retain caveats and direct fallbacks',()=>{
 const before=JSON.parse(fs.readFileSync('public/v2/data/community-resources-2026-12-26.json','utf8'));const next=reviewResidentSourceData(before);
 const result=reviewResidentSourcePage(fs.readFileSync('public/v2/community-resources.html','utf8'),before,next);
 for(const id of ['disaster','older-health','tre','van-plan']){const r=next.records.find(x=>x.id===id);assert.equal(r.sourceReviewed,'2026-12-28');assert.equal(r.availability,'not_verified');assert.equal(r.directConfirmation,false);assert(r.accessLinks.length>=2);}
 for(const phrase of ['pueblopermits.com/aspen-acres-fire-recovery-resources/','tel:7196019991','tel:7195836611','not proof of an available ride'])assert(result.html.includes(phrase));
});

test('all 79 original resident directory identities now have dated source reviews and clear availability bounds',()=>{
 const before=JSON.parse(fs.readFileSync('public/v2/data/community-resources-2026-12-26.json','utf8'));const next=reviewResidentSourceData(before);const result=reviewResidentSourcePage(fs.readFileSync('public/v2/community-resources.html','utf8'),before,next);
 assert.equal(next.records.length,79);assert.equal(next.sourceReview.reviewedRecords.length,79);assert.equal(result.count,254);
 for(const r of next.records){assert.equal(r.sourceReviewed,'2026-12-28');assert.equal(r.availability,'not_verified');assert.equal(r.directConfirmation,false);assert(r.priorPublishedAccess);}
 for(const phrase of ['https://www.unitedwaysoco.org/hub','tel:7195453333','80 listings after loading','archived','tel:7196016008'])assert(result.html.includes(phrase),phrase);
});


test('CSAC source review retains unavailable original citation and prioritizes directly checked alternative',()=>{for(const id of ['paper:canonical-csac-2027','paper:living-nonprofit']){const original={id,edition:'2026-11-09',title:'Historical CSAC',abstract:'Previous dated claims.',text:'Preserve earlier amounts and limitations.',sources:[{title:'September application notice',url:'https://www.pueblo.us/m/newsflash/home/detail/4996'}]};const next=applySourceReview(original);assert.equal(next.originalAbstract,original.abstract);assert.equal(next.originalTextSha256,sha(original.text));assert.deepEqual(next.originalSources,original.sources);assert.equal(next.sources[0].url,'https://www.pueblo.us/m/newsflash/Home/Detail/5027');assert.ok(next.sources.some(s=>s.url.endsWith('/4996')&&/unavailable/i.test(s.title)));assert.ok(next.sources.some(s=>s.url.includes('/2695/CSAC-Application-Process')));assert.ok(next.text.includes('not-found'));assert.ok(next.text.includes('not awards')||next.text.includes('not the exact total or individual awards'));assert.equal(next.readerOptions,sourceReviews[id].options);assert.ok(next.text.startsWith(original.text));}});

test('food and wastewater source amendments retain historic citations while providing verified contact routes',()=>{for(const id of ["canonical-wastewater-2026", "living-spill-infrastructure", "living-case-wastewater", "living-extra-water-security", "living-extra-resilience", "canonical-food-assistance"]){const food=id==='canonical-food-assistance';const historical=food?"https://county.pueblo.org/public-health-department/food-assistance":"https://www.pueblo.us/m/newsflash/home/detail/5002";const original={id:'paper:'+id,edition:'2026-11-09',abstract:'Original scope',text:'Original research and limits.',sources:[{title:'Original historical citation',url:historical}]};const next=applySourceReview(original);assert.deepEqual(next.originalSources,original.sources);assert.equal(next.originalTextSha256,sha(original.text));assert.equal(next.originalAbstract,original.abstract);assert.ok(next.text.startsWith(original.text));assert.equal(next.sources[0].url,food?"https://county.pueblo.org/human-services-department/emergency-food-assistance-program-tefap":"https://www.pueblo.us/106/Wastewater");assert.ok(next.sources.some(s=>s.url===historical&&(food?/redirects/:/unavailable/).test(s.title)));assert.ok(next.sourceReviewLimits.includes(food?'not an applicable program':'not verified'));assert.ok(next.readerOptions.includes(food?'719-583-6199':'719-583-4300'));}});


test('Colorado final-rule source review keeps statute, rule and enforcement dates distinct',()=>{
 for(const id of ["paper:living-ai","paper:living-year-end-ai","paper:living-transition-2027","paper:living-extra-ai-world"]){const original={id,abstract:'Historical abstract',text:'Historical records',sources:[{title:'Original Colorado AG',url:'https://coag.gov/ai/'}]};const paper=applySourceReview(original);assert.equal(paper.sourceReviewDate,'2026-12-28');assert.ok(paper.abstract.includes('January 1, 2027')&&paper.abstract.includes('January 14, 2027'));assert.ok(paper.abstract.includes('three-month ADMT enforcement pause'));assert.ok(paper.text.includes('does not')||paper.text.includes('Do not'));assert.equal(paper.originalSources[0].url,'https://coag.gov/ai/');assert.equal(paper.sources.length,6);assert.ok(paper.sources.some(s=>s.url==='https://www.coloradosos.gov/CCR/eDocketDetails.do?trackingNum=2026-00360'));assert.ok(paper.sources.some(s=>s.url==='https://coag.gov/app/uploads/2026/12/2026.12.11-ADMT-Chatbot-Cover-Letter_.pdf'));assert.ok(paper.text.startsWith(original.text));}
});


test('EIA 861 primary workbook rows reproduce historical Colorado aggregate and utility prices without tariff inference',()=>{let x=eia861Replay;assert.equal(x.year,2025);assert.equal(x.coNumericRows,52);assert.equal(x.coResidentialNonreportingRows,4);assert.equal(x.stateAdjustmentRows,4);assert.equal((100*x.stateRevenueThousands/x.stateSalesMWh).toFixed(2),'15.69');assert.deepEqual(x.rows.map(r=>(100*r.revenueThousands/r.salesMWh).toFixed(2)),['18.71','15.90','18.86','15.43']);const p=applySourceReview({id:'paper:black-hills-energy-2026-12-04',abstract:'Historical abstract',text:'Original paper',sources:[]});assert.equal(p.sourceReviewDate,'2026-12-29');assert(p.text.includes('19.24%')&&p.text.includes('$18.11')&&p.text.includes('not an actual bill'));assert(p.text.includes('Other earlier evidence gaps remain open'));});

test('verified five-page standalone council agenda preserves prior packet and unverified votes',()=>{
 for(const id of ['paper:council-dec28-2026','paper:living-year-end-leap']){
  const orig={id,edition:'2026-12-28',abstract:'Revised historical packet',text:'537-page original packet',sources:[{title:'Earlier original',url:'https://puebloco.portal.civicclerk.com/event/1692/files/agenda/7498'}]};const v=applySourceReview(orig);
  assert.equal(v.sourceReviewDate,'2026-12-29');assert(v.text.startsWith(orig.text)&&v.originalAbstract===orig.abstract);
  assert(v.sources.some(s=>s.url.includes('pueblo_b91fb6935791c93c0589494cbe4d8f07.pdf')));assert(v.sources.some(s=>s.url.endsWith('/7498')));assert.match(v.sourceReviewLimits,/not|unverified/i);
  assert(v.text.includes('January 11'));
 }
 const c=sourceReviews['paper:council-dec28-2026'];assert(c.review.includes('$4,671,007.30')&&c.review.includes('$700,000')&&c.review.includes('$5,371,007.30'));assert.match(c.limits,/AGENDA ONLY/);
});
