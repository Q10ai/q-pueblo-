import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
test('public map navigation links and metadata agree',()=>{
 const page=read('public/v2/maps.html'), meta=JSON.parse(read('public/v2/maps.v1.json'));
 assert.equal(meta.schema,'qp.public.visual-navigation.v1');
 assert.equal(meta.resources.length,8);
 for(const r of meta.resources){const u=new URL(r.url);assert.equal(u.origin,'https://qpueblo.pages.dev');assert.ok(page.includes('href="'+u.pathname+u.hash+'"'));const file='public'+u.pathname;assert.ok(fs.existsSync(file));if(u.hash)assert.ok(read(file).includes('id="'+u.hash.slice(1)+'"'));}
 for(const f of ['index.html','visuals.html','kos/ask.html'])assert.ok(read('public/v2/'+f).includes('href="/v2/maps.html"'));
 assert.doesNotMatch(page,/<script|<iframe|navigator\.geolocation/i);
 assert.ok(page.includes('aria-label="Pueblo connects'));
 assert.ok(page.includes('rel="canonical"'));
});
