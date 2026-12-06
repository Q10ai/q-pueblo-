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
