import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildTileKOSProjection} from '../src/kos/tile-adapter.mjs';
const load=x=>JSON.parse(fs.readFileSync('public/v2/'+x,'utf8'));
const entries=load('entry-stories.v1.json').entries,subjects=load('subjects.v1.json').subjects,watch=load('now-2027.json');
const input=slug=>({slug,entries,subjects,watch});

test('one distinct clean KOS context exists for each of the 25 authored homepage tiles',()=>{
 const projections=entries.map(e=>buildTileKOSProjection(input(e.slug)));
 assert.equal(projections.length,25);
 assert.equal(new Set(projections.map(p=>p.subjectId)).size,25);
 for(const p of projections){
  assert.equal(p.researchState,'EDITORIAL_CONTEXT_ONLY_NO_ADMITTED_EVIDENCE');
  assert.equal(p.boundaries.publicPublished,false);
  assert.equal(p.boundaries.noLegacyFrontendDependency,true);
  assert.equal(p.boundaries.automaticRetrieval,false);
  assert(p.methods.length>=14);
  assert(fs.existsSync('public/v2/kos/'+p.slug+'.html'));
  assert(fs.readFileSync('public/v2/index.html','utf8').includes('href="/v2/kos/'+p.slug+'.html"'));
  assert(p.currentStories.every(i=>i.publicReadingUrl.startsWith('/v2/read/issue-')));
 }
 assert.equal(projections[0].issueCounts.featured,10);
 assert.equal(projections[0].issueCounts.secondary,1);
 assert(!entries.some(e=>e.slug==='kos'));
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
