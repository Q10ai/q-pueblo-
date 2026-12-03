import assert from 'node:assert/strict';
import {cleanPublicHtml,cleanPublicText,cleanArchiveText,tightenSubjectLead,reviewReadingProse} from '../../scripts/project-public-language.mjs';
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

const sentence='A public budget is a plan, not proof of a payment or a finished result.';
const subject='<main><h1>Money</h1><p>'+sentence+'</p><p class="kos-qualifier">Earlier records have limits.</p><section class="qp-topic-answer"><h2>The story so far</h2><p>'+sentence+'</p></section><details><summary>Evidence</summary><p>'+sentence+'</p></details></main>';
const tightened=tightenSubjectLead(subject,'v2/kos/money.html');
assert.equal(tightened.removed,1);assert.equal(tightenSubjectLead(tightened.html,'v2/kos/money.html').removed,0);
assert.equal(reviewReadingProse(tightened.html).exactRepeats.length,0);
assert.equal(tightenSubjectLead(subject,'v2/research/original.html').html,subject);
const linkLead=subject.replace('<p>'+sentence+'</p>','<p><a href="/record">'+sentence+'</a></p>');
assert.equal(tightenSubjectLead(linkLead,'v2/kos/money.html').removed,0);
const difference=subject.replace('<p>'+sentence+'</p>','<p>A public budget is a plan, not proof of a contract or a finished result.</p>');
assert.equal(tightenSubjectLead(difference,'v2/kos/money.html').removed,0);
assert.equal(reviewReadingProse('<main><p>'+sentence+'</p><p>'+sentence+'</p></main>').exactRepeats.length,1);
assert.equal(reviewReadingProse('<main><p>'+sentence+'</p><details><summary>Archive</summary><p>'+sentence+'</p></details></main>').exactRepeats.length,0);

assert.equal(cleanPublicText('Separate accounting entities, common regional effects. This dated synthesis compares separate accounting entities and common regional effects.'),'This dated research compares separate government finances and their shared regional effects.');
assert.equal(cleanArchiveText('practical RX pathways'),'practical RX pathways');
