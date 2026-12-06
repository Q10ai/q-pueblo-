import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {projectHomepage as project,financeTileArt} from '../../scripts/project-homepage.mjs';
const canonicalWatch=JSON.parse(fs.readFileSync('public/v2/now-2027.json','utf8'));
const projectHomepage=(src,entries,watch=canonicalWatch.items)=>project(src,entries,watch);
import {homepageTile} from '../../scripts/project-information-hub.mjs';
test('finance art survives source projection and agrees with the active artwork registry',()=>{
 const {html}=projectHomepage(fs.readFileSync('public/v2/index.html','utf8'),JSON.parse(fs.readFileSync('public/v2/entry-stories.v1.json')).entries);
 const active=JSON.parse(fs.readFileSync('data/q10-visual-active.json'));
 const hashes=new Set();
 for(const [id,name] of Object.entries(financeTileArt)){
  const asset='public/assets/story-tiles/'+name+'.webp',bytes=fs.readFileSync(asset),digest=crypto.createHash('sha256').update(bytes).digest('hex');
  assert.equal(html.split('/'+asset.slice(7)).length-1,1,'One placement per finance image');
  assert.equal(active[id].asset,asset);assert.equal(active[id].sha256,digest);
  assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');assert(bytes.length<400000);
  const format=bytes.toString('ascii',12,16);let nativeWidth,nativeHeight;
  if(format==='VP8 '){assert.deepEqual([...bytes.subarray(23,26)],[157,1,42]);nativeWidth=bytes.readUInt16LE(26)&16383;nativeHeight=bytes.readUInt16LE(28)&16383;}
  else if(format==='VP8X'){nativeWidth=1+bytes.readUIntLE(24,3);nativeHeight=1+bytes.readUIntLE(27,3);}
  else if(format==='VP8L'){assert.equal(bytes[20],47);nativeWidth=1+(bytes[21]|((bytes[22]&63)<<8));nativeHeight=1+((bytes[22]>>6)|(bytes[23]<<2)|((bytes[24]&15)<<10));}
  else assert.fail('Unsupported WebP chunk '+format);
  assert.equal(active[id].width,nativeWidth);assert.equal(active[id].height,nativeHeight);
  assert.equal(nativeWidth,nativeHeight);assert(nativeWidth>=504);
  assert(html.includes('src="/'+asset.slice(7)+'" width="'+nativeWidth+'" height="'+nativeHeight+'"'),'Correct native image metadata');
  assert(!hashes.has(digest));hashes.add(digest);
 }
 assert.equal(hashes.size,4);
 for(const scene of ['report-0','report-7','report-9','report-1'])assert(!html.includes('data-qp-scene="'+scene+'"'),'Rejected shared scene must not return');
});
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

test('homepage trust and accessible navigation controls retain the agreed placement',()=>{const src=fs.readFileSync('public/v2/index.html','utf8');const entries=JSON.parse(fs.readFileSync('public/v2/entry-stories.v1.json','utf8')).entries;const {html}=projectHomepage(src,entries);assert.match(html,/Preparing Pueblo for an AI world/);assert.match(html,/Browse all subjects/);assert.match(html,/action="\/v2\/kos\/ask.html"/);assert.match(html,/href="\/v2\/now.html">Explore the Top 10/);assert.match(html,/<noscript>/);assert.match(html,/Formal operator, funding and conflicts disclosures remain incomplete/);assert.equal((html.match(/aria-label="Read the story:/g)||[]).length,26);assert.equal((html.match(/href="mailto:/g)||[]).length,7);assert(html.indexOf('id="ask-and-search"')<html.indexOf('id="q10-prompt-builder"'));});

test('visual utility previews keep subject inventory and expose original destinations',()=>{const src=fs.readFileSync('public/v2/index.html','utf8');const entries=JSON.parse(fs.readFileSync('public/v2/entry-stories.v1.json','utf8')).entries;const {html}=projectHomepage(src,entries);assert.equal((html.match(/<svg aria-hidden="true" focusable="false"/g)||[]).length,4);assert.equal((html.match(/class="art qp-support-art qp-original-scene"/g)||[]).length,5);assert.match(html,/class="art qp-support-art qp-original-scene" data-qp-scene="entry-2"/);assert(!html.includes("/assets/local-story-art/community-riverwalk.webp"));assert.match(html,/class="qp-evidence-links"/);assert.equal((html.match(/data-entry-card\b/g)||[]).length,26);const css=fs.readFileSync('public/v2/site.css','utf8');assert.match(css,/grid-column:span 5;min-height:200px/);assert.match(css,/grid-column:span 3/);assert.match(css,/grid-column:span 2/);});

test('Welcome and stories lead the homepage, optional question and Prompt Builder remain available, contact tiles precede final Q10 services and news is clickable',()=>{const src=fs.readFileSync('public/v2/index.html','utf8');const entries=JSON.parse(fs.readFileSync('public/v2/entry-stories.v1.json','utf8')).entries;const {html}=projectHomepage(src,entries);assert.match(html,/<select id="rrr-suggestion"/);assert.equal((html.match(/<optgroup /g)||[]).length,6);assert.match(html,/optgroup label="Dated regional research"/);assert.equal((html.match(/<option value="What|<option value="Who|<option value="How/g)||[]).length>=13,true);assert.match(html,/<main id="main"><section class="hero"/);assert(html.indexOf('id="explore"')<html.indexOf('id="rrr"'));assert(!html.includes('id="ask-q-inline"'));assert.equal((html.match(/id="rrr"/g)||[]).length,1);assert.match(html,/href="#q10-prompt-builder" id="rrr-prompt-link"/);assert.match(html,/href="\/v2\/research\/rrr-answer-first-2026-11-28.html"/);assert(html.indexOf('id="rrr"')<html.indexOf('id="q10-prompt-builder"'));assert.match(html,/qp-community-tile" href="\/v2\/regional-pulse-2026-11-27.html"/);assert.equal((html.match(/qp-contact-tile"/g)||[]).length,6);assert.match(html,/<\/section><\/main>/);assert(html.lastIndexOf('id="contact-pueblo"')>html.indexOf('id="q10-prompt-builder"'));assert.match(fs.readFileSync('public/v2/rrr-entry.js','utf8'),/suggestion\?\.addEventListener\('change'/);});

test('illustrated research entrances preserve destinations and unique prompt providers',()=>{
 const src=fs.readFileSync('public/v2/index.html','utf8');
 const entries=JSON.parse(fs.readFileSync('public/v2/entry-stories.v1.json','utf8')).entries;
 const {html}=projectHomepage(src,entries);
 assert.equal((html.match(/class="section wrap qp-research-feature /g)||[]).length,5);
 assert.equal((html.match(/class="(?:art )?qp-research-picture qp-original-scene(?: qp-community-civic-scene)?"/g)||[]).length,4);
 assert.match(html,/id="airport-veto-briefing-20261130"[\s\S]*?href="\/v2\/research\/pueblo-airport-hangar-2026-11-26.html/);
 assert.match(html,/id="economic-heritage"[\s\S]*?href="\/v2\/economic-heritage.html"/);
 const section=html.match(/<div class="qp-prompt-destinations">([\s\S]*?)<\/div>/)[1];
 const destinations=[...section.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(destinations.length,8);assert.equal(new Set(destinations).size,8);
 for(const sheet of ['pueblo-entry-art.webp','pueblo-report-art.webp'])assert(fs.existsSync('public/assets/'+sheet));
});

test('optional topic suggestions retain direct research links and native disclosures',()=>{
 const src=fs.readFileSync('public/v2/index.html','utf8');
 const entries=JSON.parse(fs.readFileSync('public/v2/entry-stories.v1.json','utf8')).entries;
 const {html}=projectHomepage(src,entries);
 const disclosures=[...projectHomepage(src.replace('</main>',homepageTile+'</main>'),entries).html.matchAll(/<details class="qp-tile-suggestions">([\s\S]*?)<\/details>/g)];
 assert.equal(disclosures.length,8);
 for(const [,body] of disclosures){assert.match(body,/<summary>/);assert.match(body,/href="\/v2\/kos\/ask.html\?q=/);assert.match(body,/href="\/v2\/records-access.html"/);}
 assert.equal((html.match(/data-entry-card\b/g)||[]).length,26);
});

test('resident-first order keeps finance, current research, exploration and tools in sequence',()=>{const src=fs.readFileSync('public/v2/index.html','utf8');const entries=JSON.parse(fs.readFileSync('public/v2/entry-stories.v1.json','utf8')).entries;const {html}=projectHomepage(src,entries);const order=['id="resident-needs"','id="budget-focus"','id="regional-priorities"','id="regional-resilience"','id="ai-future"','id="explore"','id="ask-and-search"','aria-label="Regional news and community perspectives"','id="rrr"','id="q10-prompt-builder"','id="contact-pueblo"'].map(x=>html.indexOf(x));assert(order.every((n,i)=>n>=0&&(i===0||n>order[i-1])));assert.match(html,/id="resident-needs"/);assert.match(html,/id="regional-priorities"[\s\S]*?href="\/v2\/research\/data-centers-2026-11-30.html"/);assert.equal((html.match(/aria-label="Pueblo at the Crossroads"/g)||[]).length,1);});

test('resident subject routes appear once in priority order, with AI rights and costs in the future section',()=>{const src=fs.readFileSync('public/v2/index.html','utf8');const entries=JSON.parse(fs.readFileSync('public/v2/entry-stories.v1.json','utf8')).entries;const {html}=projectHomepage(src,entries);const order=[...html.matchAll(/data-topic="([^"]+)"/g)].map(m=>m[1]);assert.deepEqual(order.slice(0,9),['safety','infrastructure','energy','help','economy','healthcare','money','governance','now']);assert.equal(new Set(order).size,26);assert.match(html,/id="ai-future"[\s\S]*?data-topic="ai-rights"/);assert.match(html,/id="ai-future"[\s\S]*?Technology costs &amp; independence/);});

test('news uses distinct pictures and subject selection preserves 26 routes',()=>{const src=fs.readFileSync('public/v2/index.html','utf8');const entries=JSON.parse(fs.readFileSync('public/v2/entry-stories.v1.json','utf8')).entries;const {html}=projectHomepage(src.replace('</main>',homepageTile+'</main>'),entries);const imgs=[...html.matchAll(/class="qp-news-picture" src="([^"]+)"/g)].map(x=>x[1]);assert.equal(imgs.length,2);assert.equal(new Set(imgs).size,2);for(const url of imgs)assert(fs.existsSync('public'+url));assert(!html.includes('class="qp-news-illustration"'));const select=html.match(/<select id="subject-jump"[\s\S]*?<\/select>/)[0];assert.equal((select.match(/data-route="/g)||[]).length,26);assert.equal((html.match(/id="subject-search"/g)||[]).length,1);});

test('living navigation keeps resident resources and heritage distinct, with source-driven examples',()=>{
 const src=fs.readFileSync('public/v2/index.html','utf8');
 const entries=JSON.parse(fs.readFileSync('public/v2/entry-stories.v1.json','utf8')).entries;
 const watch=JSON.parse(fs.readFileSync('public/v2/now-2027.json','utf8')).items;
 const {html}=projectHomepage(src,entries,watch);
 const resident=html.match(/<section[^>]*id="resident-needs"[^>]*>[\s\S]*?<\/section>/)[0];
 assert.match(resident,/href="\/v2\/everyday-resources.html"/);
 assert.match(resident,/href="\/v2\/everyday-resources.html#fun"/);
 const ongoing=html.match(/<section[^>]*id="regional-resilience"[^>]*>[\s\S]*?<\/section>/)[0];
 assert.match(ongoing,/Long-running regional issues/);
 assert.match(ongoing,/href="\/v2\/kos\/water.html"/);
 assert(html.indexOf('id="economic-heritage"')>html.indexOf('id="explore"'));
 assert.match(html,/id="guide-level-1">/);
 assert.match(html,/optgroup label="All topic starting points"/);
 assert.match(html,/optgroup label="Dated regional research"/);
 const select=html.match(/<select id="subject-jump"[\s\S]*?<\/select>/)[0];
 assert.equal((select.match(/data-route="/g)||[]).length,26);
 const navigation=fs.readFileSync('scripts/project-entity-navigation.mjs','utf8');
 assert(!navigation.includes("link('/v2/everyday-resources.html','Community resources')"));
 assert.match(resident,/class="qp-resource-entrance subject-tile story-entry"/);
 assert(navigation.includes("link('#q10-prompt-builder','Prompt Builder')"));
 assert.match(fs.readFileSync('public/v2/kos-search-ui.js','utf8'),/function renderNextSteps/);
});


test('AI safety has unique local artwork and no redundant shield in the story',()=>{
 const src=fs.readFileSync('public/v2/index.html','utf8');
 const entries=JSON.parse(fs.readFileSync('public/v2/entry-stories.v1.json','utf8')).entries;
 const {html}=projectHomepage(src,entries);
 const path='/assets/story-tiles/qp-ai-safety.webp';
 assert.equal(html.split(path).length-1,1,'Use the original illustration once on the homepage');
 assert.match(html,/<a class="subject-tile story-entry qp-ai-safety-entrance"[^>]*><img class="art" src="\/assets\/story-tiles\/qp-ai-safety.webp"/);
 const paper=fs.readFileSync('public/v2/research/universal-ai-safety-2026-12-03.html','utf8');
 assert(!paper.includes('universal-ai-safety-art.svg')&&!paper.includes(path),'No redundant article artwork');
 const img=fs.readFileSync('public'+path);assert.equal(img.toString('ascii',0,4),'RIFF');assert.equal(img.toString('ascii',8,12),'WEBP');assert(img.length>1000&&img.length<100000);
});


test('all ten canonical developments render once, in edition order, and Q10 follows contacts',()=>{
 const src=fs.readFileSync('public/v2/index.html','utf8'),entries=JSON.parse(fs.readFileSync('public/v2/entry-stories.v1.json','utf8')).entries;
 const {html}=projectHomepage(src,entries);
 const ids=[...html.matchAll(/data-watch-id="([^"]+)"/g)].map(m=>m[1]);assert.deepEqual(ids,canonicalWatch.featuredIssueIds);assert.equal(new Set(ids).size,10);
 assert.equal((html.match(/id="q10-contact"/g)||[]).length,1);
 assert(html.indexOf('id="q10-services-footer"')>html.indexOf('id="contact-pueblo"'));
 assert.match(html,/<section class="section wrap" id="q10-services-footer"[^>]*>[\s\S]*?<\/section><\/main>/);
 assert.throws(()=>project(src,entries,canonicalWatch.items.slice(0,9)),/ten unique/);
});


test('priority art is unique, direct and complete; airport stays in transportation context',()=>{
 const src=fs.readFileSync('public/v2/index.html','utf8'),entries=JSON.parse(fs.readFileSync('public/v2/entry-stories.v1.json','utf8')).entries;
 const {html}=projectHomepage(src,entries);
 const imgs=[...html.matchAll(/class="qp-top10-art" src="([^"]+)"/g)].map(m=>m[1]);assert.equal(imgs.length,10);assert.equal(new Set(imgs).size,10);
 for(const url of imgs){const buf=fs.readFileSync('public'+url);assert.equal(buf.toString('ascii',8,12),'WEBP');assert(buf.length>1000&&buf.length<100000);}
 assert.equal((html.match(/class="qp-top10-tile" href=/g)||[]).length,10);
 assert(html.indexOf('id="regional-resilience"')<html.indexOf('id="airport-veto-briefing-20261130"'));
 assert.match(html,/href="\/v2\/kos\/infrastructure.html#pueblo-airport-aviation"/);
 assert.match(html,/href="#airport-veto-briefing-20261130"/);
});

test('living heritage follows subjects; illustrated related entrances and original-art cells are distinct',()=>{const src=fs.readFileSync('public/v2/index.html','utf8'),entries=JSON.parse(fs.readFileSync('public/v2/entry-stories.v1.json','utf8')).entries;const {html}=projectHomepage(src,entries);assert(html.indexOf('id="living-heritage"')>html.indexOf('id="explore"'));assert(html.indexOf('id="resident-needs"')<html.indexOf('id="living-heritage"'));assert.equal((html.match(/id="living-heritage"/g)||[]).length,1);const scenes=[...html.matchAll(/data-qp-scene="([^"]+)"/g)].map(x=>x[1]);assert.equal(scenes.length,new Set(scenes).size);assert.equal(scenes.length,27);for(const route of ['/v2/research/ecoasis-2026-11-30.html','/v2/research/regional-resource-economy-2026-11-30.html','/v2/research/pueblo-living-heritage-2026-12-03.html','/v2/maps.html#atlas-historical-maps'])assert(html.includes('qp-extra-entrance" href="'+route+'"'));});

test('budget community tile has its own art and stable canonical research link',()=>{const src=fs.readFileSync('public/v2/index.html','utf8'),entries=JSON.parse(fs.readFileSync('public/v2/entry-stories.v1.json','utf8')).entries;const {html}=projectHomepage(src,entries);const start=html.indexOf('id="budget-focus"'),end=html.indexOf('</section>',start);const budget=html.slice(start,end);assert.equal((budget.match(/qp-finance-feature/g)||[]).length,3);assert.match(budget,/county-fiscal-workforce-2026-12-04\.html#community-perspectives/);assert.match(budget,/src="\/assets\/story-tiles\/qp-dimensional-budget-public-voices.webp"/);assert(!budget.includes('data-qp-scene='));});

test('resident discovery leads and permanent death-care research remains accessible without a news lead',()=>{const src=fs.readFileSync('public/v2/index.html','utf8'),entries=JSON.parse(fs.readFileSync('public/v2/entry-stories.v1.json','utf8')).entries;const {html}=projectHomepage(src,entries);assert(!html.includes('id="death-care-accountability-20261204"'));assert(html.includes('/v2/research/dignity-after-death-2026-12-04.html#family-help'));assert(html.indexOf('id="resident-needs"')<html.indexOf('/v2/research/dignity-after-death-2026-12-04.html'));assert.equal((html.match(/class="subject-tile story-entry qp-discovery-tile"/g)||[]).length,5);});
