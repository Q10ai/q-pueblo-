// One-time owner-authorized release finalizer. Never deploys or reads credentials.
// This replaces obsolete per-report paperwork only for the reviewed ten-summary edition.
// A source link, byte hash or green CI check is not an independent factual certification.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';

export const SOURCE_SHA='6d099d9ae3fd1b1d4a24348ca9d64161e5e8d980';
export const ROLLBACK_SHA='3d32fdb252a51e07f5c32423712c982047f8eea7';
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');

export function validateOwnerIntent(intent){
 assert(intent&&typeof intent==='object'&&!Array.isArray(intent),'Owner intent required');
 assert.deepEqual(Object.keys(intent).sort(),[
  'actor','decision','humanFactCheckCertification','oneTime','owner','privacyCertification',
  'rollbackCommit','schema','scope','sourceCommit','target'
 ].sort(),'Owner intent fields must be explicit and public-safe');
 assert.equal(intent.schema,'qp.owner-publication-intent.v1');
 assert.equal(intent.decision,'PUBLISH_EXISTING_PRODUCTION');
 assert.equal(intent.sourceCommit,SOURCE_SHA,'Owner authorization must pin the exact tested source revision');
 assert.equal(intent.rollbackCommit,ROLLBACK_SHA,'Prior public rollback revision must remain unchanged');
 assert.equal(intent.target,'qpueblo');
 assert.equal(intent.scope,'TEN_SUMMARY_STREAM');
 assert.equal(intent.owner,'Cindy');
 assert.equal(intent.actor,'Q10ai');
 assert.equal(intent.oneTime,true);
 assert.equal(intent.humanFactCheckCertification,false,'Do not misrepresent technical validation as independent fact checking');
 assert.equal(intent.privacyCertification,false,'Do not invent a personal privacy-review attestation');
 return true;
}

function main(){
 const args=process.argv.slice(2),v=k=>{const n=args.indexOf(k);return n>=0?args[n+1]:null;};
 const intentPath=v('--intent'),out=v('--out');
 assert(intentPath&&out,'Use --intent <owner-intent.json> --out <clean-site-directory>');
 const intent=JSON.parse(fs.readFileSync(intentPath,'utf8'));validateOwnerIntent(intent);
 const root=path.resolve(out),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
 const write=(p,obj)=>fs.writeFileSync(path.join(root,p),JSON.stringify(obj,null,2)+'\n');
 const revision=read('deployment-revision.json'),manifest=read('release-manifest.json'),pkg=read('publication-package.json');
 const watch=read('v2/now-2027.json'),migration=read('clean-migration-readiness.json');
 assert.equal(revision.commit,SOURCE_SHA);assert.equal(revision.target,'qpueblo');
 assert.equal(revision.mode,'REVIEW_CANDIDATE_NOT_APPROVED');
 assert.equal(manifest.commit,SOURCE_SHA);assert.equal(manifest.target??manifest.publicationTarget,'existing qpueblo Cloudflare Pages');
 assert.equal(manifest.homepageTiles,26);assert.equal(manifest.subjectTiles,25);
 assert.equal(manifest.subjectSubcategories,176);assert.equal(manifest.featuredIssues,10);
 assert.equal(manifest.standaloneIssueReports,0);
 assert.equal(pkg.commit,SOURCE_SHA);assert.equal(pkg.target,'qpueblo');
 assert.equal(pkg.publicationApproved,false);assert.equal(pkg.cleanRebuild,true);
 assert.equal(migration.count,0,'Unresolved content reference prevents publication');
 assert.equal(watch.publicationMode,'TEN_SUMMARY_STREAM');
 assert.equal(watch.items.length,10);assert.equal(watch.secondaryItems.length,0);
 assert.equal(fs.readdirSync(path.join(root,'v2/read')).filter(x=>x.startsWith('issue-')).length,0);
 assert(pkg.files.length>200,'Unexpectedly small release package');
 for(const f of pkg.files){
  assert(!f.path.startsWith('/')&&!f.path.includes('..'),'Unsafe package path');
  const file=path.join(root,f.path),stat=fs.lstatSync(file);
  assert(stat.isFile()&&!stat.isSymbolicLink(),'Nonregular package file');
  assert.equal(hash(fs.readFileSync(file)),f.sha256,'Candidate asset differs from initial manifest: '+f.path);
 }
 revision.mode='OWNER_AUTHORIZED_PRODUCTION_RELEASE';
 manifest.approvalRecorded=true;
 manifest.approvalKind='OWNER_AUTHORIZATION_WITH_CI_VALIDATION';
 write('deployment-revision.json',revision);
 write('release-manifest.json',manifest);
 pkg.publicationApproved=true;
 pkg.approvalRecordSha256=hash(JSON.stringify(intent));
 pkg.approvalKind='OWNER_PUBLICATION_INTENT';
 pkg.humanFactCheckCertified=false;
 pkg.independentPrivacyReviewCertified=false;
 pkg.files=pkg.files.map(f=>({...f,sha256:hash(fs.readFileSync(path.join(root,f.path)))}));
 write('publication-package.json',pkg);
 assert.equal(pkg.files.filter(f=>f.path.startsWith('v2/read/issue-')).length,0);
 console.log(JSON.stringify({authorized:true,commit:SOURCE_SHA,target:'qpueblo',files:pkg.files.length,
  tenSummaries:10,subjectTiles:25,internalReportApprovalsRequired:0,
  humanFactCheckCertified:false,independentPrivacyReviewCertified:false}));
}
if(process.argv[1]&&path.resolve(process.argv[1])===path.resolve(new URL(import.meta.url).pathname))main();
