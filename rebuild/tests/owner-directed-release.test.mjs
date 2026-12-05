import test from 'node:test';
import assert from 'node:assert/strict';
import {validateApproval} from '../../scripts/publication-approval.mjs';
const sha='a'.repeat(40);
const direction={schema:'qp.owner-directed-release.v1',commit:sha,decision:'PUBLISH',publisher:'Test Owner',approvedAt:'2026-11-01T00:00:00Z',target:'qpueblo'};
test('owner-directed release needs only explicit source-bound direction, not manual receipts',()=>{
 assert.equal(validateApproval(direction,sha,{}),true);
 for(const bad of [{commit:'b'.repeat(40)},{decision:'PENDING'},{target:'other'},{publisher:''},{approvedAt:'invalid'},{sourceReviewReceipt:'fabricated'}])assert.throws(()=>validateApproval({...direction,...bad},sha,{}));
});
