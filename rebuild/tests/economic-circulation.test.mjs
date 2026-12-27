import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(p,'utf8');
const ctx={document:{getElementById:id=>id==='econ'?{querySelector:()=>({}),addEventListener:()=>{}}:null},Intl};
vm.createContext(ctx);
vm.runInContext(read('public/v2/primary-jobs-calculator.js'),ctx);
const simulate=ctx.localCirculation;
test('finite circulation matches default, four scenarios and exact closed form',()=>{
 const x=simulate(100,60,5);assert.deepEqual(Array.from(x.values,x=>Math.round(x*100)/100),[100,60,36,21.6,12.96]);assert.ok(Math.abs(x.total-230.56)<1e-8);
 for(const [rate,total] of [[20,1249600],[40,1649600],[60,2305600],[80,3361600]])assert.ok(Math.abs(simulate(1e6,rate,5).total-total)<1e-7);
 for(let r=0;r<=100;r++)for(let n=1;n<=20;n++){const expected=r===100?100*n:100*(1-(r/100)**n)/(1-r/100);const a=simulate(100,r,n);assert.ok(Math.abs(a.total-expected)<1e-7);assert.ok(a.total>=100&&a.total<=100*n+1e-7);}
});
test('bounds, zero and no-recirculation scenarios',()=>{
 assert.equal(simulate(0,50,5).multiplier,null);assert.equal(simulate(100,0,20).total,100);assert.equal(simulate(100,100,20).total,2000);assert.equal(simulate(100,60,1).total,100);
 for(const a of [[-1,60,5],[1,101,5],[1,0,0],[1,0,21],[Infinity,60,5],[100,50.5,5]])assert.throws(()=>simulate(...a),{name:'RangeError'});
});
test('canonical paper and text, source scope, and existing calculator crosswalk',()=>{
 const papers=JSON.parse(read('public/v2/research-papers.v1.json')).papers.filter(x=>x.id==='paper:follow-dollar-2026-12-22');
 assert.equal(papers.length,1);const p=papers[0];assert.equal(p.text,read('public'+p.download));assert.equal(p.sources.length,11);assert.ok(p.sources.every(x=>x.url.startsWith('https://')));
 const h=read('public'+p.url);assert.ok(h.includes('primary-jobs-calculator.html#follow-dollar'));assert.ok(read('public/v2/research/primary-jobs-calculator.html').includes(p.url));assert.ok(p.text.includes('No local retention rates'));assert.ok(h.includes('not measured Pueblo multiplier')||h.includes('not a measured Pueblo multiplier'));
});
