import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
const read=p=>fs.readFileSync('public/'+p,'utf8'),json=p=>JSON.parse(read(p));
const hash=p=>crypto.createHash('sha256').update(read(p)).digest('hex');
const route='v2/creative-corner.html',paperRoute='v2/research/creative-pueblo-2026-12-28.html';
test('Creative Pueblo static resource directory and exact original public route boundaries',()=>{
 const d=json('v2/creative-corner-resources.v1.json');
 assert.equal(d.length,14);assert.equal(new Set(d.map(r=>r.id)).size,14);
 for(const r of d){assert.equal(new URL(r.url).protocol,'https:');assert.equal(new URL(r.public_url).protocol,'https:');assert.equal(r.status,'candidate');assert.equal(r.checked_on,'2026-12-28');assert.equal(r.availability_verified,false);assert.equal(r.verified_at,null);assert(read(route).includes(r.public_url));}
 assert(d.some(r=>r.id==='creative-14'&&r.public_url==='https://www.pueblolibrary.org/digitalmemorylab'));
 assert.equal(d.find(r=>r.id==='creative-5').review_status,'original_access_unverified');
 const h=read(route),p=read('v2/community-life.html');
 assert.equal((h.match(/class="support-card"/g)||[]).length,12);
 assert.doesNotMatch(h,/inheritance\.json|research\.md|<script|<input/);
 assert.equal((p.match(/href="\/v2\/creative-corner\.html"/g)||[]).length,1);
 assert.match(h,/Directory access is free; classes, supplies/);
 assert.match(h,/public contribution is a separate choice/);
 assert(!fs.existsSync('public/creative-corner/inheritance.json'));
 execFileSync('node',['scripts/build-creative-corner.mjs','--check']);
});
test('Creative research source, downloadable text, search, sitemap, and manifests remain consistent',()=>{
 const p=json('v2/research-papers.v1.json').papers.find(r=>r.id==='paper:creative-pueblo-2026-12-28');
 assert(p&&p.url==='/'+paperRoute&&p.sources.length>=10);
 assert.equal(read(p.download.slice(1)),p.text);
 assert(p.text.includes('The remaining $500')&&p.text.includes('not a measured local transaction'));
 const r=read(paperRoute);for(const id of ['access','finance','heritage','evaluation'])assert(r.includes('id="'+id+'"'));
 for(const routeName of [route,paperRoute]){const d=json('v2/library-index.v1.json').documents.filter(x=>x.url==='/'+routeName);assert.equal(d.length,1);assert.equal(d[0].inputSHA256,hash(routeName));assert.equal(json('v2/publication-build.v1.json').generatedFiles.find(x=>x.file===routeName).sha256,hash(routeName));assert.equal(read('sitemap.xml').split(routeName).length,2);}
 const index=json('v2/library-index.v1.json');assert.equal(new Set(index.documents.map(x=>x.id)).size,index.documents.length);
});
