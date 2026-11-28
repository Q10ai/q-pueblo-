import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {projectInformationHub,hubPath,crosslinkPaths} from '../../scripts/project-information-hub.mjs';
test('Information hub keeps the existing homepage inventory and connects all nine surfaces',()=>{
 const home='<main><section class="section wrap" id="explore"><a data-entry-card>Existing entry</a></section></main>';
 const pages=new Map([['v2/index.html',home],...crosslinkPaths.map(p=>[p,'<main><h1>Existing heading</h1><p>Existing reading.</p></main>'])]);
 projectInformationHub({read:p=>pages.get(p),write:(p,s)=>pages.set(p,s)});
 const rendered=pages.get('v2/index.html');
 assert.equal((rendered.match(/data-entry-card/g)||[]).length,1);
 assert(rendered.indexOf('id="news-media-information"')<rendered.indexOf('id="explore"'));
 for(const p of crosslinkPaths){assert(pages.get(p).includes('href="'+hubPath+'"'));assert(pages.get(p).includes('Existing reading.'));}
});
test('Information hub links to canonical papers, not duplicate authored editions',()=>{
 const html=fs.readFileSync('public'+hubPath,'utf8');
 assert.equal((html.match(/<h1\b/g)||[]).length,1);
 for(const p of ['regional-information-infrastructure.html','regional-information-sovereignty.html','regional-information-sovereignty.html#model','regional-pulse-2026-11-27.html','/v2/kos/sources.html'])assert(html.includes(p),p);
 assert(html.includes('All local assessment dimensions remain unmeasured'));
});
