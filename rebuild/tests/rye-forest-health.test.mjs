import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root=path.resolve('public');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const record=JSON.parse(read('v2/rye-mountain-park.v1.json'));
const html=read('v2/rye-mountain-park.html');
const existing=name=>fs.existsSync(path.join(root,name));

test('Rye research keeps dated provenance and separate public entities',()=>{
 assert.equal(record.schema,'qp.pueblo.living-investigation.v1');
 assert.equal(record.id,'QP-ENV-RYE-2026-001');
 assert.equal(record.asOf,'2026-11-23');
 assert.equal(record.scope.reportedTreatmentAcres,64.2);
 assert.equal(record.scope.reportedParkAcres,100);
 assert.match(record.scope.denominatorWarning,/not a risk-reduction percentage/i);
 assert.equal(record.distinctFrom.owner,'City of Pueblo');
 assert.equal(record.publication.automaticPublication,false);
 assert.equal(record.finance.paidUSD,null);
 assert.equal(record.finance.contractExecutedUSD,null);
 assert.match(record.finance.projectValueStage,/ESTIMATE_NOT_VERIFIED/);
 assert(record.sources.some(s=>s.publisher==='Pueblo County'&&s.type==='official'));
 assert(record.sources.some(s=>s.type==='user-supplied statement'&&s.originalVideoURL===null));
 assert(record.evidence.every(e=>record.sources.some(s=>s.id===e.sourceId)));
});

test('The story is legible, linked, accessible, and does not invent a closeout',()=>{
 assert.match(html,/<main[^>]*id="main"/);
 assert.match(html,/<h1\b/);
 assert.match(html,/href="\/v2\/rye-mountain-park.css"/);
 assert.match(html,/href="\/v2\/rye-mountain-park.v1.json"/);
 assert.match(html,/href="\/v2\/research\/rye-mountain-park-2026-11-23.md"/);
 assert.match(html,/final project acceptance and financial closeout have not been independently reviewed/i);
 assert.match(html,/two different stories/i);
 const routes=[...html.matchAll(/\b(?:src|href)="(\/[a-zA-Z0-9._\/-]+\.(?:html|css|js|json|md|webp))"/g)].map(m=>m[1]);
 for(const route of routes)assert(existing(route.slice(1)),'missing linked public file: '+route);
});

test('Rye story appears in existing KOS topics and Now without creating an eleventh Top 10 issue',()=>{
 const watch=JSON.parse(read('v2/now-2027.json'));
 assert.equal(watch.items.length,10);
 assert.equal(watch.secondaryItems.length,0);
 for(const page of ['v2/index.html','v2/now.html','v2/kos/environment.html','v2/kos/safety.html','v2/kos/recreation.html']){
  assert.match(read(page),/href="\/v2\/rye-mountain-park.html"/,page);
 }
 assert.match(read('v2/library.js'),/\/v2\/rye-mountain-park.v1.json/);
 assert.match(read('v2/now.html'),/additional development/i);
 assert.match(read('v2/kos/environment.html'),/forest health and wildfire mitigation/i);
});

test('The report uses a v2-only publication route and an intact living research packet',()=>{
 assert(existing('v2/research/rye-mountain-park-2026-11-23.md'));
 assert(!existing('resilience-rye-mountain-park.html'));
 assert(!existing('data/qp-rye-mountain-park-2026-11-23.json'));
 const paper=read('v2/research/rye-mountain-park-2026-11-23.md');
 assert.match(paper,/Final acceptance|final acceptance/i);
 assert.match(paper,/Site|Source|Rye Mountain Park/i);
});
