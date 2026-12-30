import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanHistoricPage} from '../../scripts/clean-historical-reader.mjs';
import {projectJanuaryPlanning} from '../../scripts/project-guided-pathways.mjs';
import {edition,validateEvidence} from '../../scripts/project-year-end-evidence.mjs';
test('archive citations retain IDs and do not swallow adjoining sources',()=>{
 const raw='<!doctype html><title>Fixture</title><main><p>A claim with <a href="#source-S1">source</a> and <a href="#source-S2">second source</a>.</p><section id="sources"><h2>Sources</h2><ol><li id="source-S1"><a href="https://example.org/a">Source one</a> — date context</li><li id="source-S2"><a href="https://example.org/b">Source two</a></li><li><a href="/now.html">More</a></li></ol></section></main>';
 const out=cleanHistoricPage('test.html',raw).html;
 for(const id of ['source-S1','source-S2'])assert(out.includes('id="'+id+'"')&&out.includes('href="#'+id+'"'));
 assert(out.includes('href="https://example.org/a"')&&out.includes('href="https://example.org/b"'));
 assert(!out.includes('<summary>Source one')&&!out.includes('<summary>Source two'));
});
test('dated correction preserves the earlier rail date and distinct city tax',()=>{
 validateEvidence(edition);
 const r=edition.records.find(r=>r.id==='sales-tax');
 assert(r.summary.includes('3.867%')&&r.summary.includes('0.333%')&&r.summary.includes('July 1, not January 1'));
 assert(r.priorEdition.title.includes('January 1')&&r.priorEdition.reviewed==='2026-12-16');
 assert(edition.records.some(r=>r.id==='marketplace-january')&&edition.records.some(r=>r.id==='puc-january-comment'));
});
test('January guide is one existing LEAP route and does not change original research body',()=>{
 const pages=new Map([['v2/leap.html','<main><h1>LEAP</h1><p class="story-intro">Original intro</p><section>Original model</section></main>'],
 ['v2/kos/kos.html','<main><h1>Topic</h1><aside class="qp-subject-guide" aria-label="How to use this subject" data-qp-guide="kos"><h2>Start here</h2><p>Existing guide</p></aside><p>Research updated 2026-11-21</p><p>Source edition: November 21, 2026. This subject guide is based on the published Pueblo subject register and linked public research.</p><section>Original story.</section></main>']]);
 projectJanuaryPlanning({read:p=>pages.get(p),write:(p,h)=>pages.set(p,h),paths:[...pages.keys()],edition});
 const leap=pages.get('v2/leap.html'),kos=pages.get('v2/kos/kos.html');
 assert(leap.includes('id="january-2027"')&&leap.includes('Original model')&&leap.includes('July 1, not January 1'));
 assert(leap.includes('City offices and regular Pueblo Transit buses close January 1') && leap.includes('County offices close at noon December 31') && leap.includes('Lake Pueblo winter access'));
 assert(leap.includes('2027-PZ-Calendar') && leap.includes('RISE Pueblo: application authorization') && leap.includes('March 10 meeting'));
 assert(kos.includes('Subject foundation: 2026-11-21')&&kos.includes('Existing guide')&&kos.includes('Original story.')&&kos.includes('/v2/leap.html#january-2027'));
 assert(kos.includes('Current findings for this subject')&&kos.includes('Finding and source'));
});

test('topic options do not duplicate existing direct help route',()=>{
 const pages=new Map([['v2/leap.html','<main><h1>LEAP</h1><p class="story-intro">Original intro</p></main>'],['v2/kos/healthcare.html','<main><h1>Health</h1><aside class="qp-subject-guide" aria-label="How to use this subject" data-qp-guide="healthcare"><h2>Start here</h2><p><a href="/v2/community-resources.html#medical">Care and insurance help</a></p></aside></main>']]);
 projectJanuaryPlanning({read:p=>pages.get(p),write:(p,h)=>pages.set(p,h),paths:[...pages.keys()],edition});
 const html=pages.get('v2/kos/healthcare.html');
 assert.equal([...html.matchAll(/href="\/v2\/community-resources.html#medical"/g)].length,1);
 assert(html.includes('Options:')&&html.includes('Qified report'));
});
