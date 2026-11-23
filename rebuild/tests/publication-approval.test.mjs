import test from 'node:test';
import assert from 'node:assert/strict';
import {validateApproval} from '../../scripts/publication-approval.mjs';
const sha='a'.repeat(40),watch={publicationMode:'TEN_SUMMARY_STREAM',items:Array.from({length:10},(_,i)=>({id:'synthetic:'+i})),secondaryItems:[]};
const record=()=>({schema:'qp.human-publication-approval.v1',commit:sha,decision:'APPROVED',publisher:'Fictional test publisher',editorialReviewer:'Fictional test editor',privacyReviewer:'Fictional test reviewer',rollbackOwner:'Fictional test operator',approvedAt:'2026-01-01T00:00:00Z',rollbackCommit:'b'.repeat(40),rollbackReadbackReceipt:'sha256:'+'a'.repeat(64),engineeringReceipt:'sha256:'+'a'.repeat(64),sourceReviewReceipt:'sha256:'+'a'.repeat(64),issueReviews:[]});
test('release gate rejects stale approvals, incomplete issue reviews and missing rollback',()=>{
 assert(validateApproval(record(),sha,watch));
 const old=record();old.commit='c'.repeat(40);assert.throws(()=>validateApproval(old,sha,watch));
 const unrelated=record();unrelated.issueReviews.push({id:'synthetic:0',decision:'APPROVED',reviewer:'Fabricated',sourceSnapshots:['sha256:'+'a'.repeat(64)]});assert.throws(()=>validateApproval(unrelated,sha,watch));
 const noRollback=record();noRollback.rollbackReadbackReceipt=null;assert.throws(()=>validateApproval(noRollback,sha,watch));

});

test('public GitHub approval file rejects private source links, receipts and undeclared notes',()=>{
 const privateReceipt=record();
 privateReceipt.sourceReviewReceipt='private/not-for-publication.md';
 assert.throws(()=>validateApproval(privateReceipt,sha,watch),/SHA-256 receipt/);
 const notes=record();
 notes.issueReviews=[{id:'synthetic:0',decision:'APPROVED',reviewer:'Fictional reviewer',sourceSnapshots:['sha256:'+'b'.repeat(64)],notes:'Private internal deliberation'}];
 assert.throws(()=>validateApproval(notes,sha,watch),/Every issue needs an editorial decision|Issue review list/);
 const extra=record();
 extra.internalEvidencePath='/private/q10-core/file.md';
 assert.throws(()=>validateApproval(extra,sha,watch),/Undeclared field/);
});
