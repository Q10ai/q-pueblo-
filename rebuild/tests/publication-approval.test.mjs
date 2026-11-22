import test from 'node:test';
import assert from 'node:assert/strict';
import {validateApproval} from '../../scripts/publication-approval.mjs';
const sha='a'.repeat(40),watch={items:[{id:'synthetic:1'}],secondaryItems:[{id:'synthetic:2'}]};
const record=()=>({schema:'qp.human-publication-approval.v1',commit:sha,decision:'APPROVED',publisher:'Fictional test publisher',editorialReviewer:'Fictional test editor',privacyReviewer:'Fictional test reviewer',rollbackOwner:'Fictional test operator',approvedAt:'2026-01-01T00:00:00Z',rollbackCommit:'b'.repeat(40),rollbackReadbackReceipt:'synthetic receipt',engineeringReceipt:'synthetic receipt',sourceReviewReceipt:'synthetic receipt',issueReviews:watch.items.concat(watch.secondaryItems).map(i=>({id:i.id,decision:'APPROVED',reviewer:'Fictional test reviewer',sourceSnapshots:['synthetic source snapshot']}))});
test('release gate rejects stale approvals, incomplete issue reviews and missing rollback',()=>{
 assert(validateApproval(record(),sha,watch));
 const old=record();old.commit='c'.repeat(40);assert.throws(()=>validateApproval(old,sha,watch));
 const omitted=record();omitted.issueReviews.pop();assert.throws(()=>validateApproval(omitted,sha,watch));
 const duplicate=record();duplicate.issueReviews.push(duplicate.issueReviews[0]);assert.throws(()=>validateApproval(duplicate,sha,watch));
 const pending=record();pending.issueReviews[0].decision='PENDING';assert.throws(()=>validateApproval(pending,sha,watch));
 const noRollback=record();noRollback.rollbackReadbackReceipt=null;assert.throws(()=>validateApproval(noRollback,sha,watch));
 const noSnapshot=record();noSnapshot.issueReviews[0].sourceSnapshots=[];assert.throws(()=>validateApproval(noSnapshot,sha,watch));
});
