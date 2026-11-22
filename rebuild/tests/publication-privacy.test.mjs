import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync,execFileSync} from 'node:child_process';

test('approved public package publishes an approval digest, never reviewer attestations',()=>{
 const work=fs.mkdtempSync(path.join(os.tmpdir(),'qp-release-privacy-'));
 try{
  const sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
  const watch=JSON.parse(fs.readFileSync('public/v2/now-2027.json','utf8'));
  const record={
   schema:'qp.human-publication-approval.v1',commit:sha,decision:'APPROVED',
   publisher:'SYNTHETIC TEST PUBLISHER',editorialReviewer:'SYNTHETIC TEST EDITOR',
   privacyReviewer:'SYNTHETIC TEST PRIVACY REVIEWER',rollbackOwner:'SYNTHETIC TEST ROLLBACK',
   approvedAt:'2026-11-21T00:00:00Z',rollbackCommit:'0'.repeat(40),
   rollbackReadbackReceipt:'SYNTHETIC TEST RECEIPT',
   engineeringReceipt:'SYNTHETIC TEST RECEIPT',
   sourceReviewReceipt:'SYNTHETIC TEST RECEIPT',
   issueReviews:[...watch.items,...watch.secondaryItems].map(i=>({
    id:i.id,decision:'APPROVED',reviewer:'SYNTHETIC TEST ISSUE REVIEWER',
    sourceSnapshots:['SYNTHETIC TEST INTERNAL SNAPSHOT REFERENCE']
   }))
  };
  const approval=path.join(work,'approval.json'),out=path.join(work,'site');
  fs.writeFileSync(approval,JSON.stringify(record));
  const run=spawnSync(process.execPath,['scripts/prepare-v2-publication.mjs','--approval',approval,'--out',out],{encoding:'utf8',timeout:30000});
  assert.equal(run.status,0,run.stderr||run.stdout);
  const data=fs.readFileSync(path.join(out,'publication-package.json'),'utf8');
  const manifest=JSON.parse(data);
  assert.equal(manifest.commit,sha);
  assert.equal(manifest.publicationApproved,true);
  assert.match(manifest.approvalRecordSha256,/^[a-f0-9]{64}$/);
  assert(!Object.hasOwn(manifest,'approvalRecord'));
  for(const privateWord of ['SYNTHETIC TEST PUBLISHER','SYNTHETIC TEST ISSUE REVIEWER','SYNTHETIC TEST INTERNAL SNAPSHOT REFERENCE']){
   assert(!data.includes(privateWord),'Internal approval value leaked into public package');
  }
 } finally {fs.rmSync(work,{recursive:true,force:true});}
});
