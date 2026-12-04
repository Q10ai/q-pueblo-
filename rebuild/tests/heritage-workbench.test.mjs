import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync('public/'+p,'utf8');
const source=read('v2/heritage-workbench.js'),module={exports:{}};
vm.runInNewContext(source,{module});
const {maps,plans,compare,plan}=module.exports;
const slug='pueblo-living-heritage-2026-12-03';
const page=read('v2/research/'+slug+'.html'), atlas=read('v2/maps.html');
test('heritage source comparison is deterministic and does not infer geography',()=>{
 assert.equal(new Set(maps.map(x=>x[0])).size,12);
 assert.equal(compare('m1883','m1905').gap,22);
 assert.equal(compare('m1883','m1883').same,true);
 assert.equal(compare('missing','m1905'),null);
 assert.equal(compare('maerial','m1905').eraOnly,true);
});
test('public source discovery uses fixed HTTPS sources and no persistence',()=>{
 assert.equal(new Set(plans.map(x=>x[0])).size,6);
 assert.equal(plan('missing'),null);
 for(const u of [...maps.map(x=>x[4]),...plans.flatMap(x=>x[2].map(y=>y[1]))]){
   assert.equal(new URL(u).protocol,'https:');
   assert(page.includes(u.replaceAll('&','&amp;')),'Missing static fallback for '+u);
 }
 assert(!/fetch\(|XMLHttpRequest|localStorage|sessionStorage|sendBeacon|innerHTML/.test(source));
});
test('paper text, source registry and Atlas references remain coherent',()=>{
 const rec=JSON.parse(read('v2/research-papers.v1.json')).papers.find(x=>x.id==='paper:'+slug);
 assert(rec&&rec.sources.length>=60);
 assert.equal(rec.text,read('v2/research/'+slug+'.txt'));
 assert.equal(new Set(rec.sources.map(x=>x.url)).size,rec.sources.length);
 assert(page.includes('id="heritage-workbench"')&&page.includes('id="research-paper"'));
 assert(atlas.includes(rec.url+'#heritage-workbench'));
 assert(read('v2/index.html').includes(rec.url));
});
