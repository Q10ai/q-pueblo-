import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {cleanHistoricPage} from '../../scripts/clean-historical-reader.mjs';

test('previously public source receives independent text-only/noindex migration',()=>{
 const source=fs.readFileSync('public/report-county-budget-2027.html','utf8');
 const output=cleanHistoricPage('report-county-budget-2027.html',source);
 assert.equal(output.originalHash,createHash('sha256').update(source).digest('hex'));
 assert.equal(output.originalRoute,'/report-county-budget-2027.html');
 assert(output.bodyCharacters>500);
 assert(output.html.includes('noindex, follow'));
 assert(output.html.includes('Historical public-page preservation'));
 assert(output.html.includes('data-migration="source-hash-verified-text-only"'));
 assert(!output.html.includes('launch-system.js'));
 assert(!output.html.includes('issue-story.js'));
 assert(!output.html.includes('<form '));
 assert(!output.html.includes('<script'));
});

test('legacy active markup, private source URLs and embedded CSS do not execute',()=>{
 const original='<!doctype html><title>Old &amp; known</title><main><h1>Important old finding</h1>'+
  '<script>alert("private")</script><style>secret{display:block}</style>'+
  '<p>This old public reading is dated and should stay available to people.</p>'+
  '<p><a href="https://source.example.org/document">Original reference</a></p>'+
  '<a href="https://user:secret@example.org/private">unsafe</a>'+
  '<p><img src="x" onerror="alert(1)">old claim</p></main>';
 const r=cleanHistoricPage('old-report.html',original);
 assert(r.html.includes('Old &amp; known'));
 assert(!r.html.includes('<script'));
 assert(!r.html.includes('alert('));
 assert(!r.html.includes('onerror='));
 assert(!r.html.includes('user:secret'));
 assert(r.html.includes('https://source.example.org/document'));
 assert.equal(r.externalSourceLinkCount,1);
});

test('original URLs cannot overwrite active home, invent routes or escape archive',()=>{
 const input='<title>Example</title><main><p>Valid public test content with a sufficient length.</p></main>';
 for(const name of ['../secrets.html','index.html','404.html','<bad>.html']){
  assert.throws(()=>cleanHistoricPage(name,input),/Unapproved/);
 }
 assert.throws(()=>cleanHistoricPage('historic.html','<title>Empty</title>'),/no identifiable main/);
});

test('review migration is separate from claims approval',()=>{
 const source=fs.readFileSync('public/resource-library.html','utf8');
 const r=cleanHistoricPage('resource-library.html',source);
 assert(r.html.includes('not a current verified finding')||r.html.includes('Not a current verified finding'));
 assert(r.html.includes('Use current original records before making decisions'));
 assert(r.html.includes('Original content SHA-256: '+r.originalHash));
 assert(r.bodyCharacters>100);
});

test('priority and connected issue links become accessible exact-record mini reports',()=>{
 const source='<title>Priority</title><main><p>Historical reading with connected research.</p><ol><li><a href="#fiscal">Budget priorities</a></li></ol><section id="fiscal"><p>Budget scope</p><ul><li><a href="connections.html?issue=fisc-001">County structural budget pressure</a></li></ul></section></main>';
 const context={groups:[{id:'fiscal',reason:'Public obligations and service continuity'}],documents:[{id:'connected:fisc-001',url:'/v2/record.html?id=connected%3Afisc-001'}],graph:{issues:[{id:'fisc-001',title:'County structural budget pressure',state:'Historical claim',needed:'Quarterly fiscal variance publication',source_url:'https://example.org/budget'}]}};
 const r=cleanHistoricPage('priorities.html',source,{context});
 assert(r.html.includes('<details class="qp-kos-popout"><summary>Budget priorities</summary>'));
 assert(r.html.includes('Public obligations and service continuity'));
 assert(r.html.includes('id="fiscal"'));
 assert(r.html.includes('Quarterly fiscal variance publication'));
 assert(r.html.includes('/v2/record.html?id=connected%3Afisc-001'));
 assert(r.html.includes('https://example.org/budget'));
 assert(r.html.includes('<details class="archive-provenance">'));
 assert(!r.html.includes('href="connections.html'));
});
