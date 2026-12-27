import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
test('temporal balance paper is registered once with exact downloadable text, public scope and generated subject link',()=>{
 const p=JSON.parse(read('public/v2/research-papers.v1.json')).papers.filter(p=>p.id==='paper:ai-balance-2026-12-21');
 assert.equal(p.length,1);
 const r=p[0], page=read('public'+r.url);
 assert.equal(read('public'+r.download),r.text);
 assert.equal(page.split(r.abstract).length-1,1);
 assert.equal(r.sources.length,11);
 assert.ok(r.sources.every(s=>s.url.startsWith('https://')));
 assert.ok(r.status.includes('not independently re-read'));
 assert.ok(read('rebuild/data/public-ai-reading.v1.html').includes(r.url));
 assert.ok(!read('public/v2/read/subject-ai.html').includes(r.url));
 assert.ok(page.includes('fictional'));
});
