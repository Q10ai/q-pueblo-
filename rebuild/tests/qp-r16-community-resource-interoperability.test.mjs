import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';
const route='v2/research/community-resource-interoperability-2026-12-27.html',read=p=>fs.readFileSync('public/'+p,'utf8'),hash=s=>crypto.createHash('sha256').update(s).digest('hex');
test('QP-R16 source-bounded research and alternative help channels',()=>{
 const paper=read(route),help=read('v2/community-resources.html');
 assert(help.includes('href="/'+route+'"'));assert(help.includes('do not establish 20 independently completed papers'));assert.equal([...help.matchAll(/id="qp-r\d\d"/g)].length,20);
 for(const term of ['Open Referral','10,000','20,000','fictional','$10,000','No local provider availability','No personal information','no verified agreement','does not determine','provider confirms it','full HSDS conformance','December 27, 2026'])assert(paper.toLowerCase().includes(term.toLowerCase()),term);
 for(const source of ['https://docs.openreferral.org/en/3.0/hsds/about.html','https://www.211colorado.org/','https://www.211colorado.org/claim-a-resource/','https://docs.openreferral.org/en/3.0/faq.html'])assert(paper.includes(source),source);
 assert(!/<script\b|<iframe\b|<form\b/.test(paper));assert.equal([...paper.matchAll(/<h1\b/g)].length,1);
 assert(paper.includes('/v2/community-resources.html#qp-r16'));
});
test('QP-R16 new reading, search index, sitemap and manifest agree',()=>{
 const index=JSON.parse(read('v2/library-index.v1.json')),manifest=JSON.parse(read('v2/publication-build.v1.json')),paper=read(route);
 const doc=index.documents.find(d=>d.id==='route:'+route);
 assert(doc&&doc.url==='/'+route&&doc.inputSHA256===hash(paper));assert(doc.collections.includes('living'));assert.equal(doc.edition,'2026-12-27');
 assert.equal(new Set(index.documents.map(d=>d.id)).size,index.documents.length);
 for(const c of index.collections)assert.equal(c.count,index.documents.filter(d=>d.collections.includes(c.id)).length);
 assert.equal(manifest.searchEntries,index.documents.length);for(const file of [route,'v2/community-resources.html','v2/library-index.v1.json','v2/library.html'])assert.equal(manifest.generatedFiles.find(x=>x.file===file).sha256,hash(read(file)));
 assert(read('sitemap.xml').includes('<loc>https://qpueblo.pages.dev/'+route+'</loc><lastmod>2026-12-27</lastmod>'));
});
