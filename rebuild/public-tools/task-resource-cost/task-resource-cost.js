// Q10 EE_INTEL Task Resource Cost reference v0.2; local, non-operational.
const units=Object.freeze({"electricity":"kWh","water_consumption":"L","water_withdrawal":"L","operating_carbon":"kgCO2e","embodied_carbon":"kgCO2e","direct_cost":"USD","time_value":"USD","human_work":"h","elapsed_time":"h","gpu_time":"h","cpu_time":"h","input_uncached":"tokens","input_cached":"tokens","output":"tokens","reasoning_reported":"tokens","tool_calls":"count","image_generations":"count","video_seconds":"s","audio_seconds":"s","storage":"GB-month","network":"GB","materials":"kg","travel":"km","rework":"count"});
const VERSION="0.2";
const discrete=new Set(["input_uncached","input_cached","output","reasoning_reported","tool_calls","image_generations","rework"]);
const evidenceClasses=["measured","provider_reported","modeled","scenario","not_applicable","unknown"];

function nonnegative(x){return typeof x==="number"&&Number.isFinite(x)&&x>=0&&x<=1e15}

function invariant(ok,message){if(!ok)throw new Error(message)}

function count(x){return nonnegative(x)&&Number.isSafeInteger(x)}
function checked(x,message){invariant(nonnegative(x),message);return x}
function requiredText(x){return typeof x==="string"&&x.trim().length>0&&x.length<=500}

function tokenCost(usage,rates){const keys=["input_uncached","input_cached","output"];let partial=0;const missing=[];for(const k of keys){const v=usage[k],r=rates[k];invariant(v===null||count(v),"Invalid usage "+k);invariant(r===null||nonnegative(r),"Invalid rate "+k);if(v===0)continue;if(v===null||r===null){missing.push(k);continue}partial=checked(partial+v*r/1e6,"Token charge exceeds supported range");}return {currency:"USD",knownSubtotal:partial,total:missing.length?null:partial,missing,reasoningPolicy:"Output tokens must include reasoning billed as output; normalize provider fields before use. No extra reasoning-token charge is added."}}

function facilityEnergy(itKwh,pue){invariant(nonnegative(itKwh)&&nonnegative(pue)&&pue>=1,"Invalid IT energy/PUE");return checked(itKwh*pue,"Facility energy exceeds supported range")}

function rollup(route){
 invariant(requiredText(route.functionalUnit)&&requiredText(route.boundary),"Functional unit and accounting boundary required");invariant(Number.isSafeInteger(route.acceptedOutputs)&&route.acceptedOutputs>=0,"Invalid accepted output count");invariant(Number.isSafeInteger(route.requiredOutputs)&&route.requiredOutputs>0,"Invalid target count");invariant(Array.isArray(route.stages)&&route.stages.length>0&&route.stages.length<=10000,"One to 10,000 stages required");
 let recordCount=0;const stageIds=new Set(),allocations=new Set(),metrics={};for(const d of Object.keys(units))metrics[d]={unit:units[d],knownSubtotal:0,lower:0,upper:0,missingStages:[],evidence:[]};
 for(const stage of route.stages){invariant(requiredText(stage.id)&&stage.id===stage.id.trim()&&!stageIds.has(stage.id),"Duplicate or invalid stage id");stageIds.add(stage.id);invariant(Array.isArray(stage.records)&&stage.records.length<=10000,"Stage records required; at most 10,000 per stage");recordCount+=stage.records.length;invariant(recordCount<=100000,"Too many task records");const known=new Set(),missing=new Set();
 for(const r of stage.records){invariant(Object.hasOwn(units,r.dimension),"Unknown dimension");invariant(requiredText(r.allocationId)&&r.allocationId===r.allocationId.trim()&&requiredText(r.source)&&requiredText(r.scope),"Allocation, provenance and scope required");invariant(evidenceClasses.includes(r.evidence),"Evidence class required");const key=r.dimension+"|"+r.allocationId;invariant(!allocations.has(key),"Duplicate resource allocation: "+key);allocations.add(key);const m=metrics[r.dimension];m.evidence.push(r.evidence);
 if(r.evidence==="unknown"){invariant(r.value===null&&r.lower==null&&r.upper==null,"Unknown is not zero or an implicit interval");missing.add(r.dimension);continue}
 invariant(discrete.has(r.dimension)?count(r.value):nonnegative(r.value),"Invalid value");if(r.evidence==="not_applicable")invariant(r.value===0&&(r.lower??0)===0&&(r.upper??0)===0,"Not-applicable must be exact zero");const lo=r.lower??r.value,hi=r.upper??r.value;invariant(nonnegative(lo)&&nonnegative(hi)&&lo<=r.value&&r.value<=hi,"Invalid interval");if(discrete.has(r.dimension))invariant(count(lo)&&count(hi),"Discrete interval requires integer endpoints");m.knownSubtotal=checked(m.knownSubtotal+r.value,"Subtotal exceeds supported range");m.lower=checked(m.lower+lo,"Lower bound exceeds supported range");m.upper=checked(m.upper+hi,"Upper bound exceeds supported range");known.add(r.dimension);
 }
 for(const d of Object.keys(units))if(!known.has(d)||missing.has(d))metrics[d].missingStages.push(stage.id);
 }
 const qualified=route.acceptedOutputs>=route.requiredOutputs&&["quality","truth","safety","authority"].every(k=>route.gates?.[k]===true);
 for(const m of Object.values(metrics)){m.evidence=[...new Set(m.evidence)];m.complete=m.missingStages.length===0;m.total=m.complete?m.knownSubtotal:null;m.perAcceptedOutput=m.complete&&qualified?m.total/route.acceptedOutputs:null;m.interval=m.complete?[m.lower,m.upper]:null;m.perAcceptedInterval=m.complete&&qualified?[m.lower/route.acceptedOutputs,m.upper/route.acceptedOutputs]:null;delete m.lower;delete m.upper;}
 return {version:VERSION,functionalUnit:route.functionalUnit,boundary:route.boundary,acceptedOutputs:route.acceptedOutputs,requiredOutputs:route.requiredOutputs,qualified,metrics,notes:["Incomplete totals remain null, even when a partial subtotal is known.","Elapsed time is additive only for nonoverlapping intervals; parallel elapsed spans require critical-path accounting before entry.","Resource allocation identifiers cannot detect all overlapping physical scopes; scope review is required.","Time value is not cash cost. No cross-unit sum or universal winner is computed."]}
}

function compare(a,b){
 invariant(a.version===VERSION&&b.version===VERSION,"Unsupported rollup version");
 invariant(a.functionalUnit===b.functionalUnit&&a.boundary===b.boundary&&a.requiredOutputs===b.requiredOutputs,"Non-equivalent comparison boundary");
 const result={version:VERSION,eligible:a.qualified&&b.qualified,dimensions:{}};
 for(const d of Object.keys(units)){
  const x=a.metrics[d],y=b.metrics[d],v=x.perAcceptedOutput,w=y.perAcceptedOutput;
  const comparable=result.eligible&&v!==null&&w!==null&&x.perAcceptedInterval!==null&&y.perAcceptedInterval!==null;
  const ai=comparable?x.perAcceptedInterval:null,bi=comparable?y.perAcceptedInterval:null;
  const delta=comparable?w-v:null;
  const deltaInterval=comparable?[bi[0]-ai[1],bi[1]-ai[0]]:null;
  const epsilon=comparable?Number.EPSILON*8*Math.max(Math.abs(ai[0]),Math.abs(ai[1]),Math.abs(bi[0]),Math.abs(bi[1])):0;
  const status=!comparable?"not_comparable":deltaInterval[1]<-epsilon?"B_lower":deltaInterval[0]>epsilon?"A_lower":deltaInterval[0]===0&&deltaInterval[1]===0?"exact_tie":Math.abs(deltaInterval[0])<=epsilon&&Math.abs(deltaInterval[1])<=epsilon?"within_numeric_tolerance":"overlap_or_touch";
  result.dimensions[d]={unit:x.unit,a:comparable?v:null,b:comparable?w:null,delta,deltaInterval,status,lowerCost:status==="B_lower"?"B":status==="A_lower"?"A":status==="exact_tie"?"tie":null,pointDirection:!comparable?null:Math.abs(delta)<=epsilon?"tie":delta<0?"B":"A"};
 }
 return result;
}

export {VERSION,units,tokenCost,facilityEnergy,rollup,compare};
