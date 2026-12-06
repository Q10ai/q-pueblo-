import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {fiscalKO:k}=require('../../public/regional-transition-tools.js');
const defaults=m=>Object.fromEntries(m.inputs.map(i=>[i[0],i[3]]));
const get=id=>k.models.find(m=>m.id===id);
const calc=(id,changes={})=>k.calculate(id,{...defaults(get(id)),...changes});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b);
test('fiscal KO registry: stable unique IDs, valid bounded inputs and finite results',()=>{
 assert.equal(k.models.length,10);assert.equal(new Set(k.models.map(m=>m.id)).size,10);
 for(const m of k.models){assert.ok(m.note&&m.formula&&m.outputs.length);for(const i of m.inputs){assert.ok(i[4]<=i[3]&&i[3]<=i[5]);}for(const index of [3,4,5]){const r=k.calculate(m.id,Object.fromEntries(m.inputs.map(i=>[i[0],i[index]])));assert.deepEqual(Object.keys(r).sort(),m.outputs.map(x=>x[0]).sort());assert.ok(Object.values(r).every(Number.isFinite));}}
});
test('fiscal KO arithmetic and breakpoints',()=>{
 near(calc('KO-FIN-001').balance,1.26);near(calc('KO-FIN-002').balance,.0333);near(calc('KO-FIN-003').gap,4.63);near(calc('KO-FIN-004',{principal:30,rate:0,years:10}).annual,3);near(calc('KO-FIN-005').change,5.9);near(calc('KO-FIN-006').net,2.145);near(calc('KO-FIN-007').advantage,4.08);near(calc('KO-FIN-008').projected,5.94);near(calc('KO-FIN-009',{actualSale:0,actualBorrow:0}).balance,-21.1);near(calc('KO-FIN-010',{revenue:10,spending:10,rg:5,sg:5}).balance,0);
});
test('invalid input rejected',()=>{assert.throws(()=>calc('KO-FIN-003',{payment:0}));assert.throws(()=>calc('KO-FIN-004',{years:1.5}));assert.throws(()=>calc('KO-FIN-006',{salary:NaN}));assert.throws(()=>k.calculate('unknown',{}));});

test('guided scenario products preserve inputs, evidence, baseline and computed results',()=>{
 const m=get('KO-FIN-003'),v={...defaults(m),tax:2,payment:6};const p=k.makeProducts(m.id,v);
 near(p.ko.results.gap,4);near(p.ko.baselineResults.gap,4.63);
 assert.equal(p.qified.state,'PROVISIONAL_LOCAL_PRODUCT');assert.deepEqual(p.qified.knowledgeObject,p.ko);
 assert.match(p.report,/4,000,000/);assert.match(p.report,/MATHEMATICS/);assert.match(p.report,/BEFORE ACTING/);
 assert.equal(p.ko.scenarioInputs.tax,2);assert.equal(defaults(m).tax,1.37);
 for(const m of k.models){const r=k.makeProducts(m.id,defaults(m));assert.ok(r.report.length>200);assert.equal(r.ko.model.id,m.id);assert.ok(r.qified.evidence.limitations);assert.ok(r.rows.every(x=>x.change===0));}
 assert.throws(()=>k.makeProducts(m.id,{...v,payment:0}));
});

test('QFiscal artwork has unique model destinations and a complete crop manifest',async()=>{
 const fs=await import('node:fs');
 const art=JSON.parse(fs.readFileSync(new URL('../../public/assets/qfiscal/artwork.v1.json',import.meta.url)));
 assert.equal(art.placements.length,12);
 assert.equal(new Set(art.placements.map(x=>x.cell)).size,12);
 assert.deepEqual(k.artModels.map(x=>x[0]),k.models.map(x=>x.id));
 for(const [id,label,cell] of k.artModels)assert.ok(art.placements.some(x=>x.id===id&&x.label===label&&x.cell===cell));
 const bytes=fs.readFileSync(new URL('../../public/assets/qfiscal/qfiscal-art-master.webp',import.meta.url));
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.ok(bytes.length>100000);
});
