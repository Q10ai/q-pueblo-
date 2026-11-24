export function summarize(batch) {
  const validStatus=["unavailable","partial","observed"];
  const themes=["economic-development","public-finance","governance","public-safety","infrastructure","housing","health","education","environment","other"];
  const kinds=["question","experience","claim","proposal","concern","response"];
  if(!batch||!validStatus.includes(batch.coverage)||typeof batch.eventId!=="string"||!batch.eventId.match(/^[a-z0-9-]{1,80}$/)||!Array.isArray(batch.records))throw Error("Invalid batch");
  if(!batch.authorization?.approved||batch.authorization?.aggregateAllowed!==true)throw Error("Collection/export permission required");
  if(!Number.isFinite(Date.parse(batch.capturedAt)))throw Error("Capture timestamp required");
  if(batch.coverage==="unavailable"&&batch.records.length)throw Error("Unavailable batch cannot contain records");
  const seen=new Set(),counts=new Map(); let uncoded=0;
  for(const r of batch.records){
    if(typeof r.id!=="string"||!r.id||typeof r.sourceId!=="string"||!r.sourceId||!Number.isFinite(Date.parse(r.observedAt)))throw Error("Invalid record provenance");
    const key=JSON.stringify([r.sourceId,r.id]);if(seen.has(key))continue;seen.add(key);
    if(r.reviewed!==true||!themes.includes(r.theme)||!kinds.includes(r.kind)){uncoded++;continue;}
    const k=r.theme;counts.set(k,(counts.get(k)||0)+1);
  }
  const topics=[...counts].filter(([,n])=>n>=5).sort((a,b)=>a[0].localeCompare(b[0])).map(([theme,count])=>({theme,count}));
  return {schemaVersion:"1.0.0",eventId:batch.eventId,capturedAt:batch.capturedAt,coverage:batch.coverage,observedComments:batch.coverage==="unavailable"?null:seen.size,reviewedTopics:topics,uncodedComments:batch.coverage==="unavailable"?null:uncoded,smallGroupsSuppressed:[...counts.values()].some(n=>n<5),interpretation:"Counts describe captured comments, not unique people, verified claims or representative opinion.",publicationStatus:"review-required"};
}
