import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildRegistry,makeSorter} from '../../scripts/shard-registry.mjs';
const queue=JSON.parse(fs.readFileSync('rebuild/research/2026-12-08-full-estate-completion-queue.json','utf8'));
const metadata={access:'PUBLIC_SAFE_REVIEWED_METADATA',sourceRef:'synthetic-1',origin:'synthetic-origin',edition:'2026-12-09'};
test('existing queue projects stable IDs without claiming unique investigations',()=>{
 const r=buildRegistry(queue);assert.equal(r.records.length,queue.historical.length+queue.graph.length+queue.routes.length+queue.intakeAmendments.flatMap(a=>a.records).length);
 assert.deepEqual(r,buildRegistry(queue));assert.equal(new Set(r.records.map(x=>x.id)).size,r.records.length);
 assert(r.records.every(x=>!x.publicationAuthorized));
});
test('restricted inputs not stored or echoed; dormant shards can be rediscovered',()=>{
 const s=makeSorter(buildRegistry(queue)),before=s.inventory().records;
 assert.deepEqual(s.ingest({text:'private test marker'}),{state:'RESTRICTED_PRIVATE_REVIEW',stored:false,publicationAuthorized:false});
 assert.equal(s.inventory().records,before);
 const first=s.ingest({...metadata,text:'fictional zirconium tessellation'});
 assert.equal(first.state,'DORMANT');
 assert.equal(s.search({text:'zirconium tessellation'}).candidates[0].id,first.id);
 const second=s.ingest({...metadata,sourceRef:'synthetic-2',origin:'other-synthetic-origin',text:'zirconium tessellation comparison'});
 assert.equal(second.state,'CANDIDATE_REVIEW');assert(second.candidates.some(c=>c.id===first.id));
 for(let i=0;i<20;i++)assert.equal(s.ingest({...metadata,sourceRef:'copy-'+i,text:'  FICTIONAL zirconium tessellation '}).stored,false);
 assert(s.withdraw(first.id));assert(!s.search({text:'zirconium tessellation'}).candidates.some(c=>c.id===first.id));
 assert.equal(s.inventory().records,before+2);
});
test('explicit issue references retrieve without causal promotion',()=>{
 const s=makeSorter(buildRegistry(queue));const r=s.search({references:['REG-068'],limit:1});
 assert.equal(r.candidates.length,1);assert(r.candidateCount>=1);assert.equal(r.omittedCount,r.candidateCount-1);
 assert(r.candidates.every(x=>x.relation==='RETRIEVAL_CANDIDATE_NOT_CORROBORATION'));
 assert.equal(r.publicationAuthorized,false);
});
test('reading and repeated searches do not grow the registry or change evidence',()=>{
 const s=makeSorter(buildRegistry(queue)),before=s.inventory();
 const first=s.search({text:'housing shelter',limit:5});
 for(let i=0;i<100;i++)assert.deepEqual(s.search({text:'housing shelter',limit:5}),first);
 assert.deepEqual(s.inventory(),before);
});

test('identical text with distinct origins retains distinct evidence identities',()=>{
 const s=makeSorter({records:[]});
 const input={...metadata,text:'synthetic provenance collision fixture'};
 const a=s.ingest(input),b=s.ingest({...input,origin:'other-synthetic-origin'});
 assert.equal(a.stored,true);assert.equal(b.stored,true);
 assert.notEqual(a.id,b.id);assert.equal(s.inventory().records,2);
 assert.equal(s.ingest(input).state,'DUPLICATE_ORIGIN_CONTENT');
 assert.equal(a.publicationAuthorized,false);assert.equal(b.publicationAuthorized,false);
 assert.equal(makeSorter({records:[]}).ingest(input).id,a.id);
 assert(s.search({text:input.text}).candidates.every(c=>c.relation==='RETRIEVAL_CANDIDATE_NOT_CORROBORATION'));
});
