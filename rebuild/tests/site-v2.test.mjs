import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL(p,import.meta.url),"utf8");
const data=p=>JSON.parse(read(p));
const watch=data("../../public/v2/now-2027.json");
const subject=data("../../public/v2/subjects.v1.json");
test("Top 10 editorial features retain all 11 issues and linked investigations",()=>{
 assert.equal(watch.items.length,10);
 assert.equal(new Set(watch.items.map(i=>i.slug)).size,10);
 assert.equal(watch.secondaryItems.length,1);
 assert.equal(watch.items.length+watch.secondaryItems.length,11);
 assert.match(watch.ordering,/not measured popularity/i);
 assert.equal(watch.items[0].slug,"public-trust-transition-2027");
 assert.equal(watch.items[1].slug,"regional-jobs-coordination-2027");
 assert(watch.items.some(i=>i.slug==="pueblo-west-infrastructure-2027"));
 assert(watch.items.some(i=>i.slug==="ai-records-transition-2027"));
 assert(watch.secondaryItems.some(i=>i.slug==="ag-overtime-2027"));
 assert(watch.items.every(i=>i.leap?.possiblePaths?.length>=2));
});
test("regional jobs issue explains jurisdictions, lifecycle cost gaps, credible evidence, and positive/negative effects",()=>{
 const x=watch.items[1];
 assert.equal(x.whoDoesWhat.length,10);
 assert(x.sources.length>=7);
 assert(x.story.length>=4);
 assert(x.fragmentationAndTransition.observed.length>=3);
 assert(x.fragmentationAndTransition.possibleNotProven.length>=2);
 assert(x.fragmentationAndTransition.transitionCosts.length>=5);
 assert(x.leap.possiblePaths.length>=3);
 assert(x.leap.possiblePaths.every(p=>p.potentialBenefit&&p.potentialDownside&&p.risk&&p.needs));
 assert(x.relatedWatchKeys.includes("public-trust-transition-2027"));
 assert(!x.story.join(" ").includes("confirmed corruption"));
});
test("ten featured issue impact links distinguish regional scopes and local effects",()=>{
 const accepted=new Set(["CONFIRMED_RULE","CONFIRMED_SCOPE","PROPOSAL","TO_MONITOR"]);
 for(const x of watch.items){
  assert.equal(x.impact.length,6);
  assert.equal(x.impact[0][0],"Federal");
  assert.equal(x.impact[5][0],"Household");
  assert(x.impact.every(p=>accepted.has(p[2])));
  assert(x.sources.every(s=>s.url.startsWith("https://")));
 }
});
test("exactly 25 direct subject guides are available, with governance AI money water first",()=>{
 assert.equal(subject.subjects.length,25);
 assert.deepEqual(subject.subjects.slice(0,4).map(s=>s.slug),["governance","ai","money","water"]);
 assert(subject.subjects.find(x=>x.slug==="economy").subtopics.some(x=>/coordination/i.test(x)));
});
test("review preview includes ten featured reports and all 26 visible entrances",()=>{
 const home=read("../../public/v2/index.html");
 assert.equal((home.match(/class="change-card"/g)||[]).length,0);
 assert(home.includes('href="/v2/kos/now.html"'));
 assert(read("../../public/v2/now.html").includes('id="now-root"'));
 assert(read("../../public/v2/now.js").includes('"./now-2027.json"'));
 assert.equal((home.match(/data-entry-card/g)||[]).length,26);
 assert.equal((home.match(/data-subject-card/g)||[]).length,25);
 assert(watch.items.some(i=>i.slug==="regional-jobs-coordination-2027"));
 assert(watch.items.some(i=>i.slug==="ai-records-transition-2027"));
 assert(home.includes('href="/v2/kos/economy.html"'));
 assert(home.includes('href="/v2/kos/kos.html"'));
 assert(home.indexOf('href="/v2/kos/energy.html"')<home.indexOf('href="/v2/kos/money.html"'));
 assert.equal(subject.subjects.reduce((n,s)=>n+s.subtopics.length,0),176);
 const detail=read("../../public/v2/detail.js");
 assert(detail.includes("whoDoesWhat"));
 assert(detail.includes("LEAP: practical options and future choices"));
 assert(detail.includes("What needs to be followed"));
 assert(!detail.includes(".innerHTML"));
});
test("no old homepage assets or private research engine details are exposed in preview",()=>{
 const home=read("../../public/v2/index.html");
 assert(home.includes("/assets/pueblo-mark.webp"));
 assert(home.includes("./site.css"));
 assert(!home.includes("memoryPointers"));
 assert(!home.includes("adapters:"));
 assert(read("../../public/v2/issue.html").includes("./detail.js"));
 assert(read("../../public/v2/subject.html").includes("./detail.js"));
 assert(read("../../public/v2/detail.js").includes("Legacy Learning, Quilt and questions to explore"));
 assert(read("../../public/v2/site.js").includes("data-entry-card"));
});

test("Agricultural overtime is reached through Agriculture, not the featured Now tile",()=>{
 const issue=watch.secondaryItems.find(i=>i.slug==="ag-overtime-2027");
 assert(issue&&issue.subjects.includes("agriculture"));
 assert(!watch.items.some(i=>i.slug===issue.slug));
 assert(!read("../../public/v2/now.js").includes("data.secondaryItems?.length"));
 assert(!read("../../public/v2/kos/now.html").includes("issue-ag-overtime-2027.html"));
 assert(read("../../public/v2/kos/agriculture.html").includes("/v2/read/issue-ag-overtime-2027.html"));
 assert(read("../../public/v2/read/subject-agriculture.html").includes("/v2/read/issue-ag-overtime-2027.html"));
});
