import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync('public'+p,'utf8');
const load=p=>JSON.parse(read(p));
test('recovered source directory is accessible and exact, not a live connector',()=>{const p='/v2/data/qp-kos-resource-links-2026-11-21.json',data=load(p),page=read('/v2/kos/sources.html');assert.equal(data.resources.length,35);assert.equal(new Set(data.resources.map(r=>r.id)).size,35);assert.ok(page.includes(p));assert.equal((page.match(/data-source-id=/g)||[]).length,35);for(const r of data.resources){assert.equal(new URL(r.url).protocol,'https:');assert.ok(page.includes('data-source-id="'+r.id+'"'));assert.ok(page.includes(r.checked));}assert.match(page,/not active search connectors/);});
test('dated evidence registers remain distinct from new findings',()=>{const b=load('/v2/data/qp-county-budget-2027-watch-2026-11-23.json'),p=load('/v2/data/qp-production-portfolio-20261123.json');assert.equal(b.status,'PRELIMINARY_PROPOSED_NOT_ADOPTED');assert.equal(b.automaticPublication,false);assert.equal(p.approval,'PENDING_HUMAN_EDITORIAL_REVIEW');assert.ok(read('/v2/research/county-budget-recovery-2026.html').includes('/v2/data/qp-county-budget-2027-watch-2026-11-23.json'));assert.ok(read('/v2/research/pueblo-production-falcon-2026.html').includes('/v2/data/qp-production-portfolio-20261123.json'));});
