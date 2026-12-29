import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createHash} from 'node:crypto';
const root=new URL('../../',import.meta.url);const read=n=>fs.readFileSync(new URL(n,root),'utf8');
const route='v2/research/council-dec28-2026.html', p=JSON.parse(read('public/v2/research-papers.v1.json')).papers.find(x=>x.id==='paper:council-dec28-2026');
const h=read('public/'+route),t=read('public/v2/research/council-dec28-2026.txt');
const year=JSON.parse(read('rebuild/data/year-end-2026.v1.json'));
test('same original research identity, exact text and 36 distinct proposed decisions',()=>{assert.equal(p.text,t);assert.equal(p.edition,'2026-12-27');assert.equal(new Set([...h.matchAll(/id="item-([mnqrs]\d+)"/g)].map(m=>m[1])).size,36);assert.equal([...t.matchAll(/^- [MNQRS]\d+ —/gm)].length,36);assert.match(h,/official packet \(file 7497/);assert.match(t,/selected pages inspected/);assert.match(t,/No verified December 28 vote/);});
test('Falcon components and nonbinding limits; scenario not appropriated cost',()=>{assert.equal(3000000+15234400+10000000,28234400);assert.equal(800*293,234400);assert.equal(293*80000,23440000);assert.equal(28234400+40000000-3000000,65234400);for(const s of [h,t]){assert.match(s,/\$15,234,400/);assert.match(s,/\$28,234,400/);assert.match(s,/nonbinding until separate definitive agreements/);assert.match(s,/developer contribution is capped at \$3 million toward the lift station/);assert.match(s,/no \$40 million infrastructure cap is specified/);assert.match(s,/value is still to be determined/);assert.match(s,/not the MOU’s verified total cost/);}});
test('RISE and Obvio, Q1 and N6 are correctly bounded',()=>{assert.equal(4671007.30+700000,5371007.30);for(const s of [h,t]){assert.match(s,/\$4,406,000/);assert.match(s,/no City debt/);assert.match(s,/Ordinance 11282 adopted September 28/);assert.match(s,/not the original citywide contract/);assert.match(s,/\$5,371,007.30/);assert.match(s,/January 11, if passed/);}});
test('official packet source and dates appear in current linked surfaces',()=>{assert.equal(year.edition,[...year.records.map(r=>r.reviewed)].sort().at(-1));assert(year.edition>='2026-12-27');for(const id of ['falcon','dec28-council']){const r=year.records.find(x=>x.id===id);assert.equal(r.reviewed,'2026-12-29');assert.equal(r.priorEdition.reviewed,'2026-12-28');assert.match(r.status,/unverified/);}assert.match(year.records.find(x=>x.id==='dec28-council').priorReportedEdition.source,/pueblo_b91fb6935791c93c0589494cbe4d8f07.pdf/);assert.match(year.records.find(x=>x.id==='dec28-council').source,/event\/1692\/overview/);assert.equal(p.sources.filter(r=>r.url.includes('fileId%3D7497')).length,1);assert.match(p.text,/13959212c5497a6a7539931c426450a453d52de1c9df9fa6bffc45011b833061/);assert.match(h,/dec28-council-packet-7498/);assert.match(t,/a6480ec50dca2b48eae2e6e1813a8b11d4108f769151d92f0d497c29e4e59dda/);assert.match(read('scripts/project-taco-home.mjs'),/Falcon S1 approval recorded 6–1 · signed action unverified/);assert.match(read('scripts/prepare-clean-v2-publication.mjs'),/dec27-agenda-primary-source/);});
test('reported Falcon override is not a signed action or spending authorization', async()=>{
 const {applySourceReview}=await import('../../scripts/project-source-review.mjs');
 for(const id of ['paper:council-dec28-2026','paper:living-year-end-leap']){
  const v=applySourceReview({id,text:'Original historical content',abstract:'Original',sources:[]});
  assert(v.text.startsWith('Original historical content'));
  assert.match(v.abstract,/6–1/);
  assert.match(v.abstract,/Signed City action and final minutes remain unverified/);
  assert.match(v.text,/not a definitive contract, appropriation, expenditure or delivered jobs/);
  assert.equal(v.sources.filter(s=>s.url.includes('pueblo-city-council-overrides')||s.url.includes('mayor-veto-of-project-falcon-overridden')).length,2);
 }
 for(const id of ['falcon','dec28-council']){
  const r=year.records.find(x=>x.id===id);assert.match(r.priorReportedEdition.status,/reported/);assert.match(r.status,/unverified/);assert.match(r.source,/event\/1692\/overview/);assert.match(r.summary,/6–1/);
  assert.equal(r.secondaryReporting.length,2);assert(r.priorSameDayEdition);assert(r.priorEdition);
 }
});
