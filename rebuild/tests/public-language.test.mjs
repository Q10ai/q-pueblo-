import assert from 'node:assert/strict';
import {cleanPublicHtml,cleanPublicText,cleanArchiveText} from '../../scripts/project-public-language.mjs';
const sample='<h1>Aspen Acres: Beyond the Fire</h1><p>County direct costs: $321,833.63; 319 homes.</p><a href="/aspen-acres.html#packet-01">July operator architecture</a><script>const title="Aspen Acres: Beyond the Fire";</script>';
const result=cleanPublicHtml(sample);
assert(result.includes('Aspen Acres Fire — Recovery and Regional Impact'));
assert(result.includes('$321,833.63; 319 homes.'));
assert(result.includes('href="/aspen-acres.html#packet-01"'));
assert(result.includes('<script>const title="Aspen Acres: Beyond the Fire";</script>'));
assert.equal(cleanPublicHtml(result),result);
assert.equal(cleanPublicText('Proposed $100 million; not approved.'),'Proposed $100 million; not approved.');
assert.equal(cleanPublicText('Research candidate'),'Preliminary research');
assert(!cleanPublicHtml('<details class="reading-detail"><summary>How many public records are included?</summary><p>170 files</p></details><p>319 homes</p>').includes('170 files'));
console.log('Public language projection checks passed.');

// New display vocabulary must not modify the authored edition or make its catalog text diverge from its download.
const authored='EE / T2Y: long-term comparison. Earlier public edition; exact date in text.';
assert.equal(cleanArchiveText(authored),authored);
assert.match(cleanPublicText(authored),/Costs and long-term value/);
assert.match(cleanPublicHtml('<p>'+authored+'</p>'),/Costs and long-term value/);
