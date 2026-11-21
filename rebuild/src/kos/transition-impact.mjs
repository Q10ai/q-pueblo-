// Q Pueblo v2 — source-bounded information-fragmentation and transition costs.
// No autonomous decisions, surveillance of individuals, or publication.
const BARRIERS=new Set(["fragmented-records","identity-mismatch","duplicate-data","stale-records",
 "missing-provenance","broken-links","migration","parallel-workflows","learning-time",
 "accessibility","privacy","security","trust","change-fatigue","incentive-conflict",
 "documented-obstruction","funding","staffing","maintenance","vendor-lockin",
 "energy-and-compute","service-disruption","oversight"]);
const COSTS=new Set(["site-readiness","source-inventory","data-cleaning","migration",
 "integration","training","parallel-running","verification","legal-and-privacy",
 "security","accessibility","licenses","compute-and-energy","maintenance",
 "correction","staffing","continuity","decommissioning","opportunity-cost","other"]);
const STAGES=new Set(["ACTUAL","PROPOSED","QUOTED","SCENARIO"]);
const sourceStatus=new Set(["DOCUMENTED","SOURCE_REPORTED","SCENARIO"]);
const safe=s=>typeof s==="string"&&s.trim().length>=5&&s.length<=800&&
 !/(?:\bsk-[\w-]{12,}|\bbearer\s+[\w.-]{12,}|\b(?:api[_-]?key|password|secret|token)\s*[:=]\s*\S{5,})/i.test(s);
const isPublic=r=>r?.visibility==="PUBLIC"&&r.disclosure==="PUBLIC_CONTEXT_ALLOWED"&&
 r.sensitivity!=="PRIVATE"&&r.sensitivity!=="RESTRICTED";
const validId=(id,kind)=>typeof id==="string"&&id.startsWith("qp:"+kind+":")&&
 /^[a-z0-9-]{3,96}$/.test(id.slice(kind.length+4));
const number=x=>typeof x==="number"&&Number.isFinite(x)&&x>=0&&x<=1e15;
const unique=x=>[...new Set(x)];
function grounded(x,sources,claims,requireClaim=true){
 if(!Array.isArray(x.sourceIds)||x.sourceIds.length===0||x.sourceIds.length>20||
    !x.sourceIds.every(id=>sources.has(id))||
    !Array.isArray(x.claimIds)||x.claimIds.length>20||
    (requireClaim&&x.claimIds.length===0)||
    !x.claimIds.every(id=>claims.has(id)))return false;
 return !requireClaim||x.claimIds.some(id=>claims.get(id).sourceIds.some(s=>x.sourceIds.includes(s)));
}
export function analyzeTransition(breakdown,inputs={},limits={}){
 if(breakdown?.schema!=="qp.kos.breakdown.v1")throw new TypeError("Source-bounded KOS breakdown required");
 const sources=new Set(breakdown.sources.map(s=>s.id));
 const claims=new Map(breakdown.claims.map(c=>[c.id,c]));
 const max=Math.min(Math.max(1,Number.isInteger(limits.maxItems)?limits.maxItems:80),150);
 const rejected={barriers:0,gates:0,costs:0,overlaps:0};
 const barriers=[],gates=[],costs=[],costKeys=new Set();
 for(const b of (Array.isArray(inputs.barriers)?inputs.barriers:[]).slice(0,max)){
  if(!isPublic(b)||!validId(b.id,"barrier")||!BARRIERS.has(b.category)||
    !sourceStatus.has(b.status)||!safe(b.description)||!safe(b.humanEffect)||
    !grounded(b,sources,claims,b.status!=="SCENARIO")||
    (b.category==="documented-obstruction"&&b.status!=="DOCUMENTED")){
     rejected.barriers++;continue;
  }
  barriers.push({id:b.id,category:b.category,status:b.status,description:b.description,
    humanEffect:b.humanEffect,sourceIds:unique(b.sourceIds),claimIds:unique(b.claimIds),
    boundary:b.status==="SCENARIO"?"POSSIBILITY_NOT_A_PERSONAL_MOTIVE":"LEDGER_DECLARED_SOURCE"});
 }
 for(const g of (Array.isArray(inputs.gates)?inputs.gates:[]).slice(0,max)){
  if(!isPublic(g)||!validId(g.id,"gate")||!["OPEN","BLOCKED","REVIEW_NEEDED"].includes(g.state)||
    !safe(g.title)||!safe(g.owner)||!safe(g.condition)||
    !grounded(g,sources,claims,g.state!=="REVIEW_NEEDED")){
     rejected.gates++;continue;
  }
  gates.push({id:g.id,title:g.title,owner:g.owner,condition:g.condition,state:g.state,
    claimIds:unique(g.claimIds),sourceIds:unique(g.sourceIds)});
 }
 for(const c of (Array.isArray(inputs.costs)?inputs.costs:[]).slice(0,max)){
  if(!isPublic(c)||!validId(c.id,"transition-cost")||!COSTS.has(c.category)||
    !STAGES.has(c.stage)||!["USD","HOURS","DAYS","KWH"].includes(c.unit)||
    !Number.isInteger(c.year)||c.year<1900||c.year>2100||
    !number(c.min)||!number(c.max)||c.min>c.max||!safe(c.scope)||
    !grounded(c,sources,claims,c.stage!=="SCENARIO")){
     rejected.costs++;continue;
  }
  const group=safe(c.costGroup)?c.costGroup:null;
  const fp=group?[c.year,c.unit,c.stage,group].join("|"):null;
  if(fp&&costKeys.has(fp)){rejected.overlaps++;continue;}
  if(fp)costKeys.add(fp);
  costs.push({id:c.id,category:c.category,stage:c.stage,unit:c.unit,year:c.year,
    min:c.min,max:c.max,scope:c.scope,costGroup:group,
    claimIds:unique(c.claimIds),sourceIds:unique(c.sourceIds),
    boundary:c.stage==="SCENARIO"?"ESTIMATE_NOT_PAID":"DECLARED_SOURCE_STAGE"});
 }
 const totals=new Map();
 for(const c of costs){
  const k=[c.year,c.unit,c.stage].join("|");
  const v=totals.get(k)||{year:c.year,unit:c.unit,stage:c.stage,min:0,max:0,count:0};
  v.min+=c.min;v.max+=c.max;v.count++;totals.set(k,v);
 }
 let weightsState="NONE_NO_HIDDEN_SCORE",weights=[];
 const proposed=inputs.weights;
 if(Array.isArray(proposed)&&proposed.length){
  const valid=proposed.length<=BARRIERS.size&&proposed.every(w=>BARRIERS.has(w.category)&&
    Number.isInteger(w.weight)&&w.weight>=0&&w.weight<=100&&safe(w.rationale)&&safe(w.owner))&&
    new Set(proposed.map(w=>w.category)).size===proposed.length&&
    proposed.reduce((s,w)=>s+w.weight,0)===100;
  if(valid){weightsState="DECLARED_PREFERENCES_NOT_FACTS";weights=proposed.map(w=>({
   category:w.category,weight:w.weight,rationale:w.rationale,owner:w.owner
  }));}else weightsState="INVALID_REJECTED";
 }
 return Object.freeze({schema:"qp.kos.transition-impact.v1",subjectId:breakdown.subjectId,asOf:breakdown.asOf,
  targetYear:Number.isInteger(inputs.targetYear)&&inputs.targetYear>=2026&&inputs.targetYear<=2100?inputs.targetYear:2027,
  status:"PROVISIONAL_INTERNAL_ONLY",barriers,gates,costs,
  costTotals:[...totals.values()].sort((a,b)=>a.year-b.year||a.unit.localeCompare(b.unit)||a.stage.localeCompare(b.stage)),
  weighting:{status:weightsState,weights},rejected,
  boundaries:{
   source:"Original document checks are ledger declared, not independently certified",
   stages:"Do not combine actual, proposed, quoted and scenario costs",
   units:"Do not combine USD with staff hours, days or kilowatt-hours",
   overlaps:"Duplicated cost groups are suppressed only within the same year, unit and stage",
   missing:"Missing costs or effects are unknown, not zero",
   resistance:"Disagreement and questions are not evidence of deliberate concealment",
   action:false,publication:false,personalProfiling:false,humanReview:true
  }});
}
