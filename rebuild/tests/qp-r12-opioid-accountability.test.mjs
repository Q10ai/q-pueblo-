import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';
const route='v2/research/opioid-settlement-accountability-2026-12-26.html',read=p=>fs.readFileSync('public/'+p,'utf8'),hash=s=>crypto.createHash('sha256').update(s).digest('hex');
test('QP-R12 research preserves source distinctions and resident help',()=>{
 const paper=read(route),help=read('v2/community-resources.html');
 assert(help.includes('href="/'+route+'"'));assert(help.includes('do not establish 20 independently completed papers'));assert.equal([...help.matchAll(/id="qp-r\d\d"/g)].length,20);
 assert(paper.includes('/v2/community-resources.html#addiction'));
 for(const term of ['$5.86 million','$5.92 million','$60,000','not a confirmed annual expenditure','final signed allocation is not verified','not a treatment referral service','Crowley County'])assert(paper.includes(term),term);
 assert(paper.includes('https://opioidhelpco.org/board-minutes-october-12-2026/'));assert(paper.includes('https://opioidhelpco.org/wp-content/uploads/2026/02/Opioid-Region-19-RFP-2026-REISSUED-10.12.26.pdf'));
 assert(!/<script\b|<iframe\b|<form\b/.test(paper));
 assert.equal([...paper.matchAll(/<h1\b/g)].length,1);
});
test('QP-R12 reader route, library and manifest are synchronized',()=>{
 const index=JSON.parse(read('v2/library-index.v1.json')),manifest=JSON.parse(read('v2/publication-build.v1.json')),paper=read(route);
 const doc=index.documents.find(d=>d.id==='route:'+route);
 assert(doc&&doc.url==='/'+route&&doc.inputSHA256===hash(paper));assert(doc.collections.includes('living'));assert.equal(doc.edition,'2026-12-26');
 assert.equal(new Set(index.documents.map(d=>d.id)).size,index.documents.length);
 for(const c of index.collections)assert.equal(c.count,index.documents.filter(d=>d.collections.includes(c.id)).length);
 assert.equal(manifest.searchEntries,index.documents.length);for(const file of [route,'v2/community-resources.html','v2/library-index.v1.json','v2/library.html'])assert.equal(manifest.generatedFiles.find(x=>x.file===file).sha256,hash(read(file)));
 assert(read('sitemap.xml').includes('<loc>https://qpueblo.pages.dev/'+route+'</loc><lastmod>2026-12-26</lastmod>'));
});
