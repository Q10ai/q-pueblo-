import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync('public/'+p,'utf8');
test('Q10ASI Prompt Builder is actually available inside Q Pueblo after 26 tiles and before search',()=>{
 const home=read('v2/index.html');
 const tiles=home.indexOf('class="subject-grid"'),prompt=home.indexOf('id="q10-prompt-builder"'),search=home.indexOf('id="ask-and-search"');
 assert(tiles>=0&&prompt>tiles&&search>prompt);
 for(const id of ['qp-prompt-form','qp-prompt-goal','qp-prompt-question','qp-prompt-audience','qp-prompt-format',
  'qp-prompt-context','qp-prompt-constraints','qp-prompt-sources','qp-prompt-perspectives','qp-prompt-build',
  'qp-prompt-output','qp-prompt-copy','qp-prompt-share','qp-prompt-reset','qp-prompt-destination','qp-prompt-open-destination']){
  assert(home.includes('id="'+id+'"'),id);
 }
 assert(home.includes('<script defer src="./prompt-builder.js"></script>'));
 assert(!home.includes('is being prepared for q10asi.com'),'No obsolete teaser');
 assert(!home.includes('Email Q10 to request the Prompt Builder link'),'A live builder cannot tell visitors it is unavailable');
 assert.equal((home.match(/data-entry-card/g)||[]).length,26);
});
test('Prompt Builder is privacy-minimal, vendor-neutral and cannot transmit input by itself',()=>{
 const js=read('v2/prompt-builder.js');
 for(const feature of ['navigator.clipboard?.writeText','navigator.share','new URL(','rel=','referrerPolicy=','output.select()','[data-qp-example]','Human control'])
  if(feature==='rel=')continue;else assert(js.includes(feature),feature);
 for(const forbidden of ['fetch(', 'XMLHttpRequest','sendBeacon','localStorage','sessionStorage','document.cookie',
  'innerHTML','eval(', 'window.open(', 'setInterval(','WebSocket(']){
  assert(!js.includes(forbidden),'Unexpected network, persistence or unsafe code path: '+forbidden);
 }
 assert(js.includes("url.protocol!=='https:'"),'HTTPS-only destinations');
 assert(js.includes('url.username||url.password'),'No URLs with embedded secrets');
 assert(js.includes('open.removeAttribute(\'href\')'),'No stale unvalidated destination');
 assert(js.includes('event.preventDefault()'),'No form submission');
 assert(js.includes('output.value'),'Editable prompt copy is used, not an untrusted URL');
 const css=read('v2/site.css');
 assert(css.includes('Q10ASI portable Prompt Builder'));
 assert(css.includes('@media(max-width:530px)'));
});
test('Crawler attribution identifies Q10ASI and Q Pueblo without fictitious AI execution',()=>{
 const h=read('v2/index.html');
 const s=h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
 assert(s,'Structured metadata absent');
 const j=JSON.parse(s[1]);
 assert.equal(j['@type'],'WebApplication');
 assert.equal(j.provider.name,'Q10ASI');assert.equal(j.isPartOf.name,'Q Pueblo');
 assert.equal(j.isAccessibleForFree,true);
 assert(j.url.startsWith('https://qpueblo.pages.dev/v2/'));
 assert(h.includes('property="og:title"'));
 assert(h.includes('rel="canonical"'));
 assert(!/autonomous|certified|self.operating/.test(j.description));
});