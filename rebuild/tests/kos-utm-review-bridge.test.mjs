import test from 'node:test';import assert from 'node:assert/strict';import {buildReviewQueue} from '../../scripts/kos-utm-review-bridge.mjs';
const ledger={schema:'qp.kos.update-to-moment.v1',edition:'2026-11-24',sources:{a:{url:'https://example.org/a'}},updates:[{id:'budget',reviewDue:'2026-11-25',sourceIds:['a']}]};
const scan=(hash='a'.repeat(64),checkedAt='2026-11-25T08:00:00Z')=>({schema:'qp.kos.public-evidence-candidates.v1',checkedAt,registrySourceCount:3,automaticPublication:false,automaticClaimCertification:false,sources:[{url:'https://example.org/a',state:'RETRIEVED_UNVERIFIED',bodySha256:hash,evidenceCandidates:[{excerpt:'DO NOT COPY PRIVATE OR RAW TEXT'}]},{url:'https://example.org/b',state:'SOURCE_UNAVAILABLE'}]});
test('UTM watch bridge recognizes exact URL, first observation and due date without copying source text',()=>{const r=buildReviewQueue({ledger,scan:scan(),checkedAt:'2026-11-25T09:00:00Z'});assert.equal(r.queue[0].observations[0].state,'FIRST_OBSERVATION');assert.equal(r.queue[0].recheckDue,true);assert.equal(r.sourceCoverage.exactUrlMatches,1);assert.equal(r.unmatched.length,1);assert.equal(r.automaticPublication,false);assert(!JSON.stringify(r).includes('DO NOT COPY'));assert(!JSON.stringify(r).includes('https://example.org/b'));});
test('change detection is explicit and never certifies factual changes',()=>{for(const [h,state] of [['a','SAME_BODY_HASH'],['b','CHANGED_BODY_HASH']]){const r=buildReviewQueue({ledger,scan:scan(h.repeat(64)),previousScan:scan('a'.repeat(64),'2026-11-24T08:00:00Z'),checkedAt:'2026-11-25T09:00:00Z'});assert.equal(r.queue[0].observations[0].state,state);assert.equal(r.queue[0].certifiedFact,false);assert.equal(r.queue[0].publicUpdate,false);}});
test('missing observations do not establish unchanged conditions; due items remain',()=>{const s=scan();s.sources=[];const r=buildReviewQueue({ledger,scan:s,checkedAt:'2026-11-25T09:00:00Z'});assert.equal(r.queue[0].observations.length,0);assert.equal(r.queue[0].disposition,'HUMAN_REVIEW_REQUIRED');});
test('malformed or publication-authorized input fails closed',()=>{assert.throws(()=>buildReviewQueue({ledger,scan:{...scan(),automaticPublication:true},checkedAt:'2026-11-25T09:00:00Z'}));assert.throws(()=>buildReviewQueue({ledger,scan:scan(),checkedAt:'2026-11-24T09:00:00Z'}));});

import {dependencyReviewCandidates,validateEditionIndex} from '../../scripts/kos-utm-review-bridge.mjs';
const root={updateId:'a',recheckDue:true,observations:[],certifiedFact:false,publicUpdate:false};
const edge=(from,to)=>({from,to,reason:'Review related evidence, not causation'});
const g=edges=>({schema:'qp.kos.review-dependencies.v1',edges});
test('dependency traversal is cycle-safe, deduplicates shared descendants and preserves root paths',()=>{
 const args={graph:g([edge('a','b'),edge('a','c'),edge('b','d'),edge('c','d'),edge('d','a')]),queue:[root,{...root,updateId:'b'}],knownIds:['a','b','c','d']};
 const r=dependencyReviewCandidates(args);assert.equal(new Set(r.map(x=>x.recordId)).size,r.length);
 const d=r.find(x=>x.recordId==='d');assert.equal(d.origins.length,2);assert.deepEqual(d.origins[0].path,['a','b','d']);assert(d.origins.every(x=>x.reasons.includes('REVIEW_DATE_DUE')));
 assert(r.every(x=>x.certifiedFact===false&&x.publicUpdate===false));
 assert.deepEqual(dependencyReviewCandidates({...args,graph:g([...args.graph.edges].reverse()),queue:[...args.queue].reverse()}),r);
});
test('unchanged and unavailable observations do not infer changed findings',()=>{
 for(const state of ['SAME_BODY_HASH','FIRST_OBSERVATION','UNAVAILABLE_OR_SKIPPED'])assert.deepEqual(dependencyReviewCandidates({graph:g([edge('a','b')]),queue:[{...root,recheckDue:false,observations:[{state}]}],knownIds:['a','b']}),[]);
 const r=dependencyReviewCandidates({graph:g([edge('a','b')]),queue:[{...root,recheckDue:false,observations:[{state:'CHANGED_BODY_HASH'}]}],knownIds:['a','b']});
 assert.deepEqual(r[0].origins[0].reasons,['SOURCE_BODY_HASH_DIFFERS']);assert.equal(r[0].certifiedFact,false);
 assert.throws(()=>dependencyReviewCandidates({graph:g([edge('a','missing')]),queue:[root],knownIds:['a','b']}));
 assert.throws(()=>dependencyReviewCandidates({graph:g([edge('a','b')]),queue:[{...root,certifiedFact:true}],knownIds:['a','b']}));
});
test('edition index accepts ordered append-only pointers and rejects duplicate or missing editions',()=>{
 const e=(edition)=>({edition,path:'/v2/data/qp-update-to-moment-'+edition+'.json'});
 const editions=[e('2026-11-24'),e('2026-12-03')],index={schema:'qp.kos.update-to-moment-index.v1',latest:editions[1].path,editions};
 const load=p=>({...ledger,edition:p.slice(-15,-5),policy:{automaticPublication:false},updates:[{id:'budget',reviewDue:'2026-12-15',sourceIds:['a']}]});
 assert.equal(validateEditionIndex(index,load),editions[1].path);
 assert.throws(()=>validateEditionIndex({...index,editions:[editions[1],editions[0]]},load));
 assert.throws(()=>validateEditionIndex({...index,latest:editions[0].path},load));
 assert.throws(()=>validateEditionIndex(index,()=>null));
});
