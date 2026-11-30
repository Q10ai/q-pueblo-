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


function checkVisual(api){
 let count=0;const ok=x=>{if(!x)throw Error("check "+count);count++};const bad=f=>{let rejected=false;try{f()}catch{rejected=true}ok(rejected)};
 const base={domain:"water",zone:"all",period:0,growth:10,loss:20,conservation:10};
 const m=api.model(base);ok(m.rows.length===15);ok(m.current.length===3);ok(m.timeline.length===5);ok(m.classification==="SIMULATED_SYNTHETIC");ok(m.publicationAuthorized===false);
 ok(m.totals.unmet>Math.max(0,m.totals.alternative-m.totals.supply));
 ok(api.model({...base,zone:"1"}).rows.length===5);bad(()=>api.model({...base,loss:NaN}));bad(()=>api.model({...base,period:5}));bad(()=>api.model({...base,domain:"__proto__"}));bad(()=>api.model({...base,zone:"other"}));bad(()=>api.model({...base,growth:-1}));
 for(const v of api.views.filter(x=>x!=="table")){const svg=api.render(m,v);ok(svg.startsWith("<svg"));ok(svg.includes("SIMULATED / SYNTHETIC"));ok(!/NaN|Infinity/.test(svg));}
 ok(api.csv(m).trim().split("\n").length===16);ok(api.spec(m).data.values.length===15);ok(api.report(m).includes("default-src 'none'"));ok(api.report(m).match(/<svg /g).length===6);ok(api.table(m).includes("Exact modeled values"));ok(api.render(m,"flow").includes("supply = served + spare"));
 let seed=2345678;const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<1000;i++){const p={...base,domain:["water","energy","services"][i%3],zone:["all","0","1","2"][i%4],period:i%5,growth:rand()*50,loss:rand()*50,conservation:rand()*50},r=api.model(p);
  for(const row of r.rows){ok(Math.abs(row.served+row.spare-row.supply)<1e-9);ok(Math.abs(row.served+row.unmet-row.alternative)<1e-9);ok(row.unmet<=row.baselineUnmet+1e-9);}
  ok(Math.abs(r.current.reduce((s,x)=>s+x.unmet,0)-r.totals.unmet)<1e-9);ok(r.timeline[r.parameters.period].unmet===r.totals.unmet);ok(JSON.stringify(r)===JSON.stringify(api.model(p)));
 }
 return {assertions:count,seededCases:1000,failures:0};
}


test("linked model representations and exports",()=>{assert.deepEqual(checkVisual(api.atlasVisual),{assertions:25536,seededCases:1000,failures:0});
const visualHtml=fs.readFileSync(new URL("../../public/v2/maps.html",import.meta.url),"utf8");
for(const id of ["atlas-visual-model","av-domain","av-zone","av-period","av-view","av-format","av-export","av-table","av-canvas"])assert.equal(visualHtml.split('id="'+id+'"').length-1,1);
assert.ok(visualHtml.includes('not measured regional conditions'));});

function checkResearch(api){
 let n=0;const ok=x=>{if(!x)throw Error("test "+n);n++};const reject=f=>{let bad=false;try{f()}catch{bad=true}ok(bad);};
 const x=api.template(),d=api.validate(x),m=api.select(d,"all","2025");
 ok(d.classification==="USER_SUPPLIED_UNVERIFIED");ok(d.observations.length===6);ok(m.current[0].value===null);ok(!m.publicationAuthorized);ok(api.select(d,"a","2024").rows.length===3);
 reject(()=>api.validate({...x,observations:[x.observations[0],x.observations[0]]}));reject(()=>api.validate({...x,periods:["2024","2024"]}));reject(()=>api.validate({...x,periods:["2024","2024-01-01"]}));reject(()=>api.validate({...x,periods:["2024-02-31"]}));reject(()=>api.validate({...x,source:""}));reject(()=>api.validate({...x,rights:"UNKNOWN"}));reject(()=>api.validate({...x,observations:[{entity:"a",period:"2024",value:NaN}]}));reject(()=>api.select(d,"bad","2025"));
 const clean=api.validate({...x,source:"=1+2",concept:"<script>alert(1)</script>",entities:[{id:"a",label:"<img onerror=alert(1)>"},{id:"b",label:"B"}]});const s=api.select(clean,"all","2025");
 ok(!api.svg(s,"comparison").includes("<script>"));ok(!api.table(s).includes("<img "));ok(api.csv(s).includes("\"'=1+2\""));
 for(const v of ["comparison","timeline","matrix"]){const chart=api.svg(m,v);ok(chart.includes("USER SUPPLIED / UNVERIFIED"));ok(!/NaN|Infinity/.test(chart));}
 ok(api.table(m).includes("Unknown"));ok(api.csv(m).trim().split("\n").length===7);
 const missing=api.select(api.validate({...x,observations:[]}),"all","2024");ok(missing.current.every(r=>r.value===null));ok(api.svg(missing,"timeline").includes("All selected observations are unknown"));
 return{assertions:n,failures:0};
}


test("local research data validation and unknown values",()=>{assert.deepEqual(checkResearch(api.atlasResearchData),{assertions:26,failures:0});});
