import test from 'node:test';
import assert from 'node:assert/strict';
import {validateOwnerUIIntent} from '../../scripts/authorize-owner-ui-release.mjs';
const base=()=>({
 schema:'qp.owner-ui-maintenance-approval.v1',
 sourceCommit:'a'.repeat(40),
 rollbackCommit:'1cfb0f744eeb2ff57afaf599cdceeca46610b49d',
 target:'qpueblo',
 scope:'PUBLIC_WEBSITE_PRESENTATION_AND_EXISTING_PUBLIC_RECORD_NAVIGATION',
 decision:'PUBLISH_WEBSITE_CORRECTIONS',
 referencePR:124,
 approvedBy:'Q10ai',
 approvedAt:'2026-11-23T10:00:00Z',
 oneTime:true,
 humanFactCheckCertification:false,
 privacyCertification:false
});
test('one-time site correction consent is revision-pinned and never claims editorial certification',()=>{
 assert(validateOwnerUIIntent(base()));
 for(const [key,value] of [
  ['sourceCommit','short'],
  ['rollbackCommit','f'.repeat(40)],
  ['decision','PUBLISH_PRIVATE_WORK'],
  ['target','other'],
  ['privacyCertification',true],
  ['humanFactCheckCertification',true],
  ['oneTime',false],
  ['referencePR',999]
 ]){
  const x=base();x[key]=value;assert.throws(()=>validateOwnerUIIntent(x),key+' must fail closed');
 }
 const z=base();z.secret='unexpected';assert.throws(()=>validateOwnerUIIntent(z));
});
