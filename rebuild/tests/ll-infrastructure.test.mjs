import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = (p)=>fs.readFileSync(p,'utf8');
const data=JSON.parse(read('public/v2/ll-infrastructure-financing.v1.json'));
const html=read('public/v2/ll-infrastructure-financing.html');
test('LL case identity, money states and source boundaries',()=>{
 assert.equal(data.schema,'qp.ll.infrastructure-comparison.v1');
 assert.equal(data.examples.length,5);
 assert.equal(data.primaryCase.reportedFundingAuthorizationUSD,1756383.4);
 assert.equal(data.primaryCase.reportedConstructionContractUSD,1658277);
 assert.equal(data.primaryCase.reportedDeveloperContributionUSD,250000);
 assert.ok(data.examples.every(x=>x.source.startsWith('https://')&&x.boundary&&x.lesson));
 assert.ok(data.communitySignals.every(x=>x.status.includes('NOT_REPRESENTATIVE')));
 assert.ok(data.privacy.includes('No social commenter names'));
 assert.match(data.status,/SOURCE_BOUND/);
});
test('LL public page linked, accessible and internally grounded',()=>{
 assert.ok(html.includes('<main')&&html.includes('<h1>')&&html.includes('aria-label='));
 assert.ok(html.includes('rel="canonical"'));
 assert.ok(html.includes('Nov')||html.includes('November'));
 for(const c of data.examples)assert.ok(html.includes(c.source.replaceAll('&','&amp;')),'Missing source '+c.id);
 for(const route of ['public/v2/index.html','public/v2/now.html']) {
  assert.ok(read(route).includes('/v2/ll-infrastructure-financing.html'),route+' missing LL link');
 }
 assert.ok(fs.existsSync('public/pueblo-boulevard-pura-repayment.html'),'Prior research must remain available');
 assert.ok(fs.existsSync('docs/research/LL-INFRASTRUCTURE-FINANCING-2026-11-23.md'));
});
