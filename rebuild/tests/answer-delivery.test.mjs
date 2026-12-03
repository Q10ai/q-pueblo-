import test from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import fs from 'node:fs';const require=createRequire(import.meta.url);const {rank,updates}=require('../../public/v2/answer-delivery-core.js');const papers=[...JSON.parse(fs.readFileSync('public/v2/research-papers.v1.json','utf8')).papers,...JSON.parse(fs.readFileSync('public/v2/research/aspen-acres-packets.v1.json','utf8')).papers];test('exact Aspen issue has substantive published research',()=>{const r=rank(papers,'Aspen Acres long-term recovery and regional shock absorption','','connected:reg-025');assert.equal(r[0].id,'paper:aspen-acres');assert(r.length>=3);assert(r.some(p=>p.text.includes('319')));});test('contextual followup and unknown query',()=>{assert(rank(papers,'What about financial costs?','Aspen Acres').some(p=>p.id.startsWith('paper:aspen-')));assert.equal(rank(papers,'quasar polonium holograph unrelated unknown').length,0);});test('no fabricated Aspen update',()=>{const d=JSON.parse(fs.readFileSync('public/v2/data/qp-update-to-moment-2026-11-24.json','utf8'));assert.equal(updates(d,'Aspen Acres','',[]).length,0);assert(updates(d,'county budget','',[]).some(x=>x.id==='county-budget-2027'));});

test('broad current findings do not rank unrelated authored papers',()=>{const {isCurrentOverview}=require('../../public/v2/answer-delivery-core.js');assert(isCurrentOverview('What’s Happening Now current findings'));assert(isCurrentOverview('What is happening in Pueblo'));assert(!isCurrentOverview('What is happening with Pueblo County budget'));assert.equal(rank(papers,'What’s Happening Now current findings').length,0);});

test('resident wording for latest regional developments routes to the dated briefing, not an unrelated paper',()=>{
 const {isCurrentOverview}=require('../../public/v2/answer-delivery-core.js');
 assert(isCurrentOverview('What are the latest dated regional developments?'));
 assert(isCurrentOverview('Show me the latest local news'));
 assert(!isCurrentOverview('What are the latest regional developments for Project Falcon?'));
 assert.equal(rank(papers,'What are the latest dated regional developments?').length,0);
});
test('different Ecoasis questions retrieve different source passages',()=>{
 const {passages}=require('../../public/v2/answer-delivery-core.js');
 const p=papers.find(x=>x.id==='paper:ecoasis-2026-11-30');assert(p);
 const water=passages(p,'What are Ecoasis water and cooling requirements?');
 const jobs=passages(p,'How many jobs and workers are proposed for Ecoasis?');
 assert(water.length&&jobs.length);assert.notDeepEqual(water.map(x=>x.text),jobs.map(x=>x.text));
 for(const x of [...water,...jobs])assert(p.text.includes(x.text),'Only published excerpts may be returned');
 assert.equal(passages(p,'quasar holograph unrelated unknown').length,0);
 assert(rank(papers,'What are Ecoasis water and cooling requirements?')[0]?.id==='paper:ecoasis-2026-11-30');
});
test('new authored investigations have exact downloadable content and explicit review boundaries',()=>{
 for(const id of ['pediatric-medicaid-continuity-2026-12-01','regional-resilience-2026-12-01']){
  const p=papers.find(x=>x.id==='paper:'+id);assert(p);assert.equal(fs.readFileSync('public'+p.download,'utf8'),p.text);
  assert.equal(rank(papers,p.title,'',p.id)[0].id,p.id);
  const d=JSON.parse(fs.readFileSync('public/v2/data/qp-'+id+'.json','utf8'));assert.equal(d.edition,'2026-12-01');assert(d.reviewDue>=d.edition);assert(d.sources.length>=5);
 }
});

test('airport rental, appropriations and court questions return distinct published passages',()=>{
 const {passages}=require('../../public/v2/answer-delivery-core.js');
 const p=papers.find(x=>x.id==='paper:pueblo-airport-hangar-2026-11-26');assert(p);
 const questions=['How much did the Pueblo airport hangar veto estimate in market rental revenue?','What did the October 13 Pueblo airport aviation asset defense legal funding authorization pay?','What happened to the API master lease in state court and the May possession order?'];
 const answers=questions.map(q=>passages(p,q));
 for(const a of answers){assert(a.length);for(const x of a)assert(p.text.includes(x.text));}
 assert.equal(new Set(answers.map(a=>a.map(x=>x.text).join('\n'))).size,questions.length);
 assert.equal(passages(p,'quasar holograph unrelated unknown').length,0);
});

test('exact public authored records outside the research directory remain discoverable',()=>{
 for(const [id,url] of [['paper:pueblo-economic-heritage-2026-11-30','/v2/economic-heritage.html'],['paper:public-records-access-2026-11-30','/v2/records-access.html']]){
  const p=papers.find(x=>x.id===id);assert(p);assert.equal(p.url,url);
  assert(fs.existsSync('public'+url));assert(fs.existsSync('public'+p.download));
  assert.equal(rank([p],p.title,'',id)[0]?.id,id);
  assert.equal(rank([{...p,url:'/v2/unrelated.html'}],p.title,'',id).length,0);
 }
});
