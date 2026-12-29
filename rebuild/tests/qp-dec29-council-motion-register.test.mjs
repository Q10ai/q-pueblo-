import test from 'node:test';
import assert from 'node:assert/strict';
import {edition,validateEvidence,projectYearEndEvidence} from '../../scripts/project-year-end-evidence.mjs';
const source='https://puebloco.portal.civicclerk.com/event/1692/overview';
const record=edition.records.find(r=>r.id==='dec28-council');
const routes=new Map();
const original='<main id="main"><h1>Original research</h1><p>Historical text unchanged.</p><section id="dec29-agenda-recheck" class="qp-knowledge-reading"><h2>December 29 source check: Falcon override reported; official outcomes unverified</h2><p>S8 no displayed outcome. Historical account.</p></section></main>';
const read=f=>routes.get(f)??(f==='v2/library-index.v1.json'?JSON.stringify({documents:[],collections:[{id:'pages',count:0},{id:'living',count:0}] }):original);
test('reconciles 23 official displayed motions across 22 controls and preserves M6 amendments',()=>{
 validateEvidence(edition); const v=record.motionReview.motions;
 assert.equal(v.length,23); assert.equal(new Set(v.map(m=>m.item)).size,22);
 const m6=v.filter(m=>m.item==='M6'); assert.equal(m6.length,2); assert(m6.every(m=>m.motion==='Amend'&&m.yes===7));
 assert.equal(v.find(m=>m.item==='M3').result,'Failed');
 assert.deepEqual(v.find(m=>m.item==='S1').noNames,['Brett Boston']);
 assert.equal(v.find(m=>m.item==='Q2').motion,'Amend');
 assert.match(record.detail,/do not|not established/i);assert.equal(record.motionReview.minutesListed,false);
});
test('reject a miscount instead of treating inconsistent vote totals as passed',()=>{
 const copy=structuredClone(edition);copy.records.find(r=>r.id==='dec28-council').motionReview.motions[0].yes=6;
 assert.throws(()=>validateEvidence(copy));
});
test('latest reader update precedes original research and source index retains correct motion boundary',()=>{
 projectYearEndEvidence({read,write:(f,v)=>routes.set(f,v)});
 const council=routes.get('v2/research/council-dec28-2026.html');assert(council.includes('23 recorded motions'));assert(council.includes(source));assert(council.indexOf('council-motion-register')<council.indexOf('Historical text unchanged.'));
 assert.match(council,/S8 · Airport commercial aeronautical minimum standards.*5 yes, 2 no/);
 assert.match(council,/M3 · Confirm deputy mayor Andrew Hayes.*failed, 1 yes, 6 no/);
 assert.match(council,/S1 · Project Falcon MOU after mayoral veto.*6 yes, 1 no/);
 for(const f of ['project-falcon.html','v2/research/project-falcon-2026-12-08.html','v2/research/pueblo-airport-hangar-2026-11-26.html']){const v=routes.get(f);assert(v.includes('council-motion-register'));assert(v.includes('Historical text unchanged.'));}
 const idx=JSON.parse(routes.get('v2/library-index.v1.json'));let d=idx.documents.find(d=>d.id==='route:year-end-2026:dec28-council');assert(d.text.includes('S8–S9 passed 5–2'));assert(d.status.includes('final signed actions and minutes unverified'));
 assert.equal(routes.get('v2/research/council-dec28-2026.txt'),undefined);assert.equal(routes.get('v2/pdfs/council-dec28-2026.pdf'),undefined);
});

test('historic checkpoint is explicitly superseded without rewriting prior evidence; related Q Pueblo links are labeled',()=>{
 const council=routes.get('v2/research/council-dec28-2026.html');
 assert.match(council,/id="dec29-agenda-recheck"[^>]*><h2>December 29 source check: Falcon override reported; official outcomes unverified<\/h2><p><strong>Historical checkpoint — superseded by the latest official motion record above\.<\/strong>/);
 assert(council.includes('<p>S8 no displayed outcome. Historical account.</p>'));
 assert(council.includes('href="#council-motion-register">Go to the current motion register and recording.'));
 assert(council.includes('href="https://qpueblo.pages.dev/v2/research/council-dec28-2026.html#council-motion-register">Related Q Pueblo research'));
 assert(!council.includes('href="https://qpueblo.pages.dev/v2/research/council-dec28-2026.html">Related official record'));
 assert(routes.get('v2/now.html').includes('Related official record'));
});
