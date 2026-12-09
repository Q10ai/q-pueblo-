import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {plainJailStory} from '../../scripts/project-plain-reading.mjs';
const d=JSON.parse(fs.readFileSync('public/v2/data/public-explanations.v1.json','utf8')).papers['paper:municipal-jail-2026-11-24'];
test('jail costs retain competing rates and the full billing assumption',()=>{
 for(const r of d.cost.rows)assert.equal(Math.round(r.rate*30*365*100)/100,r.annual);
 assert.equal(d.cost.rows.length,3);assert.match(d.cost.unknown,/reserved beds/);assert.match(d.summary.join(' '),/does not establish a signed agreement/);
});
test('plain jail lead precedes technical research without deleting original text',()=>{
 const original='<main><h1>Jail</h1><section class="qp-story-abstract"><p>original abstract</p></section><section id="leadership-evidence-20261204"><p>Original evidence <a href="#source">source</a></p></section><section id="source">source record</section></main>';
 const h=plainJailStory(original,d);assert(h.indexOf('qp-plain-jail-story')<h.indexOf('original abstract'));assert(h.includes('Original evidence <a href="#source">source</a>'));assert(h.includes('id="leadership-evidence-20261204"'));assert(h.includes('$913,996.50'));assert.match(h,/<details class="qp-technical-answer"><summary>Original research summary/);
});
test('Ask Q uses optional original passages and does not silently fabricate missing public explanations',()=>{
 const ui=fs.readFileSync('public/v2/kos-search-ui.js','utf8');assert(ui.includes('qp-plain-answer'));assert(ui.includes("el('details',undefined,'qp-technical-answer')"));assert(ui.includes('plain-language answer to this question has not been prepared yet'));assert(ui.includes('paper.abstract'));assert(ui.includes('paper.text'));
});
