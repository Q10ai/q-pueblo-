import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=name=>readFileSync(new URL("../../public/v2/"+name,import.meta.url),"utf8");
const parse=name=>JSON.parse(read(name));
const levels=parse("explore-levels.v1.json");
const stories=parse("entry-stories.v1.json").entries;
const subjects=parse("subjects.v1.json").subjects;
const watch=parse("now-2027.json");
const issues=[...watch.items,...watch.secondaryItems];
const html=read("index.html");
const guided=read("search-explorer.js");
const detail=read("detail.js");
const subjectsBySlug=new Map(subjects.map(s=>[s.slug,s]));
const allEntries=new Set(["now",...subjects.map(s=>s.slug)]);

test("seven guided areas partition exactly 26 visible entry points",()=>{
 assert.equal(levels.groups.length,7);
 const slugs=levels.groups.flatMap(g=>g.slugs);
 assert.equal(slugs.length,26);
 assert.deepEqual(new Set(slugs),allEntries);
 assert.equal(new Set(slugs).size,26);
 assert.equal(new Set(levels.groups.map(g=>g.id)).size,7);
 assert.equal(stories.length,26);
 assert.deepEqual(stories.map(s=>s.slug),["ai","now","governance","energy","money",...subjects.map(s=>s.slug).filter(s=>!["governance","ai","energy","money"].includes(s))]);
 assert.equal((html.match(/data-entry-card\b/g)||[]).length,26);
 assert(!html.includes('id="now"'));
 assert(html.indexOf('class="featured-entry"')<html.indexOf('class="subject-grid"'));
 assert(html.indexOf('href="/v2/kos/ai.html"')<html.indexOf('href="/v2/kos/now.html"'));
 assert(html.indexOf('href="/v2/kos/now.html"')<html.indexOf('href="/v2/kos/governance.html"'));
});

test("each entry starts with a short question and a Pueblo-grounded story",()=>{
 for(const [i,e] of stories.entries()){
  assert.equal(e.order,i+1);
  assert(e.question.endsWith("?"),e.slug+" missing question");
  assert(e.question.split(/\s+/).length<=12,e.slug+" long question");
  assert(e.story.split(/\s+/).length<=48,e.slug+" long story");
  assert(e.story.length>=45,e.slug+" sparse story");
  assert(/Pueblo|Colorado|Arkansas/i.test(e.visualAnchor),e.slug+" lacks local visual anchor");
  assert.equal(e.visualNature,"illustration, not documentary photo");
  if(e.slug!=="now")assert(subjectsBySlug.has(e.slug));
 }
 assert.equal((html.match(/class="tile-question"/g)||[]).length,26);
 assert(html.includes('src="/assets/pueblo-riverwalk-hero.webp"'));
 assert(html.includes("Search Pueblo stories"));
});

test("the four guidance levels expose real topic and issue destinations",()=>{
 for(const name of ["guide-level-1","guide-level-2","guide-level-3","guide-level-4","guide-areas","guide-subjects","guide-topics","guide-views"])
  assert(html.includes('id="'+name+'"'),"Missing guided control "+name);
 for(const name of ["explore-levels.v1.json","subjects.v1.json","now-2027.json","entry-stories.v1.json"])
  assert(guided.includes(name),"Missing original data "+name);
 for(const name of ["sources","people","story","impacts","learning","options","follow","topics","issues","related"])
  assert(detail.includes(':"'+name+'"')||detail.includes('"'+name+'"'),"Missing deep link "+name);
 assert(guided.includes("encodeURIComponent(topic)"));
 assert(guided.includes("topics inside")===false,"Invented count label");
 assert(detail.includes('(subject.subtopics||[]).includes(picked)'),"Unknown topic needs to fail closed");
});

test("all related issues and subject topic paths resolve in the saved evidence inventory",()=>{
 const ids=new Set(issues.map(i=>i.slug));
 assert.equal(ids.size,issues.length);
 assert.equal(issues.length,10);
 for(const s of subjects){
  assert(s.slug!=="now");
  assert(s.subtopics.length>=4);
  assert.equal(new Set(s.subtopics).size,s.subtopics.length);
  assert(s.related.every(k=>subjectsBySlug.has(k)),"Missing related subject for "+s.slug);
 }
 for(const i of issues){
  assert(i.subjects.every(s=>subjectsBySlug.has(s)),"Missing subject for "+i.slug);
  assert((i.relatedWatchKeys||[]).every(s=>ids.has(s)),"Broken connected issue "+i.slug);
  assert(i.sources?.length>0,"Source records missing for "+i.slug);
 }
 assert(html.includes('href="/v2/kos/kos.html"'),"Keep the full KOS research guide accessible");
});

test("local guided search has a safe offline fallback and no local tracking",()=>{
 const scripts=[read("site.js"),guided,detail,read("now.js")].join("\n");
 assert(!/\.innerHTML\s*=/.test(scripts));
 assert(!/\b(?:localStorage|sessionStorage|document\.cookie|sendBeacon)\b/.test(scripts));
 assert(guided.includes("Guided browsing is unavailable"));
 assert(read("site.js").includes("nearby("),"Search should forgive common spelling mistakes");
});
