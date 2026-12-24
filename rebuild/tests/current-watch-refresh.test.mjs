import { test } from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {edition,validateEvidence,projectYearEndEvidence} from '../../scripts/project-year-end-evidence.mjs';
const watch=JSON.parse(readFileSync(new URL('../../public/v2/now-2027.json',import.meta.url),'utf8'));
const issue=id=>watch.items.find(x=>x.slug===id);
test('Current budget, hearing and benefit states are not stale proposals',()=>{
 assert.equal(watch.items.length,10);assert.deepEqual(watch.featuredIssueIds,watch.items.map(i=>i.id));
 assert.equal(issue('county-budget-2027').state,'ADOPTED_BUDGET');assert.match(issue('county-budget-2027').lead,/124,323,083/);
 assert.equal(issue('sheriff-staffing-2027').state,'ADOPTED_BUDGET');
 assert.equal(issue('city-budget-2027').state,'ADOPTED_BUDGET');assert.match(issue('city-budget-2027').lead,/5–2/);
 assert.match(issue('medicaid-2027').lead,/through June 2027/);assert.match(issue('medicaid-2027').lead,/notices on time/);
 assert.match(issue('energy-rate-2027').lead,/\$26\.7 million/);assert.match(issue('energy-rate-2027').lead,/5–7 p\.m\./);
 assert.match(issue('regional-jobs-coordination-2027').lead,/3–0/);
 validateEvidence(edition);
 assert.equal(edition.records.find(r=>r.id==='city-budget').amounts.yes,5);
 assert.match(edition.records.find(r=>r.id==='falcon').detail,/five council votes/);
});
test('Resident front-page priorities and Spanish summary explicitly distinguish outcomes from appointments',()=>{
 const home=readFileSync(new URL('../../scripts/project-taco-home.mjs',import.meta.url),'utf8');
 assert.match(home,/id="this-week"/);assert.match(home,/front\+urgent/);assert.match(home,/public-trust\.html/);
 const es=readFileSync(new URL('../../public/v2/es.html',import.meta.url),'utf8');assert.match(es,/aprobación de 5 votos a 2/);assert.match(es,/enero a junio/);assert.match(es,/respond[a-z]* a todas las cartas/i);
});
