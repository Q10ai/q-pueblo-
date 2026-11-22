import test from 'node:test';
import assert from 'node:assert/strict';
import {validateApproval} from '../../scripts/publication-approval.mjs';
const sha='a'.repeat(40),watch={items:[{id:'synthetic:1'}],secondaryItems:[{id:'synthetic:2'}]};
const record=()=>({schema:'qp.human-publication-approval.v1',commit:sha,decision:'APPROVED',publisher:'Fictional test publisher',editorialReviewer:'Fictional test editor',privacyReviewer:'Fictional test reviewer',rollbackOwner:'Fictional test operator',approvedAt:'2026-01-01T00:00:00Z',rollbackCommit:'b'.repeat(40),rollbackReadbackReceipt:'sha256:'+'a'.repeat(64),engineeringReceipt:'sha256:'+'a'.repeat(64),sourceReviewReceipt:'sha256:'+'a'.repeat(64),issueReviews:watch.items.concat(watch.secondaryItems).map(i=>({id:i.id,decision:'APPROVED',reviewer:'Fictional test reviewer',sourceSnapshots:['sha256:'+'b'.repeat(64)]}))});
test('release gate rejects stale approvals, incomplete issue reviews and missing rollback',()=>{
 assert(validateApproval(record(),sha,watch));
 const old=record();old.commit='c'.repeat(40);assert.throws(()=>validateApproval(old,sha,watch));
 const omitted=record();omitted.issueReviews.pop();assert.throws(()=>validateApproval(omitted,sha,watch));
 const duplicate=record();duplicate.issueReviews.push(duplicate.issueReviews[0]);assert.throws(()=>validateApproval(duplicate,sha,watch));
 const pending=record();pending.issueReviews[0].decision='PENDING';assert.throws(()=>validateApproval(pending,sha,watch));
 const noRollback=record();noRollback.rollbackReadbackReceipt=null;assert.throws(()=>validateApproval(noRollback,sha,watch));
 const noSnapshot=record();noSnapshot.issueReviews[0].sourceSnapshots=[];assert.throws(()=>validateApproval(noSnapshot,sha,watch));
});

test('public GitHub approval file rejects private source links, receipts and undeclared notes',()=>{
 const privateSnapshot=record();
 privateSnapshot.issueReviews[0].sourceSnapshots=['https://drive.google.com/secret?token=abc'];
 assert.throws(()=>validateApproval(privateSnapshot,sha,watch),/SHA-256 source snapshot/);
 const privateReceipt=record();
 privateReceipt.sourceReviewReceipt='private/not-for-publication.md';
 assert.throws(()=>validateApproval(privateReceipt,sha,watch),/SHA-256 receipt/);
 const notes=record();
 notes.issueReviews[0].notes='Private internal deliberation';
 assert.throws(()=>validateApproval(notes,sha,watch),/Private working notes/);
 const extra=record();
 extra.internalEvidencePath='/private/q10-core/file.md';
 assert.throws(()=>validateApproval(extra,sha,watch),/Undeclared field/);
});
