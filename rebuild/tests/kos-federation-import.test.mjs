import test from 'node:test';
import assert from 'node:assert/strict';
import {validateFederatedPublicCandidate as read} from '../src/kos/federation-import.mjs';

const src=()=>({
 sourceRef:'sha256:'+'c'.repeat(64),
 sha256:'d'.repeat(64),
 sourceType:'WEB',sourceFamily:'public agency',locator:'paragraph:1',
 publicUrl:'https://example.org/public-report?language=en',
 observedAtEpoch:1800000000,
 status:'SOURCE_METADATA_NOT_CLAIM_VERIFICATION'
});
const base=()=>({
 schema:'qp.kos.federation-public-candidate.v1',
 tenant:'qpueblo',tileSlug:'water',
 asOfEpoch:1800000000,reviewState:'HUMAN_EDITORIAL_REVIEW_REQUIRED',
 publicationAuthorized:false,liveRetrievalConnected:false,
 sourceCount:1,receiptSha256:'b'.repeat(64),
 requestSha256:'a'.repeat(64),
 sources:[src()],claims:[],findings:[],
 limit:'Source pointers, not corroborated claims.'
});

test('read-only federation public metadata does not create facts or authority',()=>{
 const out=read(base(),'water');
 assert.equal(out.subjectId,'qp:subject:water');
 assert.equal(out.sourceCount,1);
 assert.equal(out.generatedFactualClaims,0);
 assert.equal(out.releaseState,'HUMAN_REVIEW_REQUIRED');
 assert.equal(out.noPrivateDataImported,true);
 assert.equal(out.sources[0].url,src().publicUrl);
});

test('deny cross-tile and cross-tenant export',()=>{
 assert.throws(()=>read(base(),'money'),/Cross-tenant/);
 assert.throws(()=>read({...base(),tenant:'q10'},'water'),/Cross-tenant/);
});

test('deny arbitrary private details and unsupported analysis as facts',()=>{
 assert.throws(()=>read({...base(),sourcePrivatePath:'/private'},'water'),/private/);
 assert.throws(()=>read({...base(),claims:[{verified:true}]},'water'),/Unsupported/);
 const x=base();x.sources[0].internalUrl='private://drive';
 assert.throws(()=>read(x,'water'),/private source/);
});

test('deny public activation and authoritative state laundering',()=>{
 assert.throws(()=>read({...base(),publicationAuthorized:true},'water'),/authority/);
 assert.throws(()=>read({...base(),liveRetrievalConnected:true},'water'),/authority/);
 const x=base();x.sources[0].status='VERIFIED_TRUTH';
 assert.throws(()=>read(x,'water'),/wrongly promoted/);
});

test('deny credential URLs and network-local source addresses',()=>{
 for(const url of ['https://localhost/private','https://192.168.0.10/private',
    'https://example.org/data?access_token=PRIVATE',
    'https://user:password@example.org/record']){
  const x=base();x.sources[0].publicUrl=url;
  assert.throws(()=>read(x,'water'),/Unsafe external source/);
 }
});

test('reject repeated source IDs and missing evidence digests',()=>{
 const x=base();x.sources.push(src());x.sourceCount=2;
 assert.throws(()=>read(x,'water'),/Duplicate source/);
 const y=base();y.sources[0].sha256='';
 assert.throws(()=>read(y,'water'),/Unqualified source/);
});

test('empty, explicit evidence gaps are allowed and do not fabricate results',()=>{
 const x=base();x.sources=[];x.sourceCount=0;
 assert.equal(read(x,'water').sourceCount,0);
 assert.equal(read(x,'water').generatedFactualClaims,0);
});
