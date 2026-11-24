import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {readApprovals,resolveLiveApproval} from '../../scripts/resolve-live-approval.mjs';
const sha='a'.repeat(40);
test('new full-review release records are discoverable without a target field',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'qp-release-'));
 try{
  fs.mkdirSync(path.join(dir,'releases'));
  const file=path.join(dir,'releases',sha+'.json');
  fs.writeFileSync(file,JSON.stringify({schema:'qp.human-publication-approval.v1',commit:sha,decision:'APPROVED'}));
  assert.deepEqual(resolveLiveApproval(readApprovals(dir),sha),{mode:'full-review',file});
  fs.writeFileSync(path.join(dir,'duplicate.json'),fs.readFileSync(file));
  assert.throws(()=>resolveLiveApproval(readApprovals(dir),sha),/Exactly one/);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('production parity selects clean package for clean release ids',()=>{
 const workflow=fs.readFileSync(new URL('../../.github/workflows/live-parity.yml',import.meta.url),'utf8');
 assert.match(workflow,/QP-V2-CLEAN-\*\) packager=scripts\/prepare-clean-v2-publication\.mjs/);
 assert.match(workflow,/QP-V2-\*\) packager=scripts\/prepare-v2-publication\.mjs/);
 assert.match(workflow,/verify-publication\.mjs/);
});
