import {test} from 'node:test';
import assert from 'node:assert/strict';
import {edition,validateEvidence,projectYearEndEvidence} from '../../scripts/project-year-end-evidence.mjs';
test('year-end provenance rejects duplicates, future dates, unsafe links and financial drift',()=>{
 validateEvidence(edition);
 for(const change of [r=>r.records.push(r.records[0]),r=>r.records[0].reviewed='2027-01-01',r=>r.records[0].reviewed='2026-02-30',r=>r.records[0].source='javascript:alert(1)',r=>r.records[0].amounts.projectedSurplus++,r=>r.records.find(x=>x.id==='pura').summary='PURA recorded $824,226 in cash.']){
  const copy=structuredClone(edition);change(copy);assert.throws(()=>validateEvidence(copy));
 }
});
test('one evidence set generates corresponding pages and searchable entries',()=>{
 const files=new Map(['v2/now.html','follow-money.html','pueblo-boulevard-pura-repayment.html','v2/research/county-budget-recovery-2026.html','v2/kos/money.html'].map(p=>[p,'<h1>Existing</h1><p>Historical original</p>']));
 const index='v2/library-index.v1.json';files.set(index,JSON.stringify({documents:[],collections:[{id:'pages'},{id:'living'}]}));
 projectYearEndEvidence({read:p=>files.get(p),write:(p,v)=>files.set(p,v)});
 for(const [p,html] of files)if(p!==index)assert.match(html,/Historical original/);
 const l=JSON.parse(files.get(index));assert.equal(l.collections[0].count,edition.records.length);
 for(const d of l.documents){const [p,anchor]=d.url.slice(1).split('#');assert(files.get(p).includes('id="'+anchor+'"'));}
 assert.throws(()=>projectYearEndEvidence({read:p=>files.get(p),write:(p,v)=>files.set(p,v)}));
});
