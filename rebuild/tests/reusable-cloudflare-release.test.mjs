import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const workflow=fs.readFileSync(new URL('../../.github/workflows/publish-v2-approved.yml',import.meta.url),'utf8');
test('production release supports new immutable approval records without a per-release workflow',()=>{
 assert.match(workflow,/push:\s*\n\s*branches: \[main\]\s*\n\s*paths:\s*\n\s*- 'rebuild\/approvals\/releases\/\*\.json'/);
 assert.match(workflow,/workflow_dispatch:/);
 assert.match(workflow,/git diff --name-status "\$BEFORE_SHA" HEAD/);
 assert.ok(workflow.includes('[[ ${#changed[@]} -eq 1 ]]'));
 assert.ok(workflow.includes('[[ "$status" == A'));
 assert.match(workflow,/git merge-base --is-ancestor "\$SOURCE_SHA" HEAD/);
 assert.doesNotMatch(workflow,/\b[a-f1-9][a-f0-9]{39}\b/);
});
test('protected deployment checks approval, exact CI, current rollback and served bytes',()=>{
 for(const marker of ['environment: qpueblo-production','group: qpueblo-pages-production','cancel-in-progress: false','node control/scripts/check-publication-ci.mjs','--approval "../control/$APPROVAL_RECORD"','node scripts/check-public-exposure.mjs','assert.equal(j.commit,process.env.ROLLBACK_SHA','--project-name=qpueblo --branch=main --commit-hash="$SOURCE_SHA"','node scripts/verify-publication.mjs','assert.equal(p.publicationAuthorized,false)'])assert.ok(workflow.includes(marker),marker);
 assert.ok(workflow.indexOf('assert.equal(j.commit,process.env.ROLLBACK_SHA')<workflow.indexOf('pages deploy qp-approved'));
 assert.ok(workflow.indexOf('pages deploy qp-approved')<workflow.indexOf('node scripts/verify-publication.mjs'));
});
