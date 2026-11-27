import * as api from "../../public/v2/atlas-research.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
import {test} from "node:test";
function verifyAtlas(api){
 const {layer,compatibility,allocate,pureNash,water}=api;
 let checks=0;const ok=(p)=>{if(!p)throw Error("test "+checks);checks++};const reject=f=>{let threw=false;try{f()}catch{threw=true}ok(threw)};
 const a={id:"a",version:"v1",sourceId:"fixture",concept:"population",units:"people",period:"2020",boundary:"old",classification:"ILLUSTRATIVE",rights:"PUBLIC_REUSE"},b={...a,id:"b",boundary:"new"};
 const base={source:a,target:b,rows:[{id:"x",kind:"COUNT",value:100}],edges:[{from:"x",to:"p",weight:.6},{from:"x",to:"q",weight:.3}],method:"AREA",weightSourceId:"fixture-weights"};
 let v=allocate(base);ok(v.values[0].value===60);ok(v.values[1].value===30);ok(Math.abs(v.unallocated-10)<1e-9);ok(v.classification==="ILLUSTRATIVE");ok(!v.geometryVerified&&!v.publicationAuthorized);ok(v.uncertainty==="UNKNOWN");
 ok(!compatibility(a,b).compatible);ok(compatibility(a,a).compatible);ok(!compatibility(a,a).identityEstablished);
 reject(()=>layer({...a,rights:"yes"}));reject(()=>allocate({...base,target:{...b,period:"2021"}}));reject(()=>allocate({...base,target:{...b,units:"dollars"}}));reject(()=>allocate({...base,target:{...b,rights:"RESTRICTED"}}));reject(()=>allocate({...base,weightSourceId:""}));
 reject(()=>allocate({...base,edges:[...base.edges,base.edges[0]]}));reject(()=>allocate({...base,edges:[{from:"x",to:"p",weight:.8},{from:"x",to:"q",weight:.5}]}));reject(()=>allocate({...base,edges:[{from:"x",to:"p",weight:NaN}]}));reject(()=>allocate({...base,rows:[{id:"x",kind:"RATE",value:10}]}));reject(()=>allocate({...base,rows:[{id:"x",kind:"COUNT",value:-1}]}));reject(()=>allocate({...base,source:{...a,classification:"UNKNOWN"}}));
 ok(allocate({...base,edges:[]}).unallocated===100);ok(allocate({...base,rows:[{id:"x",kind:"COUNT",value:0}]}).original===0);
 ok(JSON.stringify(pureNash([[3,0],[5,1]],[[3,5],[0,1]]).equilibria)==="[[1,1]]");ok(pureNash([[1,-1],[-1,1]],[[-1,1],[1,-1]]).equilibria.length===0);reject(()=>pureNash([[NaN]],[[0]]));reject(()=>pureNash([Array(1)],[[0]]));reject(()=>allocate({...base,edges:[null]}));reject(()=>pureNash([[0]],[[0,1]]));
 ok(Math.abs(water({supply:100,demand:90,growth:.15,loss:.2,conservation:.1}).balance+13.15)<1e-9);reject(()=>water({supply:100,demand:90,growth:.15,loss:2,conservation:.1}));
 let seed=8675309;const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<2000;i++){
  const p=rand(),q=rand()*(1-p),x=rand()*1e6,y=rand()*1e6;
  const input={...base,rows:[{id:"x",kind:"COUNT",value:x},{id:"y",kind:"COUNT",value:y}],edges:[{from:"x",to:"p",weight:p},{from:"x",to:"q",weight:q},{from:"y",to:"p",weight:.5}]};
  const one=allocate(input),two=allocate({...input,rows:[...input.rows].reverse(),edges:[...input.edges].reverse()});
  ok(Math.abs(one.original-one.allocated-one.unallocated)<1e-7);ok(JSON.stringify(one)===JSON.stringify(two));
 }
 return {assertions:checks,seededCases:2000,failures:0};
}
test("inherited reference and 2,000 seeded cases",()=>assert.deepEqual(verifyAtlas(api),{assertions:4030,seededCases:2000,failures:0}));
test("professional source picker and overlay editor preserved",()=>{
 const html=fs.readFileSync(new URL("../../public/v2/maps.html",import.meta.url),"utf8");
 const picker=html.match(/<select id="ar-source">([\s\S]*?)<\/select>/)?.[1]||"";
 assert.equal((picker.match(/<option /g)||[]).length,62);
 for(const id of ["atlas-research","ar-search","ar-pick","ar-result","atlas-studio","atlas-sandbox"])assert.ok(html.includes('id="'+id+'"'));
 const editor=fs.readFileSync(new URL("../../public/v2/atlas-studio.js",import.meta.url),"utf8");
 assert.ok(editor.includes("Move backward")&&editor.includes("Move forward")&&editor.includes("local.splice(i,1)"));
});
