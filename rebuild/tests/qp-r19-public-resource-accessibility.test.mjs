import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';
const route='v2/research/public-resource-accessibility-2026-12-26.html',read=p=>fs.readFileSync('public/'+p,'utf8'),hash=s=>crypto.createHash('sha256').update(s).digest('hex');
test('QP-R19 source-bounded research and alternative help channels',()=>{
 const paper=read(route),help=read('v2/community-resources.html');
 assert(help.includes('href="/'+route+'"'));assert(help.includes('do not establish 20 independently completed papers'));assert.equal([...help.matchAll(/id="qp-r\d\d"/g)].length,20);
 for(const term of ['68,523','46,414','89.1%','88.0%','7,469','5,570','no survey here','not a current inventory','December 27, 2026','not a second population','not a reservation','current service capacity','independent accessibility validation','provider verification remain open']){
  assert(paper.toLowerCase().includes(term.toLowerCase()),term);
 }
 for(const source of ['https://www.census.gov/quickfacts/fact/table/pueblocountycolorado/POP815223','https://www.211colorado.org/','https://www.pueblolibrary.org/','https://www.w3.org/TR/WCAG22/']) assert(paper.includes(source),source);
 assert(!/<script\b|<iframe\b|<form\b/.test(paper));assert.equal([...paper.matchAll(/<h1\b/g)].length,1);
 assert(paper.includes('/v2/community-resources.html#qp-r19'));
});
test('QP-R19 new reading, search index, sitemap and manifest agree',()=>{
 const index=JSON.parse(read('v2/library-index.v1.json')),manifest=JSON.parse(read('v2/publication-build.v1.json')),paper=read(route);
 const doc=index.documents.find(d=>d.id==='route:'+route);
 assert(doc&&doc.url==='/'+route&&doc.inputSHA256===hash(paper));assert(doc.collections.includes('living'));assert.equal(doc.edition,'2026-12-26');
 assert.equal(new Set(index.documents.map(d=>d.id)).size,index.documents.length);
 for(const c of index.collections)assert.equal(c.count,index.documents.filter(d=>d.collections.includes(c.id)).length);
 assert.equal(manifest.searchEntries,index.documents.length);for(const file of [route,'v2/community-resources.html','v2/library-index.v1.json','v2/library.html'])assert.equal(manifest.generatedFiles.find(x=>x.file===file).sha256,hash(read(file)));
 assert(read('sitemap.xml').includes('<loc>https://qpueblo.pages.dev/'+route+'</loc><lastmod>2026-12-26</lastmod>'));
});
