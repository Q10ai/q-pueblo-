import test from 'node:test';
import assert from 'node:assert/strict';
import {SOURCE_SHA,ROLLBACK_SHA,validateOwnerIntent} from '../../scripts/authorize-owner-release-reader.mjs';
const good=()=>({
 schema:'qp.owner-publication-intent.v1',
 sourceCommit:SOURCE_SHA,rollbackCommit:ROLLBACK_SHA,
 target:'qpueblo',scope:'TEN_SUMMARY_STREAM',owner:'Cindy',actor:'Q10ai',
 decision:'PUBLISH_EXISTING_PRODUCTION',oneTime:true,
 humanFactCheckCertification:false,privacyCertification:false
});
test('owner authorization is exact-source, target-constrained and no invented fact checking',()=>{
 assert(validateOwnerIntent(good()));
 for(const [field,value] of [['sourceCommit','b'.repeat(40)],['target','other-site'],['scope','INTERNAL_NOT_PUBLIC'],['owner','Unknown'],['actor','other-account'],['decision','AUTO_PUBLISH'],['oneTime',false],['humanFactCheckCertification',true],['privacyCertification',true],['rollbackCommit',SOURCE_SHA]]){
  assert.throws(()=>validateOwnerIntent({...good(),[field]:value}),field);
 }
 const extra=good();extra.privateNotes='do not publish';assert.throws(()=>validateOwnerIntent(extra));
});
