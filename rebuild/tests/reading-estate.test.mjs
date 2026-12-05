import test from 'node:test';
import assert from 'node:assert/strict';
import {leadWithAnswer} from '../../scripts/audit-reading-estate.mjs';
test('subject story and findings precede the optional ask link without deleting evidence',()=>{
 const html='<main><h1>Water</h1><p class="kos-ask-entry"><a href="/ask">Ask Q</a> · See the answer and supporting sources</p><p>Original story.</p><section class="qp-topic-answer"><h2>Findings</h2><p>Reported data.</p></section><p>Sources.</p></main>';
 const next=leadWithAnswer(html,'v2/kos/water.html');
 assert(next.indexOf('Original story.')<next.indexOf('Reported data.'));
 assert(next.indexOf('Reported data.')<next.indexOf('class="kos-ask-entry"'));
 assert(next.includes('Sources.'));
 assert.equal((next.match(/href="\/ask"/g)||[]).length,1);
 assert.equal(leadWithAnswer(next,'v2/kos/water.html'),next);
});
