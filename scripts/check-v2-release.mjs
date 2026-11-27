import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const root=path.resolve("public"),v2=path.join(root,"v2");
const read=file=>fs.readFileSync(path.join(root,file),"utf8");
const json=file=>JSON.parse(read(file));
const watch=json("v2/now-2027.json"),catalog=json("v2/subjects.v1.json");
const subjects=new Set((catalog.subjects||[]).map(x=>x.slug));
const issues=[...(watch.items||[]),...(watch.secondaryItems||[])];
const ids=new Set(issues.map(x=>x.slug));
const urls=new Map();
assert.equal(subjects.size,25);
assert.equal(watch.items.length,10);
assert.equal(issues.length,10);
assert.equal(watch.featuredCount,10);
assert.equal(watch.secondaryItems.length,0);
assert.equal(new Set(watch.items.map(x=>x.slug)).size,watch.featuredCount);
assert.deepEqual(catalog.subjects.slice(0,4).map(x=>x.slug),["governance","ai","money","water"]);
assert.deepEqual(watch.featuredIssueIds,watch.items.map(x=>x.id));
for(const s of catalog.subjects){
 assert(s.title&&s.description&&s.overview&&s.subtopics?.length>=4,"Incomplete subject "+s.slug);
 assert(s.related?.every(x=>subjects.has(x)),"Broken subject crosswalk "+s.slug);
}
for(const it of issues){
 assert(it.title&&it.lead&&it.stateLabel&&it.asOf,"Issue context "+it.slug);
 assert(it.story?.length>=3&&it.impact?.length===6,"Incomplete issue story "+it.slug);
 assert(it.subjects?.every(x=>subjects.has(x)),"Issue subject links "+it.slug);
 assert(it.relatedWatchKeys?.every(x=>ids.has(x)),"Issue crosslinks "+it.slug);
 assert(it.leap?.possiblePaths?.length>=2&&it.leap.possiblePaths.every(x=>
  x.title&&x.mechanism&&x.potentialBenefit&&x.potentialDownside&&x.risk&&x.needs),"LEAP options "+it.slug);
 assert(it.sources?.length>0,"Source links "+it.slug);
 for(const s of it.sources){
  assert(s.title&&s.publisher&&s.url?.startsWith("https://"),"Unusable source in "+it.slug);
  const u=new URL(s.url);
  assert(u.hostname.includes(".")&&!u.username&&!u.password&&u.protocol==="https:","Unsafe source URL");
  const item=urls.get(s.url)||{url:s.url,title:s.title,publisher:s.publisher,issues:[]};
  item.issues.push(it.slug);urls.set(s.url,item);
 }
}
const pages=["v2/index.html","v2/now.html","v2/issue.html","v2/subject.html","v2/legal.html"];
const pageIds=new Map(pages.map(p=>[p,new Set([...read(p).matchAll(/\bid=["']([^"']+)["']/g)].map(x=>x[1]))]));
const assetRefs=[];
for(const p of pages){
 const html=read(p);
 assert(/<!doctype html>/i.test(html)&&/<html lang="en">/i.test(html),"Document "+p);
 assert(html.includes('href="./site.css"')&&html.includes('href="#main"')&&html.includes('id="main"'),"Accessibility shell "+p);
 assert(!/\b(?:onclick|onload|onsubmit)=/i.test(html),"Inline event handlers "+p);
 for(const m of html.matchAll(/\b(?:href|src)=["']([^"']+)["']/g)){
  const href=m[1];
  if(/^(https:\/\/|mailto:|tel:)/.test(href))continue;
  if(href.startsWith("#")){assert(pageIds.get(p).has(href.slice(1)),"Missing hash "+p+href);continue;}
  const url=new URL(href,"https://example.org/"+p);
  const dest=decodeURIComponent(url.pathname).slice(1);
  assert(!dest.includes("..")&&fs.existsSync(path.join(root,dest)),"Missing local route "+p+" "+href);
  if(url.hash&&pageIds.has(dest))assert(pageIds.get(dest).has(url.hash.slice(1)),"Missing anchored route "+href);
  if(href.includes("/assets/"))assetRefs.push(href);
 }
}
const home=read("v2/index.html");
assert.equal((home.match(/data-entry-card\b/g)||[]).length,26);
assert.equal((home.match(/data-subject-card\b/g)||[]).length,25);
assert(!home.includes('id="now"'),"Now must not be a separate homepage section");
assert(read("v2/now.html").includes('id="now-root"'),"Now tile needs its own detail page");
assert(read("v2/now.js").includes("now-2027.json"),"Now must use the dated source dataset");
assert(home.includes('href="/v2/kos/now.html"'),"Missing Now KOS entry tile");
assert(home.includes('href="/v2/kos/kos.html"'),"Missing KOS subject tile");
assert(home.indexOf('href="/v2/kos/energy.html"')<home.indexOf('href="/v2/kos/money.html"'),"Energy must appear before Finance");
assert(!fs.readdirSync(path.join(v2,"read")).some(x=>x.startsWith("issue-")),"Standalone issue files prohibited in summary release");
assert(home.includes("subject-kos.html"),"KOS/Ask Q must remain accessible beside Explore");
assert(home.includes('id="guided-explorer"'),"Missing guided exploration");
assert(home.includes('id="guide-level-4"'),"Four guided levels required");
assert((home.match(/class="tile-question"/g)||[]).length===26,"26 plain-language entry questions required");

const entrySlugs=["now",...catalog.subjects.map(s=>s.slug)];
assert.equal(entrySlugs.length,26);
for(const slug of entrySlugs){
 assert(home.includes('href="/v2/kos/'+slug+'.html"'),"Missing direct KOS tile "+slug);
 const route="v2/kos/"+slug+".html";
 const page=read(route);
 assert(page.includes("<h1>")&&page.includes('id="evidence"')&&page.includes('id="methods"'),"Incomplete clean KOS entry "+slug);
 assert(!/\/(?:twin|issues|report-static|workbench)\.html/.test(page),"Legacy frontend link from KOS page "+slug);
 assert(page.includes('href="/v2/kos/ask.html?q='),"KOS search not reachable from "+slug);
 const expectedTopics=catalog.subjects.find(x=>x.slug===slug)?.subtopics?.length||0;
 assert.equal((page.match(/Ask Q Pueblo about this topic/g)||[]).length,expectedTopics,"Subcategory does not reach KOS search from "+slug);
}
assert(read("v2/kos/index.html").includes("Explore Pueblo subjects"),"KOS browse index missing");
assert(read("v2/kos/sources.html").includes("Where Q Pueblo knowledge comes from"),"Public source boundary guide missing");
assert(read("v2/kos/ask.html").includes("Ask Q Pueblo"),"Answer-first KOS route missing");
assert(read("v2/kos/ask.html").includes("/v2/kos-research-core.js"),"KOS research adapter missing");
assert(read("v2/kos/ask.html").includes("id=\"ask-kos-consent\""),"Public provider query consent missing");
assert(read("v2/kos/ask.html").includes("id=\"ask-kos-paper-consent\""),"Missing separate governed-report consent");
assert(read("v2/kos/ask.html").includes("/v2/kos-paper-ui.js"),"Governed Q report reader not linked");
assert(json("v2/kos/public-search-categories.v1.json").sourceFamilyCount===61,"Missing existing public source-family coverage");
const resources=json('v2/public-resources.v1.json'),canonicalResources=require('../public/data/qp-resource-registry.js').items;
assert.equal(resources.indexedResourceCount,canonicalResources.length,'Curated source count must match canonical registry');
assert(resources.indexedResourceCount>=35,'Original source coverage must remain');
assert.deepEqual(resources.resources,canonicalResources,'Preserve source provenance and evidence states');
assert(json("v2/kos/source-boundaries.v1.json").sourceFamilies.length>=7,"Source registry is incomplete");

const guide=json("v2/kos/search-guide.v1.json");
assert.equal(guide.schema,"qp.v2.guided-search-index.v1");
const entryOutlines=json("v2/entry-stories.v1.json").entries;
assert.equal(entryOutlines.length,26);
assert.equal(guide.counts.tiles,26);
assert.equal(guide.counts.subcategories,176);
assert.equal(guide.counts.featured,10);
assert.equal(guide.counts.secondary,0);

const topics=catalog.subjects.flatMap(s=>s.subtopics.map(topic=>({slug:s.slug,topic})));
assert.equal(guide.counts.subcategories,topics.length);
assert.equal(guide.records.length,26+topics.length+10);
for(const item of guide.records){
 assert(/^\/v2\/[a-zA-Z0-9/_.,?=&#%+-]+$/.test(item.url),"Uncontrolled suggestion URL "+item.url);
 assert(!item.url.includes(".."),"Traversal suggestion");
 if(item.kind==="subcategory"){
  assert(/^\/v2\/kos\/[a-z-]+\.html#topic-[a-z0-9-]+$/.test(item.url),"Bad subcategory target "+item.url);
  const [route,fragment]=item.url.slice(1).split("#");
  assert(read(route).includes('id="'+fragment+'"'),"Subcategory has no anchored content "+item.url);
 }
}
assert(read("v2/search-guide-ui.js").includes("aria-activedescendant"),"Keyboard popup support missing");
assert(read("v2/site.js").includes("search-guide-ui.js")&&read("v2/library.js").includes("search-guide-ui.js"),"Popup not connected to both searches");


for(const m of read("v2/site.css").matchAll(/url\(["']?(\/[^"')]+)["']?\)/g)){
 assert(fs.existsSync(path.join(root,m[1].slice(1))),"Missing CSS asset "+m[1]);assetRefs.push(m[1]);
}
const scripts=read("v2/detail.js")+"\n"+read("v2/site.js")+"\n"+read("v2/now.js")+"\n"+read("v2/search-explorer.js");
assert(!/\b(?:localStorage|sessionStorage|document\.cookie|sendBeacon)\b/.test(scripts),"No private tracking or local persistence");
assert(!/\.innerHTML\b/.test(scripts),"No unsafe dynamic HTML");
assert(!/sk-[a-z0-9]{15,}/i.test(scripts),"No obvious API credentials");
const report={schema:"qp.v2.static-audit.v1",asOf:watch.asOf,
 featureCount:watch.items.length,otherIssues:issues.length-watch.items.length,
 subjectCount:subjects.size,pageRoutes:pages.length,originalSourceURLs:urls.size,
 checkedAssets:assetRefs.length,liveResearchEngine:false,
 externallyVerified:false,published:false};
fs.mkdirSync("release-audit",{recursive:true});
fs.writeFileSync("release-audit/v2-structure.json",JSON.stringify(report,null,2)+"\n");
fs.writeFileSync("release-audit/v2-source-urls.json",JSON.stringify([...urls.values()],null,2)+"\n");
console.log(JSON.stringify(report,null,2));
