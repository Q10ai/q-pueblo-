// Explicit, deterministic editorial safety and source integrity checks for the November 23 edition.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(p,'utf8');
const evidence=JSON.parse(read('public/data/qp-county-budget-2027-watch-2026-11-23.json'));
const html=read('public/v2/county-budget-2027-watch.html');
const css=read('public/v2/county-budget-2027-watch.css');
const now=read('public/v2/now.html');
const build=read('scripts/build-v2-publication.mjs');
assert.equal(evidence.id,'QP-FIN-2027-COUNTY');
assert.equal(evidence.status,'PRELIMINARY_PROPOSED_NOT_ADOPTED');
assert.equal(evidence.automaticPublication,false);
assert.match(evidence.reviewBoundary,/not reconciled line-by-line/i);
assert.equal(evidence.reviewedAt,'2026-11-23');
assert(evidence.sources.length>=5 && evidence.claims.length>=12);
const ids=new Set(evidence.sources.map(s=>s.id));
assert.equal(ids.size,evidence.sources.length);
assert.equal(new Set(evidence.claims.map(c=>c.id)).size,evidence.claims.length);
for(const s of evidence.sources){assert.match(s.url,/^https:\/\//);assert.equal(s.accessed,evidence.reviewedAt);}
for(const c of evidence.claims){assert(ids.has(c.source),'Unknown source for '+c.id);assert.equal(c.unit,'USD_M');assert(!/ADOPTED_2027/.test(c.stage));}
const byId=Object.fromEntries(evidence.claims.map(c=>[c.id,c]));
assert(Math.abs(byId.C05.value/byId.C04.value*100-49.85)<0.02);
assert.equal(Number((byId.C07.value-byId.C06.value).toFixed(2)),38.55);
assert.equal(byId.C03.value,1.26);
assert.match(byId.C03.note,/rounded/i);
assert.match(html,/Preliminary proposal/);
assert.match(html,/not an adopted budget/i);
assert.match(html,/Nov(ember)? 23, 2026/i);
assert.match(html,/Dec 10/);
assert.match(html,/time or venue/);
assert.match(html,/county-budget-2027-watch-2026-11-23\.json/);
assert.match(html,/county-budget-2027-watch\.css/);
assert(!/<script\b/i.test(html),'Static-only release; CSP forbids inline scripts');
assert(css.length>500);
assert(now.includes('county-budget-2027-watch.html'),'Now page lacks budget update');
assert(build.includes('county-budget-2027-watch.html'),'Static generator would overwrite the new Now link');
assert(fs.existsSync('public/report-county-budget-2027.html'),'Historical edition must survive');
console.log('PASS: 2027 county budget evidence, published-page safety and source/date linkage');
