import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
const slugs=["now","governance","ai","money","water","energy","help","economy","housing","healthcare","social","education","safety","law","infrastructure","agriculture","environment","state-federal","recreation","culture","history","places","media","solutions","ai-rights","kos"];
test('public KOS subject pages do not expose build labels or internal review deadlines',()=>{
 assert.equal(slugs.length,26);
 for(const slug of slugs){
  const page=read('public/v2/kos/'+slug+'.html');
  for(const phrase of ['Clean v2 civic projection','Editorial snapshot','Review due:','not a live AI answer','not certified as a complete independently verified report','No live AI or publication action occurs','Ask KOS to research this question']){
   assert(!page.includes(phrase),slug+' leaks internal or misleading visitor copy: '+phrase);
  }
  assert(page.includes('Source edition'),slug+' must preserve date context');
  assert(page.includes('href="/v2/kos/ask.html?q='),slug+' must keep public search navigation');
  assert(page.includes('href="/v2/kos/sources.html"'),slug+' must retain source guide');
 }
});
test('the current page shows ten featured developments and no editorial staff deadlines',()=>{
 const now=read('public/v2/now.html'),script=read('public/v2/now.js');
 const data=JSON.parse(read('public/v2/now-2027.json'));
 assert.equal(data.items.length,10);
 assert.equal(data.secondaryItems.length,0);
 assert.equal((now.match(/class="change-card answer-card"/g)||[]).length,10);
 assert(!script.includes('Review due:'));
 assert(!now.includes('Clean v2'));
});
test('public search does not misrepresent the private KOS engine as an active service',()=>{
 const script=read('public/v2/site.js');
 assert(!script.includes("link.textContent='Search Pueblo research'"),'Do not append redundant navigation links');
 assert(!script.includes("link.textContent='Ask KOS — connected research'"));
 const home=read('public/v2/index.html');
 assert(home.includes('class="qp-home-link"')&&home.includes('>Ask a question</a>'));
 assert(!home.includes('Lawsuits & Rights</a>'));
 assert(home.includes('Explore the subject categories'));
 assert(home.includes('data-qp-index="entities"'));
 assert(home.includes('data-qp-index="historical"'));
 assert(home.includes('data-qp-index="connected"'));
});
