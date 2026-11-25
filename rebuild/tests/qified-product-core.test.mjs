import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {build}=require('../../public/v2/qified-product-core.js');
test('no matching reading cannot become a verified report',()=>{const r=build({kind:'brief',question:'unknown'});assert.equal(r.state,'EVIDENCE_GAP');assert.match(r.text,/No factual report/);});
test('portable prompt is useful without pretending to execute a model',()=>{const r=build({kind:'prompt',question:'Pueblo budget'});assert.equal(r.state,'PORTABLE_PROMPT');assert.match(r.text,/Legacy Learning/);assert.match(r.text,/do not invent/i);});
test('featured answer preserves exact record identity and source links',()=>{const doc={id:'one',title:'Budget',url:'/v2/now.html#issue-budget',edition:'2026-11-21'};const featured={id:'one',publicAnswer:{answer:'Budget proposal',impact:'Service costs',facts:['Proposed, not adopted'],unknown:'Final vote'},sources:[{title:'Budget source',url:'https://example.org/budget'}]};const r=build({kind:'brief',question:'Budget',doc,featured});assert.match(r.text,/Proposed, not adopted/);assert.match(r.text,/Final vote/);assert.match(r.text,/https:\/\/example.org\/budget/);assert.match(r.text,/No new source verification/);assert.doesNotMatch(build({kind:'mini',question:'Budget',doc,featured:{...featured,id:'other'}}).text,/Proposed, not adopted/);});

test('exact historical and connected records retain original sources without upgrading evidence',()=>{
 const {recordContext}=require('../../public/v2/qified-product-core.js');
 const doc={id:'connected:one',title:'Example issue',url:'/v2/record.html?id=connected%3Aone'};
 const graph={issues:[{id:'one',title:'Example issue',needed:'Quarterly records',source_url:'https://example.org/source',edges:[{entity_id:'e',role:'Role unconfirmed'}]}],entities:[{id:'e',name:'Example organization'}]};
 const context=recordContext(doc,{graph});assert.equal(context.id,doc.id);
 const r=build({kind:'brief',question:'Example',doc,record:context,comparisonPlace:'Colorado'});
 assert.match(r.text,/Quarterly records/);assert.match(r.text,/Role unconfirmed/);assert.match(r.text,/https:\/\/example.org\/source/);assert.match(r.text,/No new comparative research/);assert.match(r.text,/Edition: Not recorded/);
 assert.doesNotMatch(build({kind:'mini',question:'Example',doc,record:{...context,id:'connected:other'}}).text,/Quarterly records/);
 const h=recordContext({id:'historical:REG-001'},{historical:{issues:[{id:'REG-001',title:'Historical question',availableSourceUrls:['https://example.org/history']}]}});assert.equal(h.sources[0].url,'https://example.org/history');
});


test('UTM briefs carry relevant source states, dated gaps and recheck status without claiming live verification',()=>{
 const doc={id:'qp:change:city-budget-2027',title:'City budget',url:'/v2/now.html#issue-city-budget-2027'};
 const moment={schema:'qp.kos.update-to-moment.v1',edition:'2026-11-24',sources:{news:{publisher:'Example news',type:'reporting',url:'https://example.org/news'}},updates:[{id:'city-budget-2027',title:'City budget',state:'REPORTED_ADOPTION',change:'Passage reported',unknown:'Final ordinance not obtained',authority:'Council',leap:'Reconcile adopted amounts',reviewDue:'2026-11-25',sourceIds:['news']}]};
 for(const kind of ['update','mini','learn','prepare','options','brief','prompt']){
  const r=build({kind,question:'City budget',doc,moment,asOf:'2026-11-25'});
  assert.match(r.text,/Passage reported/);assert.match(r.text,/Final ordinance not obtained/);assert.match(r.text,/REPORTED_ADOPTION/);assert.match(r.text,/https:\/\/example.org\/news/);assert.match(r.text,/due; do not assume current/);
 }
 assert.equal(build({kind:'update',question:'budget'}).state,'EVIDENCE_GAP');
 const paper={id:doc.id,text:'Exact authored research bytes.\n',abstract:'Original abstract'};
 assert.equal(build({kind:'paper',question:'budget',doc,paper,moment}).text,paper.text);
});

test('missing UTM update retains available full baseline',()=>{const doc={id:'paper:aspen-acres',title:'Aspen Acres',url:'/v2/research/aspen-acres.html',edition:'2026-11-25'};const paper={...doc,abstract:'Dated recovery findings',text:'Complete historical recovery analysis.',download:'/v2/research/aspen-acres.txt'};const r=build({kind:'update',question:'Aspen Acres',doc,paper,moment:{schema:'qp.kos.update-to-moment.v1',edition:'2026-11-24',updates:[]}});assert.equal(r.state,'DATED_BASELINE_ONLY');assert.match(r.text,/Complete historical recovery analysis/);assert.match(build({kind:'mini',question:'Aspen Acres',doc,paper}).text,/Complete historical recovery analysis/);});
