export function triage(registry, observations, cursor={}) {
  if(!Array.isArray(registry)||!Array.isArray(observations)||!cursor||typeof cursor!=="object"||Array.isArray(cursor)) throw Error("Invalid inputs");
  const validId=s=>typeof s==="string"&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(s);
  const validTime=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(s)&&Number.isFinite(Date.parse(s));
  const validHash=s=>typeof s==="string"&&/^[a-f0-9]{64}$/.test(s);
  const reg=new Map(), seen=new Set(), next=Object.create(null), candidates=[], gaps=[];
  for(const s of registry) {
    if(!validId(s.id)||!validId(s.origin)||reg.has(s.id)||!["manual","authorized-feed","authorized-api","disabled"].includes(s.mode))throw Error("Invalid registry");
    reg.set(s.id,s);
  }
  for(const [id,state] of Object.entries(cursor)){
    if(!reg.has(id)||!validHash(state.digest)||!validTime(state.checkedAt))throw Error("Invalid cursor");
    next[id]={digest:state.digest,checkedAt:state.checkedAt};
  }
  for(const o of observations){
    if(!reg.has(o.sourceId)||seen.has(o.sourceId)||!validTime(o.checkedAt)||!["ok","unavailable","not-modified"].includes(o.state))throw Error("Invalid observation");
    seen.add(o.sourceId);
    const s=reg.get(o.sourceId),prior=next[o.sourceId];
    if(s.mode==="disabled"||s.approved!==true){gaps.push({sourceId:s.id,reason:"permission-not-established"});continue;}
    if(o.state==="unavailable"){gaps.push({sourceId:s.id,reason:"unavailable"});continue;}
    if(prior&&Date.parse(o.checkedAt)<Date.parse(prior.checkedAt))throw Error("Stale observation");
    if(o.state==="not-modified"){if(!prior)throw Error("No baseline for not-modified");next[s.id]={digest:prior.digest,checkedAt:o.checkedAt};continue;}
    if(!validHash(o.digest))throw Error("Digest required");
    if(prior&&o.checkedAt===prior.checkedAt&&o.digest!==prior.digest)throw Error("Conflicting observation");
    if(!prior||prior.digest!==o.digest)candidates.push({sourceId:s.id,origin:s.origin,digest:o.digest,observedAt:o.checkedAt,status:"review-required"});
    next[s.id]={digest:o.digest,checkedAt:o.checkedAt};
  }
  return {schema:"q.regional-listening.triage.v1",publicationAuthorized:false,candidates,gaps,cursor:next,unobserved:[...reg.keys()].filter(k=>!seen.has(k))};
}
