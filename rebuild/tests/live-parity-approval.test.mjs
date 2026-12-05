import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveLiveApproval} from '../../scripts/resolve-live-approval.mjs';
const SHA='c76c8d142edb9ce3a4d9aec6907a36a4ed36cf8f';
const owner={schema:'qp.owner-ui-maintenance-approval.v1',sourceCommit:SHA,decision:'PUBLISH_WEBSITE_CORRECTIONS',target:'qpueblo',oneTime:true};
test('resolves the actual approved owner-maintenance package without claiming human source review',()=>{
 assert.deepEqual(resolveLiveApproval([{file:'/tmp/release.json',approval:owner}],SHA),{mode:'owner-ui',file:'/tmp/release.json'});
});
test('rejects drafts and duplicate approvals',()=>{
 assert.throws(()=>resolveLiveApproval([{file:'draft',approval:{...owner,decision:'PENDING'}}],SHA));
 assert.throws(()=>resolveLiveApproval([{file:'one',approval:owner},{file:'two',approval:owner}],SHA));
});
test('supports explicit full editorial approvals as a distinct release path',()=>{
 const row={file:'approved.json',approval:{schema:'qp.human-publication-approval.v1',commit:SHA,decision:'APPROVED'}};
 assert.equal(resolveLiveApproval([row],SHA).mode,'full-review');
 assert.throws(()=>resolveLiveApproval([{file:'legacy-invalid.json',approval:{commit:SHA,decision:'APPROVED',target:'qpueblo'}}],SHA));
});
test('rejects incorrect target and malformed revision',()=>{
 assert.throws(()=>resolveLiveApproval([{file:'x',approval:{...owner,target:'another'}}],SHA));
 assert.throws(()=>resolveLiveApproval([],SHA.slice(0,7)));
});

test('owner provisional publication uses exact packager and rejects pending intent',()=>{
 const approval={schema:'qp.owner-provisional-publication.v1',commit:SHA,decision:'OWNER_AUTHORIZED_PROVISIONAL'};
 assert.equal(resolveLiveApproval([{file:'provisional.json',approval}],SHA).mode,'full-review');
 assert.throws(()=>resolveLiveApproval([{file:'pending.json',approval:{...approval,decision:'PENDING'}}],SHA));
});

test('owner-directed release resolves without fabricated audit receipts',()=>{
 const approval={schema:'qp.owner-directed-release.v1',commit:SHA,decision:'PUBLISH',target:'qpueblo'};
 assert.equal(resolveLiveApproval([{file:'direct.json',approval}],SHA).mode,'full-review');
 assert.throws(()=>resolveLiveApproval([{file:'pending.json',approval:{...approval,decision:'PENDING'}}],SHA));
 assert.throws(()=>resolveLiveApproval([{file:'other.json',approval:{...approval,target:'other'}}],SHA));
});
