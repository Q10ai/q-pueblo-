import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewSummary} from '../../scripts/update-review-queue.mjs';
test('due-review lane preserves unknowns, exact identity and read-only boundary',()=>{
 const watch={items:[{id:'a',title:'Water',asOf:'2026-12-01',reviewDue:'2026-12-03'},{id:'b',title:'Budget',asOf:'2026-11-01',reviewDue:'2026-11-30'}]};
 const updates={edition:'2026-12-01',updates:[{id:'c',title:'New item',reviewDue:'2026-12-09'}]};
 const contract={resourceGuides:[{id:'guide',owner:'community-access',asOf:'2026-12-01',reviewDue:null}],queue:{continuityIssue:255}};
 const out=reviewSummary({watch,updates,contract,day:'2026-12-03'});
 assert.equal(out.total,4);
 assert.equal(out.due.length,3);
 assert.deepEqual(out.counts,{REVIEW_DUE:1,LAST_KNOWN:1,WITHIN_REVIEW_WINDOW:1,DATED_ONLY:1});
 assert.equal(out.observedScan,null);
 assert.equal(out.reviewThroughput,null);
 assert.equal(out.cost,null);
 assert.equal(out.automaticPublication,false);
 assert.equal(out.automaticClaimCertification,false);
 assert.throws(()=>reviewSummary({watch:{items:[...watch.items,watch.items[0]]},updates,contract,day:'2026-12-03'}),/Duplicate/);
});
