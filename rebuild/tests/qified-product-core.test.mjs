import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {build}=require('../../public/v2/qified-product-core.js');
test('no matching reading cannot become a verified report',()=>{const r=build({kind:'brief',question:'unknown'});assert.equal(r.state,'EVIDENCE_GAP');assert.match(r.text,/No factual report/);});
test('portable prompt is useful without pretending to execute a model',()=>{const r=build({kind:'prompt',question:'Pueblo budget'});assert.equal(r.state,'PORTABLE_PROMPT');assert.match(r.text,/Legacy Learning/);assert.match(r.text,/do not invent/i);});
test('featured answer preserves exact record identity and source links',()=>{const doc={id:'one',title:'Budget',url:'/v2/now.html#issue-budget',edition:'2026-11-21'};const featured={id:'one',publicAnswer:{answer:'Budget proposal',impact:'Service costs',facts:['Proposed, not adopted'],unknown:'Final vote'},sources:[{title:'Budget source',url:'https://example.org/budget'}]};const r=build({kind:'brief',question:'Budget',doc,featured});assert.match(r.text,/Proposed, not adopted/);assert.match(r.text,/Final vote/);assert.match(r.text,/https:\/\/example.org\/budget/);assert.match(r.text,/No new source verification/);assert.doesNotMatch(build({kind:'mini',question:'Budget',doc,featured:{...featured,id:'other'}}).text,/Proposed, not adopted/);});
