import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {projectLinks} from '../../scripts/project-public-links.mjs';
const require=createRequire(import.meta.url),{classify}=require('../../public/v2/public-link-policy.js');
test('QLINK allows public local destinations and approved research projects, not personal profiles',()=>{
 for(const u of ['/v2/kos/money.html','#main','https://github.com/OpenRefine/OpenRefine','https://github.com/google-research/flood-forecasting/blob/main/README.md','https://nasa-gibs.github.io/gibs-api-docs/gis-usage/','mailto:Q10pueblo@gmail.com?subject=Question'])assert.equal(classify(u).status,'allow',u);
 for(const u of ['https://github.com/','https://github.com/example','https://github.com/example/private-repo','https://github.com/OpenRefine/OpenRefine/settings','https://q10asi.com/tools/','mailto:personal@example.invalid?bcc=other@example.org','mailto:personal@gmail.com','https://dash.cloudflare.com/','https://localhost/','https://127.0.0.1/','https://example.org/?token=x','javascript:alert(1)','//example.org','https://user:pass@example.org/','https://unreviewed.github.io/'])assert.equal(classify(u).status,'block',u);
 assert.equal(classify('https://pueblocounty.gov/').status,'review');
 assert.equal(classify('mailto:CBITips@state.co.us').status,'review');
});
test('QLINK removes blocked anchors, preserves visible evidence and safe local navigation',()=>{
 const p=projectLinks('<a href="https://github.com/example">Historical label</a><a href="/v2/library.html">Read</a><a href="https://example.org/">Source</a>');
 assert.equal(p.totals.withheld,1);assert.match(p.html,/aria-disabled="true"[^>]*>Historical label/);assert(!p.html.includes('href="https://github.com/example"'));assert.match(p.html,/href="\/v2\/library.html"/);assert.match(p.html,/referrerpolicy="no-referrer"/);assert.equal(projectLinks(p.html).totals.withheld,0);
});

test('Big Q education crosslinks allow only the two verified literal public URLs',()=>{
 for(const p of ['learn/','trust/'])assert.equal(classify('https://q10asi.com/'+p).status,'allow');
 for(const u of ['https://q10asi.com/learn/?q=example','https://q10asi.com/learn/#x','https://q10asi.com:8443/learn/','https://preview.q10asi.com/learn/','https://q10asi.com/api/status'])assert.equal(classify(u).status,'block',u);
});
