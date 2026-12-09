import fs from 'node:fs';import assert from 'node:assert/strict';
const read=p=>fs.readFileSync('public/'+p,'utf8');
const h=read('reader/index.html'),css=read('reader/reader.css'),js=read('reader/reader.js');
assert.match(h,/<html lang="en">/);assert.match(h,/name="viewport"/);assert.match(h,/href="#main"/);assert.match(h,/id="main"/);assert.match(h,/role="status"/);assert.match(h,/href="\/reader\/reader.css"/);assert.match(h,/src="\/reader\/reader.js"/);
assert.doesNotMatch(h,/<(?:script|style)>(?!<)/);assert.doesNotMatch(h,/\son\w+=/i);assert.match(css,/overflow-wrap:anywhere/);assert.match(css,/data-size="200"/);assert.match(css,/@media print/);assert.match(js,/root\.dataset\.size/);assert.doesNotMatch(js,/fetch\(|localStorage|innerHTML/);
assert.match(read('reports-static.html'),/href="\/reader\/"/);
for(const [,url] of h.matchAll(/href="(\/[^"#?]*)"/g)){const p=url.endsWith('/')?url+'index.html':url;assert.ok(fs.existsSync('public'+p),'Missing local reader link '+p)}
console.log('Universal reader structure and link checks passed; browser and assistive technology tests remain separate.');