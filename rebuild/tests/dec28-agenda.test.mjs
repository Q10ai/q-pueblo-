import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
test('December 28 agenda preserves all 36 decisions as pending and separates budget measures',()=>{
 const x=JSON.parse(fs.readFileSync('rebuild/data/municipal-reconciliation-2026-12-28.v1.json','utf8'));
 assert.equal(x.count,36); assert.equal(x.records.length,36); assert.equal(new Set(x.records.map(r=>r.item)).size,36);
 for(const r of x.records){assert.match(r.decision_status,/scheduled; not voted/);assert.match(r.source,/^https:\/\/puebloco\.portal\.civicclerk\.com\/event\/1692\/files\/report\/\d+$/);}
 const get=id=>x.records.find(r=>r.item===id);
 assert.equal(get('M13').proposed_amount_usd,4406000);
 assert.equal(get('Q1').proposed_amount_usd,4671007.30);
 assert.equal(get('M2').proposed_amount_usd,60827);
 assert.match(get('S1').boundary,/No override/);
 assert.match(get('S10').boundary,/not new money/);
 assert.match(get('M10').proposal,/Obvio/);
 let p=JSON.parse(fs.readFileSync('public/v2/research-papers.v1.json','utf8')).papers.find(p=>p.id==='paper:council-dec28-2026');
 assert(p);assert.equal(p.text,fs.readFileSync('public/v2/research/council-dec28-2026.txt','utf8'));
 assert.equal(p.sources.length,45);
 assert(p.abstract.includes('do not establish passage'));
});
