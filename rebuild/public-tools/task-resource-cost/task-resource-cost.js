// Q10 EE_INTEL Task Resource Cost reference v0.1; local, non-operational.
const units=Object.freeze({"electricity":"kWh","water_consumption":"L","water_withdrawal":"L","operating_carbon":"kgCO2e","embodied_carbon":"kgCO2e","direct_cost":"USD","time_value":"USD","human_work":"h","elapsed_time":"h","gpu_time":"h","cpu_time":"h","input_uncached":"tokens","input_cached":"tokens","output":"tokens","reasoning_reported":"tokens","tool_calls":"count","image_generations":"count","video_seconds":"s","audio_seconds":"s","storage":"GB-month","network":"GB","materials":"kg","travel":"km","rework":"count"});
const evidenceClasses=["measured","provider_reported","modeled","scenario","not_applicable","unknown"];

function nonnegative(x){return typeof x==="number"&&Number.isFinite(x)&&x>=0&&x<=1e15}

function invariant(ok,message){if(!ok)throw new Error(message)}

function requiredText(x){return typeof x==="string"&&x.trim().length>0&&x.length<=500}

function tokenCost(usage,rates){const keys=["input_uncached","input_cached","output"];let partial=0;const missing=[];for(const k of keys){const v=usage[k],r=rates[k];invariant(v===null||nonnegative(v),"Invalid usage "+k);invariant(r===null||nonnegative(r),"Invalid rate "+k);if(v===0)continue;if(v===null||r===null){missing.push(k);continue}partial+=v*r/1e6;}return {currency:"USD",knownSubtotal:partial,total:missing.length?null:partial,missing,reasoningPolicy:"Output tokens must include reasoning billed as output; normalize provider fields before use. No extra reasoning-token charge is added."}}

function facilityEnergy(itKwh,pue){invariant(nonnegative(itKwh)&&nonnegative(pue)&&pue>=1,"Invalid IT energy/PUE");return itKwh*pue}

function rollup(route){
 invariant(requiredText(route.functionalUnit)&&requiredText(route.boundary),"Functional unit and accounting boundary required");invariant(Number.isSafeInteger(route.acceptedOutputs)&&route.acceptedOutputs>=0,"Invalid accepted output count");invariant(Number.isSafeInteger(route.requiredOutputs)&&route.requiredOutputs>0,"Invalid target count");invariant(Array.isArray(route.stages)&&route.stages.length>0,"Stages required");
 const stageIds=new Set(),allocations=new Set(),metrics={};for(const d of Object.keys(units))metrics[d]={unit:units[d],knownSubtotal:0,lower:0,upper:0,missingStages:[],evidence:[]};
 for(const stage of route.stages){invariant(requiredText(stage.id)&&!stageIds.has(stage.id),"Duplicate or invalid stage id");stageIds.add(stage.id);invariant(Array.isArray(stage.records),"Stage records required");const known=new Set(),missing=new Set();
 for(const r of stage.records){invariant(Object.hasOwn(units,r.dimension),"Unknown dimension");invariant(requiredText(r.allocationId)&&requiredText(r.source)&&requiredText(r.scope),"Allocation, provenance and scope required");invariant(evidenceClasses.includes(r.evidence),"Evidence class required");const key=r.dimension+"|"+r.allocationId;invariant(!allocations.has(key),"Duplicate resource allocation: "+key);allocations.add(key);const m=metrics[r.dimension];m.evidence.push(r.evidence);
 if(r.evidence==="unknown"){invariant(r.value===null,"Unknown is not zero");missing.add(r.dimension);continue}
 invariant(nonnegative(r.value),"Invalid value");if(r.evidence==="not_applicable")invariant(r.value===0,"Not-applicable must be explicit zero");const lo=r.lower??r.value,hi=r.upper??r.value;invariant(nonnegative(lo)&&nonnegative(hi)&&lo<=r.value&&r.value<=hi,"Invalid interval");m.knownSubtotal+=r.value;m.lower+=lo;m.upper+=hi;known.add(r.dimension);
 }
 for(const d of Object.keys(units))if(!known.has(d)||missing.has(d))metrics[d].missingStages.push(stage.id);
 }
 const qualified=route.acceptedOutputs>=route.requiredOutputs&&["quality","truth","safety","authority"].every(k=>route.gates?.[k]===true);
 for(const m of Object.values(metrics)){m.evidence=[...new Set(m.evidence)];m.complete=m.missingStages.length===0;m.total=m.complete?m.knownSubtotal:null;m.perAcceptedOutput=m.complete&&qualified?m.total/route.acceptedOutputs:null;m.interval=m.complete?[m.lower,m.upper]:null;delete m.lower;delete m.upper;}
 return {functionalUnit:route.functionalUnit,boundary:route.boundary,acceptedOutputs:route.acceptedOutputs,requiredOutputs:route.requiredOutputs,qualified,metrics,notes:["Incomplete totals remain null, even when a partial subtotal is known.","Elapsed time is additive only for nonoverlapping intervals; parallel elapsed spans require critical-path accounting before entry.","Resource allocation identifiers cannot detect all overlapping physical scopes; scope review is required.","Time value is not cash cost. No cross-unit sum or universal winner is computed."]}
}

function compare(a,b){invariant(a.functionalUnit===b.functionalUnit&&a.boundary===b.boundary&&a.requiredOutputs===b.requiredOutputs,"Non-equivalent comparison boundary");const result={eligible:a.qualified&&b.qualified,dimensions:{}};for(const d of Object.keys(units)){const x=a.metrics[d],y=b.metrics[d];const v=x.perAcceptedOutput,w=y.perAcceptedOutput;result.dimensions[d]={unit:x.unit,a:v,b:w,delta:v===null||w===null?null:w-v,lowerCost:v===null||w===null?null:v===w?"tie":v<w?"A":"B"};}return result}

export {units,tokenCost,facilityEnergy,rollup,compare};
