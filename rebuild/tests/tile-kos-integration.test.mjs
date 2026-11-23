import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildTileKOSProjection} from '../src/kos/tile-adapter.mjs';
const load=x=>JSON.parse(fs.readFileSync('public/v2/'+x,'utf8'));
const entries=load('entry-stories.v1.json').entries,subjects=load('subjects.v1.json').subjects,watch=load('now-2027.json');
const input=slug=>({slug,entries,subjects,watch});

test('one distinct clean KOS context exists for each of the 26 authored homepage tiles',()=>{
 const projections=entries.map(e=>buildTileKOSProjection(input(e.slug)));
 assert.equal(projections.length,26);
 assert.equal(new Set(projections.map(p=>p.subjectId)).size,26);
 for(const p of projections){
  assert.equal(p.researchState,'EDITORIAL_CONTEXT_ONLY_NO_ADMITTED_EVIDENCE');
  assert.equal(p.boundaries.publicPublished,false);
  assert.equal(p.boundaries.noLegacyFrontendDependency,true);
  assert.equal(p.boundaries.automaticRetrieval,false);
  assert(p.methods.length>=14);
  assert(fs.existsSync('public/v2/kos/'+p.slug+'.html'));
  assert(fs.readFileSync('public/v2/index.html','utf8').includes('href="/v2/kos/'+p.slug+'.html"'));
  assert(p.currentStories.every(i=>i.publicReadingUrl.startsWith('/v2/now.html#issue-')));
 }
 assert.equal(projections[0].issueCounts.featured,10);
 assert.equal(projections[0].issueCounts.secondary,0);
 assert(entries.some(e=>e.slug==='kos'));
 assert.equal(projections.find(p=>p.slug==='kos').subtopics.length,8);
});

test('real optional context requires exact tenant/subject and cannot manufacture evidence',()=>{
 const fixture=JSON.parse(fs.readFileSync('rebuild/fixtures/synthetic-water.json','utf8'));
 const fail=packet=>assert.throws(()=>buildTileKOSProjection({...input('water'),packet}));
 fail({...fixture,tenant:'q10'});
 fail({...fixture,tenant:'qpueblo',subjectId:'qp:subject:other'});
 const projected=buildTileKOSProjection({...input('water'),packet:{...fixture,tenant:'qpueblo'}});
 assert.equal(projected.researchState,'BOUNDED_PROVISIONAL_CONTEXT');
 assert(projected.evidence.admittedClaimIds.length>0);
 assert.equal(projected.boundaries.publicPublished,false);
 assert.equal(projected.internalReferenceOutput.releaseState,'HUMAN_REVIEW_REQUIRED');
});

test('clean KOS pages never route back to the legacy site, leak private scopes or claim live APIs',()=>{
 for(const entry of entries){
  const html=fs.readFileSync('public/v2/kos/'+entry.slug+'.html','utf8');
  assert(html.includes('id="methods"')&&html.includes('id="evidence"'));
  assert(!/\/(?:twin|issues|workbench|reports-static|living-research)\.html/.test(html));
  assert(!/\/(?:admin|private|api\/v1\/agent)\b/.test(html));
 }
});

test('one Now tile and the 25 full-surface subject cards follow mockup order',()=>{
 const html=fs.readFileSync('public/v2/index.html','utf8');
 const start=html.indexOf('<div class="subject-grid"');
 const end=html.indexOf('</div>',start);
 assert(start>=0&&end>start);
 const anchors=[...html.slice(start,end).matchAll(/<a\b[^>]*class="subject-tile story-entry"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
 assert.equal(anchors.length,25,'exactly 25 fully clickable subject tiles');
 assert(html.includes('class="current-issue-entry"')&&html.includes('href="/v2/kos/now.html"'),'Separate current-issues tile required');
 assert.equal(anchors[0][1],'/v2/kos/governance.html');
 assert.equal(anchors[1][1],'/v2/kos/ai.html');
 assert.equal(anchors[2][1],'/v2/kos/energy.html');
 assert.equal(anchors[3][1],'/v2/kos/money.html');
 assert.equal(anchors[24][1],'/v2/kos/kos.html');
 for(const [,url,body] of anchors){
  assert(body.includes('class="art art-'),'art must be inside the same full-tile anchor as the KOS route');
  assert(body.includes('class="tile-body"'),'tile heading and question must be part of the anchor');
  assert(url.startsWith('/v2/kos/')&&url.endsWith('.html'));
 }
 assert(html.indexOf('id="subject-search"')>end,'search and answers follow all 26 tiles as specified');
 assert(html.indexOf('id="ask-q-inline"')>end,'question form is after 26 tiles');
 assert(html.indexOf('How to use it:')<start,'short how-to guide precedes 26 entry tiles');
 assert(html.indexOf('id="guided-explorer"')>end,'optional guided drilldown follows, not interrupts, the visual tile grid');
 const css=fs.readFileSync('public/v2/site.css','utf8');
 assert(css.includes('/* 2026-11-22: Original-image full-surface KOS category tiles; the entire illustration is the link. */'));
 assert(css.includes('#explore .story-entry .art{')&&css.includes('position:absolute;inset:0;z-index:-2'));
 assert(css.includes('#explore .subject-grid{grid-template-columns:repeat(5'));
});
