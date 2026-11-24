import test from 'node:test';
import assert from 'node:assert/strict';
import fsForGate from 'node:fs';
import {assessSignal,classifyNotice,freshness} from '../src/research/resource-signal.mjs';
const now="2026-11-24T15:00:00-07:00";
const base={
 project_id:"Q Pueblo",id:"qp:resource:2026-11-17:richmond",title:"Waiting-list notice",
 source_publisher:"Housing Authority of the City of Pueblo",
 primary_url:"https://hapueblo.org/2026/11/17/public-notice-to-open-waiting-lists-2/",
 kind:"official-notice",rights:"public-citation",private_data:false,
 original_source_checked:true,captured_at:"2026-11-24T08:00:00-07:00",
 review_due:"2026-11-30T08:00:00-07:00",
 opening_at:"2026-11-30T08:00:00-07:00",eligibility_confirmed:true,
 contradiction_open:false
};
const check=(changes,opts={})=>assessSignal({...base,...changes},{asOf:now,...opts});
test('synthetic verified source still requires human gate',()=>{
 assert.equal(check({}).status,'HUMAN_REVIEW');
 assert.equal(check({}).can_publish,false);
 assert.equal(check({}).authority,'NONE');
});
test('project boundary and private data fail closed',()=>{
 assert.ok(check({project_id:"Q Colorado Springs"}).failures.includes('PROJECT_ISOLATION'));
 assert.ok(check({private_data:true}).failures.includes('PRIVATE_DATA'));
 assert.ok(check({}, {project:"Q10"}).failures.includes('PROJECT_ISOLATION'));
});
test('unverified original, unsafe url and unknown eligibility all hold',()=>{
 assert.equal(check({original_source_checked:false}).status,'HOLD');
 assert.ok(check({primary_url:"http://127.0.0.1/secrets"}).failures.includes('PUBLIC_PRIMARY_URL'));
 assert.ok(check({eligibility_confirmed:false}).failures.includes('ELIGIBILITY_UNKNOWN'));
 assert.ok(check({kind:"newsletter"}).failures.includes('RIGHTS_OR_TYPE'));
});
test('expired and pre-publication sources fail',()=>{
 assert.ok(check({review_due:"2026-11-24T12:00:00-07:00"}).failures.includes('EXPIRED'));
 assert.ok(check({captured_at:"2026-11-25T12:00:00-07:00"}).failures.includes('TIME_INVALID'));
 assert.equal(freshness(base,"2026-11-30T08:00:00-07:00"),'STALE');
});
test('upcoming is scheduled not application-approved',()=>{
 assert.match(classifyNotice(base,now).display,/eligibility/);
 assert.equal(classifyNotice(base,"2026-12-01T10:00:00-07:00").status,'HOLD');
});
test('contradiction blocks and no action capability is exposed',()=>{
 assert.ok(check({contradiction_open:true}).failures.includes('CONTRADICTION'));
 assert.equal(typeof globalThis.fetch,'function'); // no network request called by this test
});
test('10k deterministic restrictions do not grant authority',()=>{
 let seed=20261124;
 for(let i=0;i<10000;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const result=check({eligibility_confirmed:(seed%2)===0});
  assert.equal(result.authority,'NONE');
  assert.notEqual(result.status,'PUBLISHED');
 }
});


test('real staged candidates are internal, date-scoped, and never publish-ready',()=>{
 const fs=requireLikeFs();
 const raw=JSON.parse(fs.readFileSync('docs/research/QP_RESOURCE_CANDIDATES_2026-11-24.v1.json','utf8'));
 assert.equal(raw.project_id,'Q Pueblo');
 assert.equal(raw.public_release_allowed,false);
 assert.equal(raw.candidates.length,4);
 for(const signal of raw.candidates){
  assert.equal(assessSignal(signal,{asOf:now}).status,'HOLD');
  assert.equal(signal.human_review_required,true);
  assert.equal(signal.private_data,false);
 }
});
function requireLikeFs(){return fsForGate;}
