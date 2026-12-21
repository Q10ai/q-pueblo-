import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
test('Pueblo AI story carries its full dated paper, exact download and 12 references',()=>{
 const slug='human-creativity-ai-2026-12-21';
 const paper=JSON.parse(read('public/v2/research-papers.v1.json')).papers.find(p=>p.id==='paper:'+slug);
 assert.equal(paper.sources.length,12);
 assert.equal(paper.text,read('public'+paper.download));
 const page=read('public'+paper.url);
 assert.ok(page.indexOf('Short answer:')<page.indexOf('Read the full research paper'));
 assert.match(page,/The story in brief/);
 assert.ok((page.match(/<li id="S\d\d">/g)||[]).length===12);
 for(const s of paper.sources)assert.ok(page.includes(s.url.replaceAll('&','&amp;')));
 assert.doesNotMatch(page,/Quick check:|your turn|work through this|screenshots|submitted discussion/i);
 const subject=read('rebuild/data/public-ai-reading.v1.html');
 assert.ok(subject.includes(paper.url));
 assert.doesNotMatch(subject,/Quick check:|worked example|try a question|do this next/i);
});
