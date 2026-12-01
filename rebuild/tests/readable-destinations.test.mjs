import test from 'node:test';
import assert from 'node:assert/strict';
import {projectReadableDestinations,renderTextSource} from '../../scripts/project-readable-destinations.mjs';

test('public research reading links lead to HTML; raw originals are explicit downloads',()=>{
 const raw='# Data centers\n\n## Water and power\n\nOriginal research <not markup>.\n\n[1] https://example.org/source';
 const files=new Map([
 ['index.html','<a href="/v2/research/report.md">Read the full research paper</a><a href="/data/register.json">Evidence register</a><a href="/v2/research/report.txt">Download text</a><a href="https://example.org/report.md">External source</a>'],
 ['v2/research/report.md',raw],['v2/research/report.txt',raw],['data/register.json','{}'],
 ['v2/library-index.v1.json',JSON.stringify({documents:[{url:'/v2/research/report.md'}]})]
 ]);
 const receipt=projectReadableDestinations({paths:[...files.keys()],read:p=>files.get(p),write:(p,s)=>files.set(p,s)});
 const reader=receipt.readers[0].reader,home=files.get('index.html');
 assert.equal(receipt.readingLinks,1);
 assert.equal(receipt.downloads,2);
 assert.match(home,new RegExp('href="/'+reader.replaceAll('.','\\.')+'"'));
 assert.match(home,/<a href="\/data\/register.json" download>Download Evidence register/);
 assert.match(home,/<a href="\/v2\/research\/report.txt" download>/);
 assert.match(home,/<a href="https:\/\/example.org\/report.md">External source/);
 assert.equal(files.get('v2/research/report.md'),raw);
 assert.match(files.get(reader),/<h3>Water and power<\/h3>/);
 assert.match(files.get(reader),/&lt;not markup&gt;/);
 assert.match(files.get(reader),/href="\/v2\/research\/report.md" download/);
 assert.equal(JSON.parse(files.get('v2/library-index.v1.json')).documents[0].url,'/'+reader);
 assert.doesNotMatch(renderTextSource('<script>alert(1)</script>'),/<script>/);
});

test('research formatting renders tables, lists and safe source references',()=>{
 const html=renderTextSource('## Findings\n\n- **Original record**\n- [Source](https://example.org/source)\n\n1. First\n2. Second\n\n| Field | Amount |\n|---:|---:|\n| Water | 32 |\n\n<script>evil()</script>\n\n[Unsafe](javascript:alert(1))');
 assert.match(html,/<ul><li><strong>Original record<\/strong><\/li>/);
 assert.match(html,/<a href="https:\/\/example.org\/source" rel="noopener noreferrer">Source<\/a>/);
 assert.match(html,/<ol><li>First<\/li><li>Second<\/li><\/ol>/);
 assert.match(html,/<th scope="col">Field<\/th>/);
 assert.match(html,/<td>32<\/td>/);
 assert.doesNotMatch(html,/<script>|href="javascript:/);
});
