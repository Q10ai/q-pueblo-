import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {illustratedPage,compressReading,editorialReadings} from '../../scripts/project-illustrated-stories.mjs';
import {applyLocalArt,localArt} from '../../scripts/project-local-story-art.mjs';
test('existing story headings, source text and links survive illustrated projection',()=>{
 const src=fs.readFileSync('public/v2/kos/history.html','utf8');
 const r=illustratedPage(src,'v2/kos/history.html');
 assert.equal(r.heroes,1);assert.equal(r.subcategories,6);
 for(const m of src.matchAll(/<h[13]\b[^>]*>[\s\S]*?<\/h[13]>/g))assert(r.html.includes(m[0]));
 for(const m of src.matchAll(/href="[^"]+"/g))assert(r.html.includes(m[0]));
 assert.equal(illustratedPage(r.html,'v2/kos/history.html').html,r.html);
});
test('Atlas choices have distinct previews without replacing controls or game assumptions',()=>{
 const src=fs.readFileSync('public/v2/maps.html','utf8');
 const r=illustratedPage(src,'v2/maps.html');
 const final=localArt.filter(x=>x.route==='v2/maps.html').reduce((html,x)=>applyLocalArt(html,x),r.html);
 const refs=[...final.matchAll(/<img class="(?:qp-mode-art|qp-story-picture)[^"]*" src="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(refs).size,refs.length);
 assert.equal((r.html.match(/class="qp-atlas-view"/g)||[]).length,14);assert.equal((r.html.match(/data-studio-preset="/g)||[]).length,7);
 assert.equal((r.html.match(/data-sandbox-choice=/g)||[]).length,5);
 const cells=[...final.matchAll(/data-atlas-art="(\d+)"/g)].map(m=>Number(m[1]));assert.equal(cells.length,25);assert.deepEqual([...cells].sort((a,b)=>a-b),Array.from({length:25},(_,n)=>n));
 assert.equal(fs.readFileSync('public/assets/story-tiles/qp-atlas-preview-sheet.webp').toString('ascii',8,12),'WEBP');
 assert.equal((final.match(/data-studio-preset="water"[^>]*><img[^>]*qp-local-art/g)||[]).length,1);
 for(const m of r.html.matchAll(/src="(\/assets\/subject-icons\/[^"]+)"/g))assert(fs.existsSync('public'+m[1]));
 assert(r.html.includes('id="sandbox-scenario"'));assert(r.html.includes('id="studio-map"'));
});

test('ordinary reading has one optional question panel at the end',()=>{
 const form='<form class="qp-followup-form"><input></form>';
 const src='<main><h1>Story</h1>'+form+'<details class="qp-question-help"><summary>Help</summary></details><p>Evidence</p>'+form+'</main>';
 const r=compressReading(src,'v2/research/example.html');
 assert.equal((r.match(/class="qp-followup-form"/g)||[]).length,1);
 assert(r.indexOf('Evidence')<r.indexOf('qp-reading-question'));
});

test('reading text remains intact without duplicated decorative thumbnails',()=>{
 const card='<div class="qp-knowledge-reading"><h4>Water resources</h4><p>Preserved evidence.</p></div>';
 const html=editorialReadings(card+card,'v2/kos/water.html');
 assert.equal((html.match(/class="qp-editorial-thumb"/g)||[]).length,0);
 assert.equal((html.match(/Preserved evidence\./g)||[]).length,2);
 assert.equal(html,card+card);
});

test('topic headings use at most one occurrence of each decorative image per page',()=>{const src=fs.readFileSync('public/v2/kos/history.html','utf8');const r=illustratedPage(src,'v2/kos/history.html');const refs=[...r.html.matchAll(/<img class="qp-story-picture" src="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(refs).size,refs.length);assert.equal(r.subcategories,6);});
