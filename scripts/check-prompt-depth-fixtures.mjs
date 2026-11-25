import assert from 'node:assert/strict';
// Synthetic oracle; no network, city records or production writes.
const expectedJurisdiction="City of Pueblo";
function reconcile(r){if(r.jurisdiction!==expectedJurisdiction||!r.current||![r.adopted,r.amended,r.spent].every(Number.isSafeInteger))return null;return {remaining:r.amended-r.spent,stage:'amended appropriation less expenditure'};}
const fixture={jurisdiction:expectedJurisdiction,current:true,adopted:100,amended:110,spent:90};
assert.deepEqual(reconcile(fixture),{remaining:20,stage:'amended appropriation less expenditure'});
assert.equal(reconcile({...fixture,jurisdiction:"City of Colorado Springs"}),null);
assert.equal(reconcile({...fixture,current:false}),null);
assert.equal(reconcile({...fixture,spent:undefined}),null);
console.log('PASS four synthetic fiscal oracle checks; not site verification');
