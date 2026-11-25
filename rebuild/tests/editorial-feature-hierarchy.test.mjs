import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const home=fs.readFileSync('public/v2/index.html','utf8');
const now=fs.readFileSync('public/v2/now.html','utf8');
test('minor project links remain accessible without standalone homepage feature blocks',()=>{
 for(const id of ['rye-mountain-park-feature','south-pueblo-feature','ll-infrastructure-feature']){
  assert(!new RegExp('<section[^>]*id="'+id+'"').test(home));
  assert(home.indexOf('id="local-project-research"')<home.indexOf('id="'+id+'"'));
 }
 for(const route of ['/v2/research/county-budget-recovery-2026.html','/v2/now.html#issue-city-budget-2027','/v2/research/municipal-jail-2026-11-24.html','/v2/research/project-falcon-2026-11-24.html']) assert(home.indexOf(route)<home.indexOf('id="local-project-research"'));
});
test('current major investigations and ten summaries precede secondary project links',()=>{
 const minor=now.indexOf('id="now-local-research"');
 for(const id of ['meeting-follow-up-20261124','municipal-jail-decision-20261124','project-falcon-20261124','featured'])assert(now.indexOf('id="'+id+'"')>=0&&now.indexOf('id="'+id+'"')<minor);
 assert.equal((now.match(/class="change-card answer-card"/g)||[]).length,10);
 assert(now.includes('href="/v2/rye-mountain-park.html"'));
});
