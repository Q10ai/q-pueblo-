import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {classify,partition,mountainDay,validDay}=require('../../public/v2/freshness-core.js');
test('last-known archive uses inclusive local review date and never asserts an outcome',()=>{
 const r={id:'budget',asOf:'2026-11-21',reviewDue:'2026-11-30',state:'PROPOSED'};
 assert.equal(classify(r,'2026-11-30'),'REVIEW_DUE');
 assert.equal(classify(r,'2026-12-01'),'LAST_KNOWN');
 assert.equal(partition([r],'2027-01-01').archive[0].state,'PROPOSED');
 assert.equal(classify({...r,reviewDue:null},'2027-01-01'),'DATED_ONLY');
 assert.equal(classify({...r,asOf:'2027-01-02'},'2027-01-01'),'DATE_UNVERIFIED');
 assert.equal(classify({...r,reviewDue:'2027-02-01',expiresAt:'2026-12-31'},'2027-01-01'),'LAST_KNOWN');
 assert.equal(mountainDay(new Date('2027-01-01T05:59:00Z')),'2026-12-31');
 assert.equal(mountainDay(new Date('2027-01-01T07:00:00Z')),'2027-01-01');
 assert.equal(validDay('2026-02-30'),false);
});
