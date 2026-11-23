import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),search=require('../../public/v2/library-search-core.js');
const load=p=>JSON.parse(fs.readFileSync('public/'+p,'utf8'));
const index=load('v2/library-index.v1.json'),prepared=search.prepare(index.documents);
test('all source identities survive search without conflating identical labels',()=>{
 assert.equal(new Set(index.documents.map(d=>d.id)).size,index.documents.length);
 for(const [file,key,prefix] of [['data/q-pueblo-issue-index-2026-11-09.json','issues','historical:'],['data/qp-three-hop-2026-11-13.json','issues','connected:'],['data/qp-three-hop-2026-11-13.json','entities','entity:']]){
  assert.deepEqual(new Set(index.documents.filter(d=>d.id.startsWith(prefix)).map(d=>d.id)),new Set(load(file)[key].map(d=>prefix+d.id)));
 }
 const duplicates=index.documents.filter(d=>d.title==='Half-Cent Jobs Fund principal, interest, and voter-purpose controls');
 assert(duplicates.some(d=>d.id.startsWith('historical:'))&&duplicates.some(d=>d.id.startsWith('connected:')));
});
test('search finds full public reading text, restricts collections and preserves dates',()=>{
 const r=search.search(prepared,'County budget','current');
 assert(r.total>0&&r.hits.every(h=>h.doc.collections.includes('current')));
 assert(search.search(prepared,'medciaid','current').total>0,'transposed letters recover in titles');
 assert(search.search(prepared,'zzzzzzzzzzzzzzzzzz').total===0);
 assert(search.search(prepared,'what is the').needsQuery);
 assert(search.search(prepared,'budget','entities').hits.every(h=>h.doc.collections.includes('entities')));
 assert(index.documents.some(d=>d.collections.includes('pages')&&d.text.length>10000),'full reading text retained');
 assert(index.documents.filter(d=>d.collections.includes('entities')).every(d=>d.edition===null));
 assert(index.documents.some(d=>d.url==='/v2/now.html#issue-sheriff-staffing-2027'&&/unincorporated/i.test(d.text)));
 assert(search.search(prepared,'unincorporated','current').hits.some(h=>h.doc.url==='/v2/now.html#issue-sheriff-staffing-2027'));

});
test('one Top 10 page exposes dated summaries, original sources and expandable details without JavaScript',()=>{
 const watch=load('v2/now-2027.json');
 const now=fs.readFileSync('public/v2/now.html','utf8');
 assert.equal(watch.items.length,10);
 assert.equal(watch.secondaryItems.length,0);
 assert(!now.includes('<script'),'Top 10 summaries must work without JavaScript');
 for(const issue of watch.items){
  assert(now.includes('id="issue-'+issue.slug+'"'),'Missing topic anchor '+issue.slug);
  assert(now.includes('Read the outline, explanations and original sources'));
  for(const src of issue.sources)assert(now.includes(src.url.replaceAll('&','&amp;')),'Missing original source '+issue.slug);
 }
 assert(!fs.readdirSync('public/v2/read').some(f=>f.startsWith('issue-')));
 const reconciliation=load('v2/reconciliation.v1.json');
 assert.equal(reconciliation.crosswalkStates['id-match-scope-review'],10);
 assert(reconciliation.unmappedHistoricalSourceRecords.length>0);
 assert(reconciliation.unresolvedEntityLabels.length>0);
});
