import assert from "node:assert/strict";
import {rollup,compare,tokenCost,facilityEnergy} from "./task-resource-cost.js";
const make=(n,id="local",evidence="scenario")=>({dimension:"electricity",value:n,allocationId:id,source:"example only",scope:"operating electricity for stage",evidence});
const route=(records,gates={quality:true,truth:true,safety:true,authority:true})=>({functionalUnit:"accepted flyer",boundary:"operating task",acceptedOutputs:1,requiredOutputs:1,gates,stages:[{id:"design",records}]});
const a=rollup(route([make(.12)])), b=rollup(route([make(.0158)]));
assert.ok(Math.abs(compare(a,b).dimensions.electricity.delta+.1042)<1e-12);
assert.equal(a.metrics.water_consumption.total,null);
assert.equal(rollup(route([make(.12)],{quality:false,truth:true,safety:true,authority:true})).metrics.electricity.perAcceptedOutput,null);
assert.ok(Math.abs(tokenCost({input_uncached:10000,input_cached:2000,output:3000},{input_uncached:2,input_cached:.2,output:8}).total-.0444)<1e-12);
assert.equal(tokenCost({input_uncached:10000,input_cached:0,output:3000},{input_uncached:2,input_cached:null,output:null}).total,null);
assert.ok(Math.abs(facilityEnergy(3,1.2)-3.6)<1e-12);
assert.throws(()=>rollup(route([make(.12),make(.12)])),/Duplicate/);
assert.throws(()=>compare(a,{...b,functionalUnit:"accepted video"}),/Non-equivalent/);
const partial=rollup({...route([make(.12)]),stages:[{id:"design",records:[make(.12)]},{id:"review",records:[]}]});
assert.equal(partial.metrics.electricity.knownSubtotal,.12);assert.equal(partial.metrics.electricity.total,null);
console.log("PASS 9 reference cases");

const E=(v,id="meter",lo=v,hi=v)=>({...make(v,id),lower:lo,upper:hi});
const dim=(x,y)=>compare(rollup(route(x)),rollup(route(y))).dimensions.electricity;
assert.equal(dim([E(10,"a",5,15)],[E(8,"b",6,12)]).status,"overlap_or_touch");
assert.equal(dim([E(10,"a",9,11)],[E(3,"b",2,4)]).status,"B_lower");
assert.equal(dim([E(4,"a",3,5)],[E(6,"b",5,7)]).status,"overlap_or_touch");
assert.equal(dim([E(0)],[E(0)]).status,"exact_tie");
assert.equal(dim([E(.1,"a"),E(.2,"b")],[E(.3)]).status,"within_numeric_tolerance");
assert.throws(()=>tokenCost({input_uncached:.5,input_cached:0,output:0},{input_uncached:1,input_cached:0,output:0}),/Invalid usage/);
assert.throws(()=>facilityEnergy(1e15,2),/supported range/);
assert.throws(()=>rollup(route([E(1e15,"a"),E(1e15,"b")])),/supported range/);
assert.throws(()=>rollup(route([E(1," a")])),/Allocation/);
assert.throws(()=>rollup(route([{...make(null,"x","unknown"),upper:1}])),/Unknown/);
assert.throws(()=>rollup(route([{...make(0,"x","not_applicable"),upper:1}])),/exact zero/);
assert.throws(()=>rollup(route([{...make(.1),dimension:"output"}])),/Invalid value/);
assert.equal(compare(a,rollup(route([E(.001)],{quality:true,truth:false,safety:true,authority:true}))).dimensions.electricity.status,"not_comparable");
assert.equal(rollup({...route([E(1)]),acceptedOutputs:0}).metrics.electricity.perAcceptedOutput,null);
let state=20261209;const rnd=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};const n=()=>Math.floor(rnd()*100000);
let cases=0,overlap=0,holds=0;
for(let i=0;i<12000;i++){
 const x=n(),y=n(),u=n(),v=n(),aLo=Math.min(x,u),aHi=Math.max(x,u),bLo=Math.min(y,v),bHi=Math.max(y,v);
 const ar=E((aLo+aHi)/2,"a",aLo,aHi),br=E((bLo+bHi)/2,"b",bLo,bHi);
 const aCount=1+Math.floor(rnd()*10),bCount=1+Math.floor(rnd()*10);
 const aGate=rnd()>.2,bGate=rnd()>.2;
 const gates=q=>({quality:q,truth:true,safety:true,authority:true});
 const aa=rollup({...route([ar],gates(aGate)),acceptedOutputs:aCount}),bb=rollup({...route([br],gates(bGate)),acceptedOutputs:bCount});
 const result=compare(aa,bb).dimensions.electricity;
 const low=bLo/bCount-aHi/aCount,high=bHi/bCount-aLo/aCount;
 const expected=!aGate||!bGate?"not_comparable":high<0?"B_lower":low>0?"A_lower":low===0&&high===0?"exact_tie":"overlap_or_touch";
 assert.equal(result.status,expected);
 if(expected==="not_comparable") {holds++;assert.equal(result.delta,null)}
 else {assert.ok(Math.abs(result.deltaInterval[0]-low)<1e-9);assert.ok(Math.abs(result.deltaInterval[1]-high)<1e-9);}
 if(expected==="overlap_or_touch")overlap++;
 const reverse=compare(bb,aa).dimensions.electricity;assert.equal(reverse.status,expected==="A_lower"?"B_lower":expected==="B_lower"?"A_lower":expected);
 cases++;
 const input=n(),cached=n(),output=n();const rate1=n()/1000,rate2=n()/1000,rate3=n()/1000;
 const actual=tokenCost({input_uncached:input,input_cached:cached,output},{input_uncached:rate1,input_cached:rate2,output:rate3});
 assert.ok(Math.abs(actual.total-(input*rate1+cached*rate2+output*rate3)/1e6)<1e-8);
 cases++;
}
console.log(JSON.stringify({seed:20261209,simulationCases:cases,intervalOverlap:overlap,gateHolds:holds,encodedOracleMismatches:0,deterministicReferenceCases:23}));
