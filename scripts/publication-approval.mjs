import assert from 'node:assert/strict';
// Validates completeness and revision binding of a human-authored record.
// Authentication occurs through the maintainer's reviewed repository record;
// this function cannot establish a person's identity or truth of an attestation.
export function validateApproval(a,sha,watch){
 assert.equal(a.schema,'qp.human-publication-approval.v1');
 assert.equal(a.commit,sha,'Approval belongs to a different revision');
 assert.equal(a.decision,'APPROVED');
 for(const key of ['publisher','editorialReviewer','privacyReviewer','rollbackOwner'])assert(typeof a[key]==='string'&&a[key].trim().length>=3,'Missing '+key);
 assert(Number.isFinite(Date.parse(a.approvedAt)),'Approval date missing');
 assert(Date.parse(a.approvedAt)<=Date.now()+300000,'Approval is future-dated');
 assert(/^[a-f0-9]{40}$/.test(a.rollbackCommit),'Rollback revision missing');
 assert(a.rollbackReadbackReceipt&&a.engineeringReceipt&&a.sourceReviewReceipt,'Required receipts missing');
 assert(a.rollbackCommit!==sha,'Rollback must refer to an earlier release');
 const ids=[...watch.items,...watch.secondaryItems].map(i=>i.id);
 assert.deepEqual(new Set(a.issueReviews?.map(r=>r.id)),new Set(ids),'Every issue needs an editorial decision');
 assert.equal(a.issueReviews.length,ids.length,'Duplicate review IDs');
 for(const r of a.issueReviews){
  assert.equal(r.decision,'APPROVED','Unapproved issue '+r.id);
  assert(typeof r.reviewer==='string'&&r.reviewer.trim().length>=3,'Named issue reviewer missing');
  assert(Array.isArray(r.sourceSnapshots)&&r.sourceSnapshots.length>0&&r.sourceSnapshots.every(x=>typeof x==='string'&&x.trim().length>0),'Dated source snapshot references missing');
 }
 return true;
}
