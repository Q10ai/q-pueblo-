import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildRegistry,makeSorter} from '../../scripts/shard-registry.mjs';
import {maintainIndex,pack,unpack} from '../../scripts/maintain-shard-registry.mjs';
const queue=JSON.parse(fs.readFileSync('rebuild/research/2026-12-08-full-estate-completion-queue.json','utf8'));
const registry=buildRegistry(queue);
test('lossless compressed registry retains original identities, provenance and uncertainty',()=>{
 const first=pack(registry),second=pack(registry);
 assert.deepEqual(unpack(first.compressed),registry);assert.deepEqual(first.compressed,second.compressed);
 assert(first.metrics.compressedBytes<first.metrics.uncompressedBytes);
 assert.deepEqual(buildRegistry(queue),registry);
});
test('unchanged index features reused, output search equal to fresh rebuild',()=>{
 const first=maintainIndex(registry),second=maintainIndex(registry,unpack(pack(first.cache).compressed));
 assert.equal(first.metrics.rebuilt,registry.records.length);
 assert.equal(second.metrics.reused,registry.records.length);assert.equal(second.metrics.rebuilt,0);
 const a=makeSorter(registry),b=makeSorter(registry,second.featuresById);
 for(const text of ['housing shelter','steel employment','food culture','county budget','water energy','fictional impossible query'])
  assert.deepEqual(a.search({text}),b.search({text}));
 assert.deepEqual(a.search({references:['REG-068']}),b.search({references:['REG-068']}));
});
test('changed, added and removed records invalidate only affected feature rows',()=>{
 const first=maintainIndex(registry),r=structuredClone(registry);
 const removed=r.records.shift();r.records[0].title+=' unique zirconium change';
 r.records.push({...r.records[0],id:'synthetic:added',sourceId:'synthetic-added',title:'synthetic unrelated tessellation'});
 const second=maintainIndex(r,first.cache);
 assert.equal(second.metrics.changed,1);assert.equal(second.metrics.added,1);assert.equal(second.metrics.removed,1);
 assert.equal(second.metrics.rebuilt,2);assert.equal(second.metrics.reused,registry.records.length-2);
 assert(!second.featuresById.has(removed.id));
 const a=makeSorter(r),b=makeSorter(r,second.featuresById);
 for(const text of ['zirconium change','unrelated tessellation','housing shelter'])assert.deepEqual(a.search({text}),b.search({text}));
});
test('damaged cache feature digest forces rebuild and self retrieval can be excluded',()=>{
 const first=maintainIndex(registry);first.cache.entries[0].features.terms.push('corrupt');
 const second=maintainIndex(registry,first.cache);assert.equal(second.metrics.rebuilt,1);
 const r=registry.records.find(x=>x.collection==='intake'),s=makeSorter(registry,second.featuresById);
 assert(!s.search({text:r.title,references:r.refs,excludeIds:[r.id],limit:100}).candidates.some(c=>c.id===r.id));
 assert.equal(s.inventory().records,registry.records.length);
});
