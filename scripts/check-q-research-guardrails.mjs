import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {retrieve}=require('../public/v2/crosswalk-core.js');
const registry=JSON.parse(readFileSync(new URL('../docs/research/2026-12-21-guardrail-discovery.v1.json',import.meta.url),'utf8'));
assert.equal(registry.sourceScope,'PUBLIC_ONLY');
assert.equal(registry.autoPublish,false);
assert.equal(registry.autoInstall,false);
assert.equal(new Set(registry.records.map(x=>x.id)).size,registry.records.length);
for(const r of registry.records){
 assert.equal(new URL(r.url).protocol,'https:');
 assert.equal(r.verification,'DISCOVERY_LEAD');
 assert.equal(r.implementation,'NOT_ASSESSED');
 assert.ok(r.limits&&r.mechanism&&r.domains.length&&r.qualification.humanReview==='PENDING');
}
const documents=[
 {id:'a',url:'/v2/water.html',title:'Wastewater and clarifier maintenance',edition:'2026-01-01'},
 {id:'b',url:'/v2/ai.html',title:'AI creativity and copyright safeguards'},
 {id:'c',url:'/v2/budget.html',title:'City budget and audit'},
 {id:'d',url:'/v2/housing.html',title:'Housing community accessibility'},
 {id:'e',url:'/v2/risk.html',title:'Disaster resilience and energy outage'},
 {id:'f',url:'/v2/development.html',title:'Project Falcon development incentives'},
 {id:'g',url:'https://example.org/private',title:'Wastewater'},
 {id:'h',url:'/v2/water.html',title:'Wastewater duplicate'}
];
for(const [question,expected] of [
 ['Project Falcon wastewater fee waivers',['water','infrastructure','development','fiscal','safeguards']],
 ['AI art and guardrails',['ai','safeguards','community']],
 ['Community needs and disability',['community','health','housing']],
 ['Wildfire resilience',['resilience','resources','water']],
 ['Jail budget',['custody','fiscal','governance']]
]){
 const result=retrieve({question,documents,indexEdition:'2026-12-21',limit:1});
 assert.equal(result.claimVerification,'NOT_PERFORMED');
 assert.equal(result.autoPublish,false);
 assert.equal(result.distinctEligibleRoutes,6);
 for(const id of expected)assert.ok(result.lanes.some(l=>l.id===id),question+': missing '+id);
 for(const lane of result.lanes){
  assert.equal(lane.candidateCount,lane.records.length+lane.omittedCount);
  for(const d of lane.records)assert.equal(d.relation,'RETRIEVAL_CANDIDATE_NOT_CAUSAL_EVIDENCE');
 }
}
const water=retrieve({question:'wastewater',documents,limit:10}).lanes.find(l=>l.id==='water');
assert.equal(water.records[0].edition,'2026-01-01');
assert.equal(water.records.length,1);
assert.equal(retrieve({question:'anything',documents,topics:['ai']}).lanes.find(l=>l.id==='ai').records[0].id,'b');
console.log('PASS: public-only guardrail candidate registry and extended offline crosswalk fixtures');
