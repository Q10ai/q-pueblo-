// Deterministic, read-only v2 publication-readiness inventory.
// This is NOT a live web-source verification, a legal finding or permission to deploy.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const base=path.resolve("public/v2"),dir=path.resolve("release-audit");
const load=name=>JSON.parse(fs.readFileSync(path.join(base,name),"utf8"));
const levels=load("explore-levels.v1.json"),stories=load("entry-stories.v1.json").entries;
const subjects=load("subjects.v1.json").subjects,watch=load("now-2027.json");
const issues=[...(watch.items||[]),...(watch.secondaryItems||[])];
const ids=new Set(issues.map(x=>x.slug));
const subjectIDs=new Set(subjects.map(x=>x.slug));
const visible=new Set(["now",...subjects.map(x=>x.slug)]);
const selected=levels.groups.flatMap(g=>g.slugs);
assert.equal(subjects.length,25);
assert.equal(visible.size,26);
assert.equal(stories.length,26);
assert.equal(issues.length,11);
assert.equal(watch.items.length,10);
assert.equal(watch.secondaryItems.length,1);
assert.equal(selected.length,26);
assert.equal(new Set(selected).size,26);
assert.deepEqual(new Set(selected),visible);
assert.deepEqual(stories.map(s=>s.slug),["now","governance","ai","energy","money",...subjects.map(s=>s.slug).filter(s=>!["governance","ai","energy","money"].includes(s))]);
for(const s of subjects){
 assert(s.title && s.description && s.overview && s.subtopics.length>=4,"Subject guide incomplete: "+s.slug);
 assert(new Set(s.subtopics).size===s.subtopics.length,"Duplicate topics: "+s.slug);
 assert(s.related.every(slug=>subjectIDs.has(slug)),"Broken subject crosswalk: "+s.slug);
}
const iso=/^\d{4}-\d{2}-\d{2}$/;
const strictDate=text=>iso.test(text) && Number.isFinite(Date.parse(text+"T00:00:00Z"));
const latest=process.env.QP_REVIEW_DATE||new Date().toISOString().slice(0,10);
if(!strictDate(latest))throw Error("Invalid QP_REVIEW_DATE");
const sourceURLs=new Set(),queue=[];
for(const issue of issues){
 assert(issue.title&&issue.lead&&issue.stateLabel&&issue.slug&&issue.provenance,"Missing core provenance: "+issue.slug);
 assert(strictDate(issue.asOf)&&strictDate(issue.reviewDue),"Invalid source/review date: "+issue.slug);
 assert(issue.asOf<=issue.reviewDue,"Review date before edition: "+issue.slug);
 assert(issue.asOf<=latest,"Future-dated source edition: "+issue.slug);
 assert(issue.subjects.every(s=>subjectIDs.has(s)),"Unresolved subject link: "+issue.slug);
 assert(issue.relatedWatchKeys.every(s=>ids.has(s)),"Unresolved issue relationship: "+issue.slug);
 assert(issue.sources.length>0,"No source link: "+issue.slug);
 for(const src of issue.sources){
  const url=new URL(src.url);
  assert(url.protocol==="https:" && !url.username && !url.password && src.title && src.publisher,"Bad source entry: "+issue.slug);
  sourceURLs.add(url.href);
 }
 const current=issue.reviewDue<latest?"review_overdue":issue.reviewDue===latest?"review_due_today":"review_scheduled";
 queue.push({slug:issue.slug,title:issue.title,asOf:issue.asOf,reviewDue:issue.reviewDue,status:current,sourceLinks:issue.sources.length,priority:current==="review_overdue"?"P0":current==="review_due_today"?"P1":"P2",nextAction:"Reopen the original source(s); compare dated claims, official procedural stage and outcomes; submit changes for human editorial review"});
}
for(const entry of stories){
 assert(entry.order>=1 && entry.question.endsWith("?") && entry.story.length>45,"Invalid reader entrance: "+entry.slug);
 assert(entry.visualNature==="illustration, not documentary photo","Artwork evidence mislabel: "+entry.slug);
}
queue.sort((a,b)=>a.reviewDue.localeCompare(b.reviewDue)||a.slug.localeCompare(b.slug));
const overdue=queue.filter(x=>x.status==="review_overdue").length;
const report={
 schema:"qp.v2.release-readiness.v1",asOf:latest,
 architecture:{entrances:26,groups:levels.groups.length,subjects:25,featured:watch.items.length,otherIssues:issues.length-watch.items.length,linkedSourceURLs:sourceURLs.size,structuralCrosswalks:"PASS",illustrationProvenance:"DECLARED"},
 editorial:{sourceVerification:"NOT_INDEPENDENTLY_VERIFIED",legalAndFairnessReview:"REQUIRES_HUMAN",correctionsAndArchive:"REQUIRES_EDITORIAL_OPERATION",sourceReviewOverdue:overdue},
 operations:{liveRetrieval:"NOT_OPERATIONAL",autoPublication:"DISABLED",externalExpertReview:"NOT_OPERATIONAL",cloudDeploy:"NOT_VERIFIED_BY_THIS_SCRIPT",browserAccessibility:"CHECK_ACTIONS_RUN"},
 verdict:"BUILD_CANDIDATE_ONLY",
 releaseGates:["All required CI and browser checks green at exact commit","Human reviewers recheck time-sensitive cited claims and source versions","Independent legal, privacy, security and editorial sign-off for contentious matters","Production deployment and URL readback against the intended commit","Documented rollback and named human release authority"]
};
fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(path.join(dir,"v2-review-queue.json"),JSON.stringify({schema:"qp.v2.review-queue.v1",asOf:latest,queue},null,2)+"\n");
fs.writeFileSync(path.join(dir,"v2-readiness.json"),JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify({result:report.verdict,entrances:26,issues:11,uniqueSources:sourceURLs.size,overdue,soonestReviewDue:queue[0]?.reviewDue},null,2));
