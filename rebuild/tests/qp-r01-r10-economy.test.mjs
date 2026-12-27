import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const root=new URL('../../public/',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
const p1='v2/research/poverty-household-economic-insecurity-2026-12-27.html',p2='v2/research/employment-economic-mobility-2026-12-27.html';
const r1=read(p1),r2=read(p2);
test('same dollar basis household medians not independent geography',()=>{
 assert.equal(64010-56664,7346);assert.match(r1,/overlapping geographic populations/);assert.match(r1,/direct County QuickFacts retrieval was blocked/);
});
test('fictional household cash constraints not measured Pueblo costs',()=>{
 assert.equal(3000-2700-400,-100);assert.match(r1,/invented numbers/);assert.match(r1,/Noncash food or medical benefits should not be treated as unrestricted cash/);
});
test('actual BLS arithmetic and vintage remain distinct',()=>{
 assert.equal((4887/72029*100).toFixed(1),'6.8');assert.equal(4887-4337,550);
 assert.equal((6.1-5.2).toFixed(1),'0.9');assert.match(r2,/October 2025 cells did not show values/);assert.match(r2,/not seasonally adjusted/);assert.match(r2,/preliminary/);
});
test('gross hypothetical work comparison does not predict advantage',()=>{
 assert.equal(20*18,360);assert.equal(30*16,480);assert.match(r2,/Both jobs are hypothetical/);assert.match(r2,/Do not subtract payroll jobs from civilian labor force/);
});
test('resident pathways and original source links are present',()=>{
 assert.match(r1,/county\.pueblo\.org\/human-services/);
 assert.match(r2,/county\.pueblo\.org\/human-services-department\/colorado-workforce-center/);
 assert.match(r2,/719-562-3731/);
 for(const html of [r1,r2]){assert.match(html,/v2\/research\/regional-service-continuity-2026-12-01\.html/);assert.match(html,/v2\/research\/follow-dollar-2026-12-22\.html/);assert.match(html,/December 27, 2026/);assert.match(html,/<details><summary>Research abstract/);}
});
test('both subject pages indexed in help with no duplicate IDs',()=>{
 const h=read('v2/community-resources.html');const index=JSON.parse(read('v2/library-index.v1.json'));
 for(const p of [p1,p2]){assert.ok(h.includes('href="/'+p+'"'));assert.equal(index.documents.filter(d=>d.id==='route:'+p).length,1);assert.ok(read('sitemap.xml').includes(p));}
 assert.ok(index.documents.length>=635,"published historical baseline must not shrink");assert.equal(new Set(index.documents.map(d=>d.id)).size,index.documents.length);
});
