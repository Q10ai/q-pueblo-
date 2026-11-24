import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {calculate}=require('../../public/v2/research/county-budget-model.js');
const {build}=require('../../public/v2/qified-product-core.js');
const registry=JSON.parse(fs.readFileSync(new URL('../../public/v2/research-papers.v1.json',import.meta.url),'utf8'));
const paper=registry.papers[0];
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8);
test('county scenario and LEAP thresholds reconcile',()=>{
 const base={revenue:0,savings:100,cost:0,opening:0};
 for(const [over,annual,ending] of [[{},1.26,2.16],[{revenue:1},.0333,.9333],[{revenue:2},-1.1934,-.2934],[{savings:80},-.702,.198],[{revenue:2,savings:80,cost:2},-5.1554,-4.2554],[{opening:22},1.26,-19.84]]){
  const r=calculate({...base,...over});close(r.annual,annual);close(r.ending,ending);
 }
 close(calculate({...base,savings:80}).annual+1,.298);
 close(calculate({...base,revenue:2,savings:80,cost:2}).annual+1,-4.1554);
 assert.throws(()=>calculate({...base,opening:23}),RangeError);
});
test('authored full product matches downloadable edition and includes substantive results',()=>{
 const raw=fs.readFileSync(new URL('../../public'+paper.download,import.meta.url),'utf8');
 assert.equal(paper.text,raw);
 assert.ok(raw.split(/\s+/).length>2000);
 assert.match(raw,/LEAP: a service-preserving recovery decision product/);
 assert.match(raw,/\$5\.1554 million/);
 const result=build({kind:'paper',question:'County budget',doc:paper,paper});
 assert.equal(result.state,'AUTHORED_PAPER');assert.equal(result.text,raw);
});
test('unmapped full report cannot be synthesized from an index',()=>{
 const result=build({kind:'paper',question:'County budget',doc:{id:'different'},paper});
 assert.equal(result.state,'EVIDENCE_GAP');
 assert.doesNotMatch(result.text,/2024 audited/);
 const fallback=build({kind:'mini',question:'Other issue',doc:{id:'route:issues.html',title:'Issues',url:'/issues.html',text:'RAW INTERNAL INDEX SENTINEL'}});
 assert.doesNotMatch(fallback.text,/RAW INTERNAL INDEX SENTINEL/);
});
