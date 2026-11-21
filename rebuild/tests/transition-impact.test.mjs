import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createKOSContext} from "../src/kos/index.mjs";
import {analyzeTransition} from "../src/kos/transition-impact.mjs";
const load=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),"utf8"));
const base=load("../fixtures/synthetic-water.json");
const copy=x=>JSON.parse(JSON.stringify(x));
const core=()=>createKOSContext(base).breakdown;
const barrier=()=>({id:"qp:barrier:example-legacy",category:"fragmented-records",
  status:"DOCUMENTED",description:"The fictional public records exist in separate formats.",
  humanEffect:"The fictional records require additional staff time to compare.",
  visibility:"PUBLIC",disclosure:"PUBLIC_CONTEXT_ALLOWED",
  claimIds:["qp:claim:demo-early"],sourceIds:["qp:source:demo-one"]});
const cost=(stage="ACTUAL",id="qp:transition-cost:example-one")=>({
 id,category:"training",stage,year:2027,min:10,max:20,unit:"HOURS",
 scope:"Staff time in the fictional transition exercise.",visibility:"PUBLIC",
 disclosure:"PUBLIC_CONTEXT_ALLOWED",sourceIds:["qp:source:demo-one"],
 claimIds:stage==="SCENARIO"?[]:["qp:claim:demo-early"],costGroup:"example-training"
});
test("transition model is a KOS-wide read-only, non-public research layer",()=>{
 const all=createKOSContext(base);
 assert.equal(all.internalOnly.transition.schema,"qp.kos.transition-impact.v1");
 assert.equal(all.internalOnly.transition.status,"PROVISIONAL_INTERNAL_ONLY");
 assert.equal(all.internalOnly.transition.boundaries.publication,false);
 assert.equal(all.internalOnly.transition.boundaries.personalProfiling,false);
 assert(!JSON.stringify(all.production).includes("transition-impact"));
});
test("documented fragmentation retains explicit original claim and source IDs",()=>{
 const a=analyzeTransition(core(),{barriers:[barrier()]});
 assert.equal(a.barriers.length,1);
 assert.deepEqual(a.barriers[0].claimIds,["qp:claim:demo-early"]);
 assert.deepEqual(a.barriers[0].sourceIds,["qp:source:demo-one"]);
});
test("public concern is not invented proof of deliberate obstruction",()=>{
 const b={...barrier(),id:"qp:barrier:example-obstruction",
  category:"documented-obstruction",status:"SOURCE_REPORTED"};
 const a=analyzeTransition(core(),{barriers:[b]});
 assert.equal(a.barriers.length,0);
 assert.equal(a.rejected.barriers,1);
});
test("private inputs and unverified monetary claims are excluded",()=>{
 const hidden={...barrier(),visibility:"PRIVATE"};
 const noSource={...cost(),id:"qp:transition-cost:without-source",sourceIds:["qp:source:nonexistent"]};
 const out=analyzeTransition(core(),{barriers:[hidden],costs:[noSource]});
 assert.equal(out.barriers.length,0);assert.equal(out.costs.length,0);
});
test("actual costs, proposed costs and scenario estimates are not summed together",()=>{
 const a=analyzeTransition(core(),{costs:[
  cost("ACTUAL"),
  {...cost("PROPOSED","qp:transition-cost:example-two"),min:15,max:30},
  {...cost("SCENARIO","qp:transition-cost:example-three"),min:3,max:9,claimIds:[]}
 ]});
 assert.equal(a.costTotals.length,3);
 assert(a.costTotals.every(x=>x.unit==="HOURS"));
 assert(a.costTotals.some(x=>x.stage==="SCENARIO"&&x.min===3));
 assert(a.costTotals.some(x=>x.stage==="ACTUAL"&&x.min===10));
 assert.equal(a.weighting.status,"NONE_NO_HIDDEN_SCORE");
});
test("cost-group de-duplication and different units preserve true measurement",()=>{
 const a=analyzeTransition(core(),{costs:[
  cost(),
  {...cost(),id:"qp:transition-cost:repeat"},
  {...cost(),id:"qp:transition-cost:different-unit",unit:"USD",min:100,max:200}
 ]});
 assert.equal(a.rejected.overlaps,1);
 assert.equal(a.costTotals.length,2);
});
test("invalid or absent decision weights do not create an AI truth ranking",()=>{
 const invalid=analyzeTransition(core(),{weights:[
  {category:"trust",weight:70,rationale:"Protect community access and trust.",
   owner:"Fictional accountable decision maker."}
 ]});
 assert.equal(invalid.weighting.status,"INVALID_REJECTED");
 const valid=analyzeTransition(core(),{weights:[
  {category:"trust",weight:60,rationale:"The public needs a documented way to check decisions.",owner:"Fictional project board."},
  {category:"learning-time",weight:40,rationale:"Staff need the time to learn new workflows.",owner:"Fictional project board."}
 ]});
 assert.equal(valid.weighting.status,"DECLARED_PREFERENCES_NOT_FACTS");
 assert.equal(valid.weighting.weights.length,2);
});
test("unknown costs stay unknown rather than becoming a zero-cost claim",()=>{
 const a=analyzeTransition(core());
 assert.equal(a.costTotals.length,0);
 assert.match(a.boundaries.missing,/unknown, not zero/);
});
