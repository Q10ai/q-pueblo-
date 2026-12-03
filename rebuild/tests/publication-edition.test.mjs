import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {assertRetainedHistoricalEdition as check} from '../../scripts/publication-edition.mjs';
const b=s=>Buffer.from(s,'utf8');
const original=b('# November edition\n\nEvidence — unchanged.\n');
test('identical and clearly appended living editions are accepted',()=>{
 assert.equal(check(original,original),'identical');
 assert.equal(check(original,Buffer.concat([original,b('\n\n# December amendment\n\nNew evidence.\n')])),'append-only');
});
test('historical removal, mutation, empty records and malformed additions fail closed',()=>{
 for(const candidate of [b(''),b('# November edition\n\nEvidence changed.\n'),Buffer.concat([original,b('silent change')]),Buffer.concat([original,b('\n\n# Empty heading\n\n')])])assert.throws(()=>check(original,candidate));
 assert.throws(()=>check(b(''),original));
});
test('real jail living edition retains the dated November baseline byte-for-byte',()=>{
 const archived=fs.readFileSync('public/municipal-jail-amendment-2026-11-24.md');
 const living=fs.readFileSync('public/v2/research/municipal-jail-2026-11-24.txt');
 assert.equal(check(archived,living),'append-only');
 assert(living.includes(Buffer.from('December 2, 2026')));
});
