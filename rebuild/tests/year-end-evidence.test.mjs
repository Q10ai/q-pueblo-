import {test} from 'node:test';
import assert from 'node:assert/strict';
import {edition,validateEvidence,projectYearEndEvidence} from '../../scripts/project-year-end-evidence.mjs';
test('year-end provenance rejects duplicates, future dates, unsafe links and financial drift',()=>{
 validateEvidence(edition);
 for(const change of [r=>r.records.push(r.records[0]),r=>r.records[0].reviewed='2027-01-01',r=>r.records[0].reviewed='2026-02-30',r=>r.records[0].source='javascript:alert(1)',r=>r.records[0].amounts.projectedSurplus++,r=>r.records.find(x=>x.id==='pura').summary='PURA recorded $824,226 in cash.']){
  const copy=structuredClone(edition);change(copy);assert.throws(()=>validateEvidence(copy));
 }
});
test('one evidence set generates corresponding pages and searchable entries',()=>{
 const files=new Map(['county-audit-cost-and-delay.html','v2/now.html','now.html','v2/kos/governance.html','v2/research/pueblo-west-finance-october-2026.html','follow-money.html','pueblo-boulevard-pura-repayment.html','v2/research/county-budget-recovery-2026.html','v2/kos/money.html','v2/research/county-money-ledger-2026-12-05.html','v2/research/cccap-pueblo-2026-11-30.html','v2/research/regional-service-continuity-2026-12-01.html','v2/research/pediatric-medicaid-continuity-2026-12-01.html','v2/records-access.html','v2/research/council-dec28-2026.html','project-falcon.html','v2/research/project-falcon-2026-12-08.html','v2/research/pueblo-airport-hangar-2026-11-26.html'].map(p=>[p,'<h1>Existing</h1><p>Historical original</p>']));
 const index='v2/library-index.v1.json';files.set(index,JSON.stringify({documents:[],collections:[{id:'pages'},{id:'living'}]}));
 projectYearEndEvidence({read:p=>files.get(p),write:(p,v)=>files.set(p,v)});
 for(const [p,html] of files)if(p!==index)assert.match(html,/Historical original/);
 const l=JSON.parse(files.get(index));assert.equal(l.collections[0].count,edition.records.length);
 for(const d of l.documents){const [p,anchor]=d.url.slice(1).split('#');assert(files.get(p).includes('id="'+anchor+'"'));}
 for(const [p,id] of [['v2/research/cccap-pueblo-2026-11-30.html','cccap-waitlist-november'],['v2/research/regional-service-continuity-2026-12-01.html','state-benefits-cohorts'],['v2/research/pediatric-medicaid-continuity-2026-12-01.html','medicaid-appeals-staffing'],['v2/records-access.html','clerk-2027-fees'],['v2/records-access.html','clerk-2027-hours']]) {
 assert(files.get(p).includes('id="ye-'+id+'"')); assert.match(files.get(p),/original dated paper/);
 }
 for(const p of ['county-audit-cost-and-delay.html','v2/now.html','follow-money.html','v2/kos/money.html','v2/research/county-budget-recovery-2026.html','v2/research/county-money-ledger-2026-12-05.html']){assert(files.get(p).includes('id="ye-county-finance-sow"'));assert.match(files.get(p),/\$170,950/);}
 for(const p of ['v2/now.html','follow-money.html','v2/kos/money.html','v2/research/county-budget-recovery-2026.html','v2/kos/governance.html']){
 assert(files.get(p).includes('id="ye-county-2027-pool-agreements"'));assert.match(files.get(p),/\$2,206,343/);assert.match(files.get(p),/\$1,294,224/);
 }
 const historical='county-fy23-single-audit';
 for(const p of ['follow-money.html','v2/kos/money.html','v2/research/county-money-ledger-2026-12-05.html','v2/research/county-budget-recovery-2026.html','v2/research/cccap-pueblo-2026-11-30.html','v2/research/regional-service-continuity-2026-12-01.html']){
  assert(files.get(p).includes('id="ye-'+historical+'"'));assert.match(files.get(p),/none reported questioned costs/i);assert.match(files.get(p),/not loss of those funds/);assert.match(files.get(p),/2024-12-GSAFAC-0000385718/);assert.match(files.get(p),/five findings and five corrective-action plans/);assert.match(files.get(p),/which findings repeat or were independently resolved remains unknown/);
 }
 assert(!files.get('v2/now.html').includes('id="ye-'+historical+'"'));
 assert(l.documents.some(d=>d.url==='/follow-money.html#ye-'+historical));
 for(const p of ['v2/now.html','now.html','v2/kos/governance.html','v2/research/pueblo-west-finance-october-2026.html']){
  assert(files.get(p).includes('id="ye-pw-2026-canvass-6b-6c"'));assert.match(files.get(p),/6,629 yes and 10,268 no/);assert.match(files.get(p),/5,900 yes and 10,632 no/);assert.match(files.get(p),/not the 2022 road-maintenance 6C/);
 }
 assert.match(files.get('now.html'),/superseded by the County/);assert.match(files.get('v2/research/pueblo-west-finance-october-2026.html'),/719-583-6060/);
 assert.throws(()=>projectYearEndEvidence({read:p=>files.get(p),write:(p,v)=>files.set(p,v)}));
});

test('date and scope of childcare, benefits, Medicaid and Clerk changes remain distinct',()=>{
 const r=id=>edition.records.find(x=>x.id===id);
 assert.equal(r('cccap-waitlist-november').amounts.children,309);
 assert.equal(r('cccap-waitlist-november').amounts.families,206);
 assert.equal(r('state-benefits-cohorts').amounts.votesFor+r('state-benefits-cohorts').amounts.votesAgainst,17);
 assert.match(r('state-benefits-cohorts').detail,/not actual reductions/);
 assert.equal(r('medicaid-appeals-staffing').amounts.votesFor,5);
 assert.match(r('medicaid-appeals-staffing').detail,/does not establish/);
 assert.match(r('clerk-2027-fees').status,/January 1, 2027/);
 assert.match(r('clerk-2027-hours').summary,/January 20/);
});

test('December 29 later official votes preserve agenda snapshot and unresolved spending',()=>{
 const a=edition.records.find(x=>x.id==='dec28-council'),b=edition.records.find(x=>x.id==='falcon');
 assert.equal(edition.edition,'2026-12-29');assert.equal(a.reviewed,'2026-12-29');assert.equal(a.priorEdition.reviewed,'2026-12-28');assert(a.priorEdition.source.endsWith('/7498'));assert(a.priorReportedEdition.source.includes('pueblo_b91fb6935791c93c0589494cbe4d8f07.pdf'));assert.match(a.source,/event\/1692\/overview/);assert.match(a.priorReportedEdition.status,/final votes unverified/);assert.match(a.summary,/RISE Section 108 application up to \$4,406,000 passed 7–0/);assert.match(a.summary,/deputy mayor appointment M3 failed 1–6/);assert.match(a.detail,/not a HUD award/);assert.match(a.detail,/do not infer separate final Obvio permits/);assert.match(a.priorMotionEdition.detail,/S8 shows no result/);assert.match(a.detail,/S8–S9 passed 5–2/);
 assert.equal(b.priorEdition.reviewed,'2026-12-28');assert.match(b.priorReportedEdition.status,/disposition unverified/);assert.match(b.status,/passed 6–1; signed re-adoption and agreement unverified/);assert.match(b.summary,/does not appropriate funds/);assert.match(b.detail,/not independently reconciled or additive/);assert.match(b.detail,/post-veto signature fields are blank/);
});


test('planning calendar and RISE application preserve decision and funding boundaries',()=>{
 const a=edition.records.find(r=>r.id==='january-planning-commission'),b=edition.records.find(r=>r.id==='rise-application-boundary');
 assert.match(a.summary,/January 13, 2027 at 3:30 p.m./); assert.match(a.summary,/January 11 application deadline is listed for the March 10 meeting/);assert.match(a.summary,/not confirmation/);assert.match(a.detail,/not verified holiday availability/);
 assert.match(b.summary,/M13 motion passed 7–0/);assert.match(b.summary,/up to \$4,406,000/);assert.match(b.detail,/do not establish a signed HUD agreement/);assert.match(b.detail,/does not automatically establish acquisition or demolition/);
});


test('winter access distinguishes holiday closures from CPW seasonal information',()=>{
 const r=edition.records.find(x=>x.id==='lake-pueblo-winter-access');
 assert.match(r.summary,/North Boat Ramp closed for the season/); assert.match(r.summary,/October 15, 2026 through April 1, 2027/); assert.match(r.detail,/not a live weather/);
 assert.match(edition.records.find(x=>x.id==='city-new-year-transit-hours').detail,/holiday availability is not established/);
});


test('County consulting approval and estimated fee stay distinct from payment',()=>{
 const sow=edition.records.find(x=>x.id==='county-finance-sow');
 assert.equal(sow.amounts.firstWeekly*sow.amounts.firstWeeks+sow.amounts.secondWeekly*sow.amounts.secondWeeks,170950);
 assert.equal(sow.amounts.yes,3);assert.match(sow.source,/event\/9197\/overview/);assert.match(sow.detail,/not PACOG/);assert.match(sow.status,/signed agreement and actual payments unverified/);assert.match(sow.detail,/separately approved additional work/);assert.match(sow.detail,/acceptance lines are blank/);
 const copy=structuredClone(edition);copy.records.find(x=>x.id==='county-finance-sow').amounts.estimatedFee++;assert.throws(()=>validateEvidence(copy));
});

 test('pool invoices, consent vote and actual payment boundaries stay separate',()=>{const a=edition.records.find(x=>x.id==='county-2027-pool-agreements');assert.match(a.source,/event\/10743\/overview/);assert.match(a.detail,/differ by \$1/);assert.match(a.detail,/not actual payments/);assert.match(a.detail,/no public policy decision/);const c=structuredClone(edition);c.records.find(x=>x.id===a.id).amounts.cappDue++;assert.throws(()=>validateEvidence(c));});
