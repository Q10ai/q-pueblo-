import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const text=p=>fs.readFileSync('public/'+p,'utf8');
const json=p=>JSON.parse(text(p));

test('all public issues and entities can open a named source-linked record',()=>{
 const h=json('data/q-pueblo-issue-index-2026-11-09.json');
 const g=json('data/qp-three-hop-2026-11-13.json');
 assert.equal(h.issues.length,174);
 assert.equal(g.issues.length,211);
 assert.equal(g.entities.length,56);
 const rec=text('v2/record.js'),markup=text('v2/record.html');
 assert(rec.includes('historical.issues.find(x=>x.id===id)'));
 assert(rec.includes('connected.issues.find(x=>x.id===id)'));
 assert(rec.includes('connected.entities.find(x=>x.id===id)'));
 assert(rec.includes('r.availableSourceUrls'));
 assert(rec.includes('r.edges'));
 assert(rec.includes("source(r.source_url"));
 assert(markup.includes('href="/data/q-pueblo-issue-index-2026-11-09.json"'));
 assert(markup.includes('href="/data/qp-three-hop-2026-11-13.json"'));
 assert(!/localStorage|sessionStorage|sendBeacon|innerHTML\s*=/.test(rec));
});
test('public indexed list and crosswalk point to actual readable record views',()=>{
 const index=text('v2/public-index.js'),page=text('v2/reconciliation.html'),lib=json('v2/library-index.v1.json');
 assert(index.includes("a.href='/v2/record.html?id='+encodeURIComponent(d.id)"));
 assert(page.includes('/v2/record.html?id=historical%3AREG-001'));
 assert(page.includes('/v2/record.html?id=connected%3Areg-001'));
 assert(page.includes('See how related issues connect'));
 for(const prefix of ['historical:','connected:','entity:']){
  const sample=lib.documents.find(d=>d.id.startsWith(prefix));
  assert(sample,'Missing '+prefix+' documents');
  assert(sample.url.startsWith('/v2/record.html?id='),'Public search link does not resolve to record: '+prefix);
 }
 assert(!page.includes('<summary>Inspect every identity crosswalk row</summary>'));
});
test('guided visitor path offers all topics and optional groupings',()=>{
 const page=text('v2/index.html'),script=text('v2/search-explorer.js');
 assert(page.includes('Choose what you’d like to learn'));
 assert(script.includes('const directOrder=["ai","now"'));
 assert(script.includes('choices[0].replaceChildren('));
 assert(script.includes('Prefer a smaller list? Browse seven familiar groups'));
 assert(!page.includes('7 areas to explore'));
});
test('rumor mill offers bounded examples, a question search and direct subject-prefilled email',()=>{
 const home=text('v2/index.html'),page=text('v2/rumor-mill.html');
 assert(home.includes('id="rumor-mill"')&&home.includes('/v2/rumor-mill.html'));
 assert(page.includes('Rumor Mill'));
 assert(page.includes('name="q"'));
 assert(page.includes('action="/v2/kos/ask.html"'));
 assert(page.includes('mailto:Q10pueblo@gmail.com?subject='));
 assert(page.includes('not automatically published'));
 assert(!page.includes('Open your email app'));
});
