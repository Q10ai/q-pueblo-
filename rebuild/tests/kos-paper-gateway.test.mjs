import test from 'node:test';
import assert from 'node:assert/strict';
import {onRequestGet,onRequestPost} from '../../functions/api/kos/paper.js';

const service='https://kos-research.example.org/generate';
const token='synthetic-not-a-real-kos-service-token-2026';
const env=()=>({
 QP_KOS_PAPER_ENABLED:'enabled',
 QP_KOS_PAPER_URL:service,QP_KOS_PAPER_ALLOWED_HOST:'kos-research.example.org',
 QP_KOS_PAPER_TOKEN:token,
 QP_KOS_RATE_SALT:'synthetic-rate-salt-long-enough-to-test-2026',
 QP_KOS_RATE_LIMITER:{limit:async()=>({success:true})},
 QP_KOS_PAPER_COST_GUARD:{authorize:async()=>({allowed:true})}
});
const req=(data,{origin='https://qpueblo.pages.dev'}={})=>
 new Request('https://qpueblo.pages.dev/api/kos/paper',{method:'POST',
 headers:{'Origin':origin,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.1',
  'Sec-Fetch-Site':'same-origin'},
 body:JSON.stringify(data)});
const parse=async response=>({httpStatus:response.status,...await response.json()});
const question='How did the city budget process and its outcomes change?';
const paper=()=>({
 title:'An evidence-bounded synthetic civic finance report',
 asOf:'2026-11-22',
 sources:[
  {id:'src1',title:'Synthetic City Record',url:'https://example.org/synthetic-record-a',checkedAt:'2026-11-22'},
  {id:'src2',title:'Synthetic County Record',url:'https://example.org/synthetic-record-b',checkedAt:'2026-11-22'}
 ],
 sections:[
  {heading:'Context and previous decisions',paragraphs:[{text:'Historical synthetic example. '.repeat(22),
    sourceIds:['src1']}]},
  {heading:'Compared sources and unresolved limitations',paragraphs:[{text:'The source must be independently rechecked before this can be interpreted as an authoritative conclusion. '.repeat(9),
    sourceIds:['src1','src2']}]}
 ],
 claimEvidence:[
  {claim:'Synthetic claim requiring actual original-document review',sourceIds:['src1']},
  {claim:'Synthetic comparison pending independent adjudication',sourceIds:['src1','src2']}
 ]
});

test('full report service cannot be silently enabled by the browser',async()=>{
 const p=await onRequestGet({env:{}});
 assert.equal((await p.json()).available,false);
 const r=await parse(await onRequestPost({env:{},
  request:req({question,consent:true})}));
 assert.equal(r.httpStatus,503);
});

test('real cost/rate guard and origin check fail closed',async()=>{
 const cfg=env();
 assert.equal((await parse(await onRequestPost({env:cfg,
  request:req({question,consent:false})}))).httpStatus,400);
 assert.equal((await parse(await onRequestPost({env:cfg,
  request:req({question,consent:true},{origin:'https://attacker.invalid'})}))).httpStatus,403);
 assert.equal((await parse(await onRequestPost({env:{
  ...cfg,QP_KOS_PAPER_COST_GUARD:{authorize:async()=>({allowed:false})}
 },request:req({question,consent:true})}))).error,'COST_APPROVAL_REQUIRED');
 assert.equal((await parse(await onRequestPost({env:{
  ...cfg,QP_KOS_RATE_LIMITER:{limit:async()=>({success:false})}
 },request:req({question,consent:true})}))).httpStatus,429);
});

test('authorized governed report returns provisional source-linked narrative only',async()=>{
 const old=globalThis.fetch,calls=[];
 globalThis.fetch=async (url,opts)=>{
  calls.push({url,opts});
  assert.equal(url,service);
  assert.equal(opts.redirect,'error');
  assert.equal(opts.headers.Authorization,'Bearer '+token);
  const payload=JSON.parse(opts.body);
  assert.equal(payload.publicPublishingAllowed,false);
  assert.equal(payload.privateUserResponseOnly,true);
  assert.equal(payload.question,question);
  return new Response(JSON.stringify({paper:paper()}),{
   headers:{'Content-Type':'application/json'}});
 };
 try{
  const r=await parse(await onRequestPost({env:env(),
   request:req({question,consent:true,comparativePlace:'Other city'})}));
  assert.equal(r.httpStatus,200);
  assert.equal(r.schema,'qp.kos.provisional-report-response.v1');
  assert.equal(r.publicPublished,false);
  assert.equal(r.verifiedByQpueblo,false);
  assert.equal(r.paper.sources.length,2);
  assert.equal(r.paper.sections.length,2);
  assert.equal(r.humanReviewRequired,true);
  assert.equal(calls.length,1);
  assert(!JSON.stringify(r).includes(token));
 }finally{globalThis.fetch=old;}
});

test('unqualified fabricated report cannot become a user answer',async()=>{
 const old=globalThis.fetch;
 globalThis.fetch=async()=>new Response(JSON.stringify({paper:{
  ...paper(),sources:[],claimEvidence:[]}}),{headers:{'Content-Type':'application/json'}});
 try{
  const r=await parse(await onRequestPost({
   env:env(),request:req({question,consent:true})}));
  assert.equal(r.httpStatus,422);
  assert.equal(r.error,'UNQUALIFIED_OR_INCOMPLETE_SOURCE_REPORT');
 }finally{globalThis.fetch=old;}
});

test('sensitive service URL and absent billing authorization disable generation',async()=>{
 const cfg=env();
 const r=await onRequestGet({env:{
  ...cfg,QP_KOS_PAPER_URL:'http://localhost/admin'}});
 assert.equal((await r.json()).available,false);
 const s=await onRequestGet({env:{
  ...cfg,QP_KOS_PAPER_COST_GUARD:undefined}});
 assert.equal((await s.json()).available,false);
});

test('upstream failures never leak model credentials or unreviewed claims',async()=>{
 const old=globalThis.fetch;
 globalThis.fetch=async()=>{throw Error('private upstream auth token leaked here');};
 try{
  const r=await parse(await onRequestPost({env:env(),
   request:req({question,consent:true})}));
  assert.equal(r.httpStatus,502);
  assert.equal(r.error,'SOURCE_VERIFIED_REPORT_SERVICE_UNAVAILABLE');
  assert(!JSON.stringify(r).includes('private upstream auth'));
 }finally{globalThis.fetch=old;}
});
