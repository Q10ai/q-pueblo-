import test from 'node:test';
import assert from 'node:assert/strict';
import {countyScenario,jailScenario,scenarios,createPaper,appendMoment,route} from '../../scripts/project-intelligence-completion.mjs';
import fs from 'node:fs';
test('county operating and opening receipt shocks are separate and rounded',()=>{
 assert.deepEqual(countyScenario(),{annualM:1.26,endingM:2.16});
 assert.deepEqual(countyScenario({revenueMiss:.01,cutDelivery:.8}),{annualM:-1.9287,endingM:-1.0287});
 assert.deepEqual(countyScenario({openingReceiptsMissing:22}),{annualM:1.26,endingM:-19.84});
 assert.throws(()=>countyScenario({cutDelivery:2}));assert.throws(()=>countyScenario({revenueMiss:NaN}));
});
test('jail occupancy and fixed invoice are distinct',()=>{
 const a=jailScenario({beds:30,rate:77.16,occupancy:.6}),b=jailScenario({beds:30,rate:77.16,occupancy:.6,fixed:true});
 assert.equal(a.annualInvoice,506941.2);assert.equal(b.annualInvoice,844902);assert.equal(b.unusedReservationCost,337960.8);assert.equal(a.occupiedBedDays,b.occupiedBedDays);assert.throws(()=>jailScenario({beds:30,rate:77.16,occupancy:1.2}));
});
test('paper includes findings, sources, learning, limits and model results',()=>{
 const p=createPaper();assert.equal(p.url,route);assert(p.text.length>10000);assert(p.text.includes('negative $5.10M'));assert(p.text.includes('$128,202,143'));assert(p.text.includes('Legacy Learning'));assert(p.text.includes('not independently peer-reviewed'));assert.equal(p.sources.length,16);assert.equal(scenarios().length,9);
});
test('update amendment retains prior evidence and only re-dates rechecked topics',()=>{
 const files=new Map();const read=p=>files.get(p)??fs.readFileSync('public/'+p,'utf8'),write=(p,s)=>files.set(p,s);
 const old=read('v2/data/qp-update-to-moment-2026-11-24.json');const x=appendMoment({read,write});assert.equal(x.updates.filter(r=>r.sourceCheck==='2026-11-28').length,4);assert.equal(x.updates.filter(r=>r.sourceCheck==='2026-11-24').length,4);assert.equal(read('v2/data/qp-update-to-moment-2026-11-24.json'),old);const index=JSON.parse(read('v2/data/qp-update-to-moment-index.v1.json'));assert.deepEqual(index.editions.map(e=>e.edition),['2026-11-24','2026-11-28','2026-12-08']);assert.equal(index.latest,'/v2/data/qp-update-to-moment-2026-12-08.json');appendMoment({read,write});assert.deepEqual(JSON.parse(read('v2/data/qp-update-to-moment-index.v1.json')),index);assert.equal((read('v2/kos/kos.html').match(/id="utm-nov28"/g)||[]).length,1);for(const r of x.updates.filter(r=>r.anchor)){assert(read('v2/kos/kos.html').includes('id="'+r.anchor+'"'));assert(r.sourceIds.every(k=>x.sources[k]));}
});
