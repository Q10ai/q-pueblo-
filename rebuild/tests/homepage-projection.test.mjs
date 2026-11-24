import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {projectHomepage} from '../../scripts/project-homepage.mjs';
test('release homepage preserves 26 routes and keyword coverage, with one canonical identity',()=>{
 const src=fs.readFileSync('public/v2/index.html','utf8');
 const entries=JSON.parse(fs.readFileSync('public/v2/entry-stories.v1.json','utf8')).entries;
 const {html,keywords}=projectHomepage(src,entries);
 assert.equal(Object.keys(keywords.entries).length,26);
 assert.equal((html.match(/data-entry-card\b/g)||[]).length,26);
 assert.equal((html.match(/data-subject-card\b/g)||[]).length,25);
 assert(!html.includes('data-search="'));
 assert(html.includes('<body id="home">'));
 assert(html.includes('rel="canonical" href="https://qpueblo.pages.dev/"'));
 assert(html.includes('property="og:url" content="https://qpueblo.pages.dev/"'));
 assert(html.includes('aria-label="Q Pueblo home"'));
 assert.match(html,/data-topic="ai"[^>]*>[\s\S]*?Entry 03/);
 assert.match(keywords.entries.ai,/Fragmented information/i);
 const schemas=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
 assert.equal(schemas.find(x=>x['@type']==='ItemList').itemListElement.length,26);
 assert.equal(schemas.find(x=>x['@type']==='WebApplication').url,'https://qpueblo.pages.dev/#q10-prompt-builder');
 for(const e of entries)assert(fs.existsSync('public/v2/kos/'+e.slug+'.html'));
});

test('homepage trust and accessible navigation controls retain the agreed placement',()=>{const src=fs.readFileSync('public/v2/index.html','utf8');const entries=JSON.parse(fs.readFileSync('public/v2/entry-stories.v1.json','utf8')).entries;const {html}=projectHomepage(src,entries);assert.match(html,/Featured subject: AI/);assert.match(html,/Search the 26 tiles above/);assert.match(html,/action="\/v2\/kos\/ask.html"/);assert.match(html,/href="\/v2\/now.html">See the ten/);assert.match(html,/<noscript>/);assert.match(html,/Formal operator, funding and conflicts disclosures remain incomplete/);assert.equal((html.match(/aria-label="Read the story:/g)||[]).length,26);assert.equal((html.match(/href="mailto:/g)||[]).length,1);assert(html.indexOf('id="q10-prompt-builder"')<html.indexOf('id="ask-and-search"'));});

test('visual utility previews keep subject inventory and expose original destinations',()=>{const src=fs.readFileSync('public/v2/index.html','utf8');const entries=JSON.parse(fs.readFileSync('public/v2/entry-stories.v1.json','utf8')).entries;const {html}=projectHomepage(src,entries);assert.equal((html.match(/<svg aria-hidden="true" focusable="false"/g)||[]).length,4);assert.equal((html.match(/class="qp-support-art"/g)||[]).length,4);assert.match(html,/class="qp-evidence-links"/);assert.equal((html.match(/data-entry-card\b/g)||[]).length,26);const css=fs.readFileSync('public/v2/site.css','utf8');assert.match(css,/grid-column:span 5;min-height:200px/);assert.match(css,/grid-column:span 3/);assert.match(css,/grid-column:span 2/);});
