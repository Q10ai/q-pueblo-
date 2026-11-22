import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {sourceUrl,buildRegistry,normalizedContent,classify,evaluate} from '../../scripts/kos-incremental-source-watch.mjs';

const watch=JSON.parse(fs.readFileSync('public/v2/now-2027.json','utf8'));
const checkedAt='2026-11-22T19:00:00.000Z';
test('KOS discovers existing topical source leads without changing the featured ten',()=>{
 assert.equal(watch.items.length,10);
 assert.equal(watch.secondaryItems.length,1);
 const rows=buildRegistry(watch);
 assert(rows.length>=10&&rows.length<=30);
 assert.equal(new Set(rows.map(x=>x.id)).size,rows.length);
 assert.equal(new Set(rows.map(x=>x.url)).size,rows.length);
 const connected=new Set(rows.flatMap(x=>x.issueIds));
 for(const item of [...watch.items,...watch.secondaryItems])assert(connected.has(item.id),'Official source missing for '+item.id);
 assert(rows.some(x=>x.issueIds.includes(watch.items[0].id)&&x.subjectIds.includes('governance')));
 assert(rows.every(x=>sourceUrl(x.url)===x.url));
});
test('KOS source allowlist blocks unsafe URLs and secret-bearing queries',()=>{
 for(const x of ['http://www.pueblo.us/92/Finance','https://localhost/admin','https://10.0.0.1/secret',
  'https://pueblo.us.evil.test/x','https://www.pueblo.us/x?token=abcdef','https://example.org/pueblo',
  'https://user:secret@www.pueblo.us/','https://www.pueblo.us/x#secret'])
  assert.equal(sourceUrl(x),null,x);
 assert(sourceUrl('https://www.pueblo.us/92/Finance'));
});
test('Script and style changes alone do not create content changes',()=>{
 const a='<main><h1>Budget report</h1><p>Revised staffing is under consideration.</p></main>';
 const b='<script>today=Date.now();</script>'+a+'<style>.x{color:red}</style>';
 assert.equal(normalizedContent(a),normalizedContent(b));
});
test('Initial baseline is not falsely reported as new factual evidence',()=>{
 const e={id:'src-x',title:'Official budget',url:'https://www.pueblo.us/92/Finance',issueIds:[watch.items[3].id],subjectIds:['money']};
 const seen={ok:true,digest:'a'.repeat(64),lastModified:null};
 const first=evaluate([e],null,{[e.id]:seen},checkedAt);
 assert.equal(first.artifact.tally.initial,1);
 assert.equal(first.artifact.reviewCandidateCount,0);
 assert.equal(first.artifact.factsVerified,0);
 assert.equal(first.artifact.autoPublication,false);
 const stable=evaluate([e],first.state,{[e.id]:seen},checkedAt);
 assert.equal(stable.artifact.tally.unchanged,1);
 assert.equal(stable.artifact.reviewCandidateCount,0);
 const changed=evaluate([e],stable.state,{[e.id]:{ok:true,digest:'b'.repeat(64)}},checkedAt);
 assert.equal(changed.artifact.tally.changed,1);
 assert.equal(changed.artifact.reviewCandidateCount,1);
 assert.deepEqual(changed.artifact.reviewCandidates[0].issueIds,[watch.items[3].id]);
 assert.equal(changed.artifact.reviewCandidates[0].disposition,'REVIEW_SOURCE_DIFF_AND_EVIDENCE_BEFORE_ANY_REPORT_UPDATE');
});
test('Failure does not overwrite last verified baseline or fabricate changed facts',()=>{
 const original={digest:'a'.repeat(64),lastSuccessfulAt:'2026-11-21T08:00:00Z'};
 const unavailable=classify(original,{ok:false,error:'SOURCE_HTTP_403'},checkedAt);
 assert.equal(unavailable.state,'SOURCE_UNAVAILABLE');
 assert.deepEqual(unavailable.lastGood,original);
 assert.equal(unavailable.error,'SOURCE_HTTP_403');
 const entry={id:'src-a',title:'Official record',url:'https://www.pueblo.us/list.aspx',issueIds:[],subjectIds:['governance']};
 const output=evaluate([entry],{schema:'qp.kos.source-baseline.v1',sources:{[entry.id]:original}},{[entry.id]:{ok:false,error:'SOURCE_HTTP_503'}},checkedAt);
 assert.equal(output.artifact.tally.unavailable,1);
 assert.equal(output.artifact.reviewCandidateCount,0);
 assert.equal(output.state.sources[entry.id].digest,original.digest);
});
