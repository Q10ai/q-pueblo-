import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';

const read = p => fs.readFileSync(p, 'utf8');
const data = JSON.parse(read('public/data/qp-council-watch-2026-11-23.json'));
const page = read('public/v2/council-watch-2026-11-23.html');

test('council watch preserves source-to-decision distinction and valid math', () => {
  assert.equal(data.schema, 'qp.council-watch.record.v1');
  assert.equal(data.editorialState, 'HUMAN_REVIEW_PENDING');
  assert.equal(data.productionState, 'REPOSITORY_CANDIDATE_NOT_DEPLOYED');
  assert.equal(data.meeting.resultVerification, 'PENDING_OFFICIAL_VIDEO_OR_MINUTES');
  assert(data.cases.every(c => c.outcome === 'UNVERIFIED'));
  const r5 = data.cases.find(c => c.agendaItem === 'R5');
  assert(r5 && r5.unverifiedOutcomeLead.doNotPromoteToFact === true);
  assert.equal(30 * 365 * r5.reportedTerms.perOccupiedBedDayUSD, 844902);
  const r8 = data.cases.find(c => c.agendaItem === 'R8');
  assert.equal(r8.reportedChange.exactAdoptedTextVerified, false);
  assert.equal(new Set(data.cases.map(c => c.id)).size, data.cases.length);
  assert.equal(data.signals.personDataExcluded, true);
  assert(data.rules.humanPublicationApprovalRequired);
  assert(data.rules.rollbackRequired);
});

test('public Council Watch route and entry links are static, source linked and readable', () => {
  assert(page.includes('<main') && page.includes('id="main"'));
  assert(page.includes('lang="en"') && page.includes('viewport'));
  assert(page.includes('href="https://puebloco.portal.civicclerk.com/event/1691/overview"'));
  assert(page.includes('href="/data/qp-municipal-jail-2026-11-19.json"'));
  assert(page.includes('not yet verified') || page.includes('not confirmed'));
  assert(!page.includes('<script src="http'));
  assert(!page.includes('fbcdn.net'));
  assert(read('public/v2/now.html').includes('href="/v2/council-watch-2026-11-23.html"'));
  assert(read('public/v2/civic-signals.html').includes('href="/v2/council-watch-2026-11-23.html"'));
  assert(read('public/sitemap.xml').includes('https://qpueblo.pages.dev/v2/council-watch-2026-11-23.html'));
});

test('deterministic build manifest accounts for the new public route', () => {
  const manifest = JSON.parse(read('public/v2/publication-build.v1.json'));
  for(const file of ['v2/now.html','v2/civic-signals.html','v2/council-watch-2026-11-23.html']){
    const item=manifest.generatedFiles.find(x=>x.file===file);
    assert(item, file+' absent from deterministic build manifest');
    assert.equal(item.sha256, crypto.createHash('sha256').update(read('public/'+file)).digest('hex'));
  }
});
