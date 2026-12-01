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

test('owner provisional publication is exact, bounded and cannot claim an independent audit',()=>{
 const a={schema:'qp.owner-provisional-publication.v1',commit:sha,decision:'OWNER_AUTHORIZED_PROVISIONAL',publisher:'Fictional owner',rollbackOwner:'Fictional owner',approvedAt:'2026-01-01T00:00:00Z',rollbackCommit:'b'.repeat(40),rollbackReadbackReceipt:'sha256:'+'a'.repeat(64),engineeringReceipt:'sha256:'+'b'.repeat(64),reviewRecord:'https://github.com/Q10ai/q-pueblo-/issues/1',reviewScope:'LIMITED_ASSISTED_REVIEW_NOT_INDEPENDENT_AUDIT',riskDisposition:'NO_IDENTIFIED_UNRESOLVED_PUBLICATION_BLOCKERS',issueReviews:[]};
 assert(validateApproval(a,sha,watch));
 for(const patch of [{commit:'c'.repeat(40)},{rollbackCommit:sha},{engineeringReceipt:null},{reviewScope:'INDEPENDENT_AUDIT'},{riskDisposition:'UNRESOLVED'},{reviewRecord:'https://example.com/1'},{privacyReviewer:'Fabricated'},{decision:'PENDING'}])assert.throws(()=>validateApproval({...a,...patch},sha,watch));
 assert.throws(()=>validateApproval(a,sha,{...watch,secondaryItems:[{id:'new'}]}));
});
