import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const root=new URL('../../public/',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
const p1='v2/research/homelessness-housing-affordability-2026-12-27.html',p2='v2/research/food-insecurity-nutrition-2026-12-27.html';
const a=read(p1),b=read(p2);
test('historical rent geography and source access boundary',()=>{
 assert.match(a,/\$1,082/);assert.match(a,/\$1,111/);assert.match(a,/County geography includes more than the city/);assert.match(a,/direct fetches unavailable/);
});
test('housing burden examples use valid ratio and unknown income',()=>{
 assert.equal((1150/2000*100).toFixed(1),'57.5');assert.equal((1150/3000*100).toFixed(1),'38.3');assert.equal((1150/4000*100).toFixed(2),'28.75');assert.match(a,/report the ratio undefined rather than zero/);
});
test('project stages are cohort-matched, no presumed delivery',()=>{
 assert.equal(80/100,.8);assert.equal(60/80,.75);assert.equal(60/100,.6);assert.match(a,/If the permit dates, project types, unit identities or jurisdiction differ, refuse the ratio/);assert.match(a,/PIT measure|point-in-time measure/);
});
test('food measures and funding states not interchangeable',()=>{
 assert.match(b,/13.7% national figure must not be applied to Pueblo/);assert.match(b,/percentages of people from percentages of households/);assert.match(b,/period-unknown claims/);assert.match(b,/A benefit entitlement pending approval is not yet usable money/);
});
test('fictional household gaps and unique household boundaries',()=>{
 const gap=(cost,resources)=>Math.max(0,cost-resources);
 assert.equal(gap(400,2300-2060),160);assert.equal(gap(400,2300-2060+90),70);assert.equal(gap(400,2300-2060+90-60),130);
 assert.match(b,/one household and three visits, not three distinct households/);assert.match(b,/arithmetic illustration/);
});
test('direct provider links, no availability guarantee, inherited sources',()=>{
 assert.match(a,/719-542-6741/);assert.match(a,/719-545-8776/);assert.match(b,/719-666-3849/);assert.match(a,/listing|referral is not placement/);
 for(const r of [a,b]){assert.match(r,/v2\/research\/regional-service-continuity-2026-12-01.html/);assert.match(r,/<details><summary>Research abstract/);assert.match(r,/December 27, 2026/);}
});
test('both source papers indexed once, existing research register retained',()=>{
 const h=read('v2/community-resources.html'),s=read('sitemap.xml'),i=JSON.parse(read('v2/library-index.v1.json'));
 assert.ok(i.documents.length>=637,"published historical baseline must not shrink");assert.equal(new Set(i.documents.map(d=>d.id)).size,i.documents.length);assert.equal([...h.matchAll(/id="qp-r\d\d"/g)].length,20);
 for(const p of [p1,p2]){assert.equal(i.documents.filter(d=>d.id==='route:'+p).length,1);assert(h.includes('href="/'+p+'"'));assert(s.includes(p));}
});
