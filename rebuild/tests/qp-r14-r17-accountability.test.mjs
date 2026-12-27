import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';
const read=p=>fs.readFileSync('public/'+p,'utf8'),hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const rr=['v2/research/nonprofit-financial-accountability-2026-12-27.html','v2/research/governance-institutional-responsibility-2026-12-27.html'];
test('two original-research-derived public reads preserve distinct requests, governing authorities and future events',()=>{
 const a=read(rr[0]),b=read(rr[1]),help=read('v2/community-resources.html');
 for(const term of ['2,203,865','46 amounts','465,500','490,000','22.23%','1,713,865','must not be portrayed as the final adopted','does not constitute a newly retrieved signed application','Federal Audit Clearinghouse','not a confirmed service cancellation'])assert(a.toLowerCase().includes(term.toLowerCase()),term);
 for(const term of ['City of Pueblo charter','Board of County Commissioners','December 28, 2026','future','does not confirm','City statement','not evidence of wrongdoing'].slice(0,6)) assert(b.toLowerCase().includes(term.toLowerCase()),term);
 for(const [r,p] of [[rr[0],a],[rr[1],b]]){assert.equal([...p.matchAll(/<h1\b/g)].length,1);assert(!/<script\b|<iframe\b|<form\b/.test(p));assert(help.includes('href="/'+r+'"'))}
 assert(help.includes('do not establish 20 independently completed papers'));assert.equal([...help.matchAll(/id="qp-r\d\d"/g)].length,20);
});
test('two source-linked indexed documents and manifests agree without changing other entries',()=>{
 const index=JSON.parse(read('v2/library-index.v1.json')),manifest=JSON.parse(read('v2/publication-build.v1.json'));
 for(const route of rr){const doc=index.documents.find(d=>d.id==='route:'+route);assert(doc&&doc.url==='/'+route&&doc.inputSHA256===hash(read(route)));assert(doc.collections.includes('living'));assert.equal(doc.edition,'2026-12-27');assert(read('sitemap.xml').includes('<loc>https://qpueblo.pages.dev/'+route+'</loc><lastmod>2026-12-27</lastmod>'))}
 assert.equal(new Set(index.documents.map(d=>d.id)).size,index.documents.length);for(const c of index.collections)assert.equal(c.count,index.documents.filter(d=>d.collections.includes(c.id)).length);assert.equal(manifest.searchEntries,index.documents.length);
 for(const file of [...rr,'v2/community-resources.html','v2/library-index.v1.json','v2/library.html'])assert.equal(manifest.generatedFiles.find(x=>x.file===file).sha256,hash(read(file)));
});
