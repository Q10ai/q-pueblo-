import assert from 'node:assert/strict';

// The review attestation is committed to a PUBLIC GitHub repository. Do not
// store confidential source locations, raw snapshots, links with access tokens,
// internal working notes or private receipt paths in this control-plane file.
// A digest is a reference to separately retained evidence, NOT a digital signature.
const digest=x=>typeof x==='string'&&/^sha256:[a-f0-9]{64}$/.test(x);
const publicName=x=>typeof x==='string'&&/^[\p{L}\p{N} ._'()-]{3,100}$/u.test(x)&&x.trim().length>=3;
const publicFields=new Set(['schema','commit','decision','publisher','editorialReviewer',
 'privacyReviewer','rollbackOwner','approvedAt','rollbackCommit',
 'rollbackReadbackReceipt','engineeringReceipt','sourceReviewReceipt','issueReviews']);
const publicReviewFields=new Set(['id','decision','reviewer','sourceSnapshots','notes']);
function knownFields(value,allowed){
 assert(value&&typeof value==='object'&&!Array.isArray(value),'Object required');
 assert(Object.keys(value).every(k=>allowed.has(k)),'Undeclared field in public approval');
}

// Validates completeness and revision binding of a human-authored PUBLIC record.
// GitHub maintainer permissions establish access; this module cannot authenticate
// a person, independently verify facts, validate the private snapshots or approve a release.
// Owner-directed provisional publication is distinct from a human editorial/privacy audit.
const provisionalFields=new Set(['schema','commit','decision','publisher','rollbackOwner','approvedAt','rollbackCommit','rollbackReadbackReceipt','engineeringReceipt','reviewRecord','reviewScope','riskDisposition','issueReviews']);
function validateProvisional(a,sha,watch){
 knownFields(a,provisionalFields);
 assert.equal(a.commit,sha,'Approval belongs to a different revision');
 assert.equal(a.decision,'OWNER_AUTHORIZED_PROVISIONAL');
 for(const k of ['publisher','rollbackOwner'])assert(publicName(a[k]),'Accountable owner required: '+k);
 assert(Number.isFinite(Date.parse(a.approvedAt))&&Date.parse(a.approvedAt)<=Date.now()+300000,'Invalid approval date');
 assert(/^[a-f0-9]{40}$/.test(a.rollbackCommit)&&a.rollbackCommit!==sha,'Distinct rollback revision required');
 for(const k of ['rollbackReadbackReceipt','engineeringReceipt'])assert(digest(a[k]),'Public-safe SHA-256 receipt required: '+k);
 assert(/^https:\/\/github\.com\/Q10ai\/q-pueblo-\/issues\/[1-9][0-9]*$/.test(a.reviewRecord),'Durable public review record required');
 assert.equal(a.reviewScope,'LIMITED_ASSISTED_REVIEW_NOT_INDEPENDENT_AUDIT');
 assert.equal(a.riskDisposition,'NO_IDENTIFIED_UNRESOLVED_PUBLICATION_BLOCKERS','Identified unsafe material must be excluded or reviewed first');
 assert(watch.publicationMode==='TEN_SUMMARY_STREAM'&&watch.items.length===10&&watch.secondaryItems.length===0,'Provisional route restricted to summary-stream edition; full review required otherwise');
 assert.deepEqual(a.issueReviews,[],'Use full review route for individually held claims');
 return true;
}

// Owner direction is release permission, not a claim of independent fact review.
const directFields=new Set(['schema','commit','decision','publisher','approvedAt','target']);
function validateDirect(a,sha){
 knownFields(a,directFields);
 assert.equal(a.commit,sha,'Owner direction belongs to a different revision');
 assert(/^[a-f0-9]{40}$/.test(sha),'Exact source revision required');
 assert.equal(a.decision,'PUBLISH');
 assert.equal(a.target,'qpueblo');
 assert(publicName(a.publisher),'Accountable publisher required');
 assert(Number.isFinite(Date.parse(a.approvedAt))&&Date.parse(a.approvedAt)<=Date.now()+300000,'Invalid owner direction date');
 return true;
}
export function validateApproval(a,sha,watch){
 if(a?.schema==='qp.owner-directed-release.v1')return validateDirect(a,sha);
 if(a?.schema==='qp.owner-provisional-publication.v1')return validateProvisional(a,sha,watch);
 knownFields(a,publicFields);
 assert.equal(a.schema,'qp.human-publication-approval.v1');
 assert.equal(a.commit,sha,'Approval belongs to a different revision');
 assert.equal(a.decision,'APPROVED');
 for(const key of ['publisher','editorialReviewer','privacyReviewer','rollbackOwner'])
  assert(publicName(a[key]),'Public-safe accountable name required: '+key);
 assert(Number.isFinite(Date.parse(a.approvedAt)),'Approval date missing');
 assert(Date.parse(a.approvedAt)<=Date.now()+300000,'Approval is future-dated');
 assert(/^[a-f0-9]{40}$/.test(a.rollbackCommit),'Rollback revision missing');
 assert(a.rollbackCommit!==sha,'Rollback must refer to an earlier release');
 for(const key of ['rollbackReadbackReceipt','engineeringReceipt','sourceReviewReceipt'])
  assert(digest(a[key]),'Public-safe SHA-256 receipt required: '+key);
 const summariesOnly=watch.publicationMode==='TEN_SUMMARY_STREAM'&&watch.items.length===10&&watch.secondaryItems.length===0;
 const ids=summariesOnly?[]:[...watch.items,...watch.secondaryItems].map(i=>i.id);
 assert(Array.isArray(a.issueReviews),'Issue review list required');
 assert.deepEqual(new Set(a.issueReviews.map(r=>r.id)),new Set(ids),'Every issue needs an editorial decision');
 assert.equal(a.issueReviews.length,ids.length,'Duplicate review IDs');
 for(const r of a.issueReviews){
  knownFields(r,publicReviewFields);
  assert.equal(r.decision,'APPROVED','Unapproved issue '+r.id);
  assert(publicName(r.reviewer),'Public-safe accountable issue reviewer missing');
  assert(r.notes==null,'Private working notes do not belong in a public approval record');
  assert(Array.isArray(r.sourceSnapshots)&&r.sourceSnapshots.length>0&&
   r.sourceSnapshots.every(digest),'Public-safe SHA-256 source snapshot references required');
 }
 return true;
}
