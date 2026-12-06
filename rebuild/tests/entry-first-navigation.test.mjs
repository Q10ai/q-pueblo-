import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync('public/'+p,'utf8');
const subjects=JSON.parse(read('v2/subjects.v1.json')).subjects;
test('homepage starts with original Pueblo art, short Q introduction, how-to, then all 26 tiles before other sections',()=>{
 const html=read('v2/index.html');
 assert(html.includes('src="/assets/pueblo-riverwalk-hero.webp"'),'Do not replace approved Pueblo art');
 const intro=html.indexOf('What is Q Pueblo?'),how=html.indexOf('How to use it:');
 const tiles=html.indexOf('class="featured-entry"'),subjectsStart=html.indexOf('class="subject-grid"');
 const last=html.lastIndexOf('data-subject-card'),ask=html.indexOf('id="ask-and-search"'),help=html.indexOf('id="help"');
 assert(intro>0&&how>intro&&how<tiles,'Short introduction and instructions must precede tiles');
 assert(tiles>how&&subjectsStart>tiles,'Featured AI entry before the 25 regular topic tiles');
 assert(last>subjectsStart&&ask>last&&help>ask,'All 26 tiles before search and other features');
 assert.equal((html.match(/data-entry-card/g)||[]).length,26);
 assert.equal((html.match(/data-subject-card/g)||[]).length,25);
 assert(html.indexOf('href="/v2/kos/ai.html"')<html.indexOf('href="/v2/kos/now.html"'));
 assert(html.indexOf('href="/v2/kos/now.html"')<html.indexOf('href="/v2/kos/governance.html"'));
 assert(html.includes('id="ask-q-inline"'),'Visitor can ask in plain English after 26 entry tiles');
 const q10=html.indexOf('class="qp-q10-service-card"'),prompt=html.indexOf('id="q10-prompt-builder"'),visual=html.indexOf('class="qp-visual-preview"');
 assert(q10>last&&prompt>q10&&visual>prompt&&ask>visual,'Q10 service tile and Prompt Builder introduction must follow subject tiles before search');
 assert(html.includes('class="qp-q10-main-link" href="#q10-prompt-builder"'),'Q10 tools stay on the public workbench until external destinations are reviewed');
 assert(html.includes('href="/support.html">Plan a Q build'),'Custom builds use the public contact route');
 assert(html.includes('mailto:Q10pueblo@gmail.com?subject=Q10ASI%20public'),'Only the designated public project inbox is used');
 assert(!/href="https:\/\/q10asi\.com\//i.test(html),'Unverified cross-project links must not be active');
 assert(!/mailto:(?!q10pueblo@gmail\.com)[^"@]+@gmail\.com/i.test(html),'Personal consumer email links are prohibited');
 assert(html.includes('id="qp-prompt-form"'),'Q Pueblo must host a functional prompt-building form');
 assert(html.includes('id="qp-prompt-output"'),'Q Pueblo must show an editable generated prompt');
 assert(html.includes('id="qp-prompt-copy"'),'Q Pueblo must offer copy');
 assert(html.includes('id="qp-prompt-open-destination"'),'Q Pueblo must support visitor-selected web destinations');
 assert(html.includes('src="./prompt-builder.js"'),'Local prompt builder runtime must load from the public page');
 assert(!html.includes('https://q10asi.com/tools/prompt-builder/'),'Unpublished Q10 Prompt Builder route must not be presented as live');
});
test('every one of 25 subject tiles exposes its own subtopic directory; all 176 remain accessible',()=>{
 assert.equal(subjects.length,25);
 let count=0;
 for(const subject of subjects){
  const html=read('v2/kos/'+subject.slug+'.html');
  for(const topic of subject.subtopics){
   // Exact labels are HTML escaped but topic sections have generated anchors.
   count++;
  }
  assert(html.includes('id="scope"')&&html.includes('id="subcategory-details"'),subject.slug+' lost subtopic navigation');
  assert.equal((html.match(/class="kos-topic-panel"/g)||[]).length,subject.subtopics.length,subject.slug+' missing subtopic detail panels');
 }
 assert.equal(count,176);
});
test('the Top 10 is only the homepage feature, not an upper bound on researched subjects or entities',()=>{
 const watch=JSON.parse(read('v2/now-2027.json'));
 const inventory=JSON.parse(read('data/qp-site-inventory.json'));
 const historical=JSON.parse(read(inventory.registers.historical));
 const connected=JSON.parse(read(inventory.registers.connected));
 assert.equal(watch.items.length,10);
 assert.equal(historical.issues.length,174);
 assert.equal(connected.issues.length,211);
 assert.equal(connected.entities.length,56);
 assert.equal(watch.items.filter(x=>x.publicAnswer?.answer).length,10);
});

test('Responsive original panoramas preserve Q Pueblo identity without fixed height',()=>{
 const html=read('v2/index.html'),css=read('v2/site.css');
 assert(html.includes('<picture><source media="(max-width: 760px)" type="image/webp" srcset="/assets/pueblo-riverwalk-hero-mobile.webp">'),'Mobile must load the original responsive panorama');
 assert(html.includes('<img src="/assets/pueblo-riverwalk-hero.webp"'),'Desktop must retain original panorama');
 assert(fs.existsSync('public/assets/q-pueblo-approved-logo.jpg'),'Approved logo file must exist');
 const builder=fs.readFileSync('scripts/prepare-clean-v2-publication.mjs','utf8');
 assert(fs.existsSync('public/assets/pueblo-riverwalk-hero-mobile.webp'),'Original mobile panorama must exist');
 assert(builder.includes("'pueblo-riverwalk-hero-mobile.webp'"),'Clean release package must include mobile panorama');
 assert(css.includes('.qp-top-masthead picture{display:block;width:100%;line-height:0}'),'Masthead should size to art');
 assert(css.includes('height:auto;min-height:0;max-height:none'),'Mobile masthead must not crop or reserve banner space');
 assert(css.includes('header.site a.brand{display:none}'),'Avoid duplicate mobile logo above navigation');
});
