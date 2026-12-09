// Q Pueblo UTM: review-only bridge for existing public source-watch artifacts.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const iso=x=>typeof x==='string'&&Number.isFinite(Date.parse(x));
const day=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&iso(x)&&new Date(x).toISOString().slice(0,10)===x;
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const id=x=>typeof x==='string'&&/^[a-z0-9-]{1,100}$/.test(x);
const sha=x=>createHash('sha256').update(x).digest('hex');
const localDay=t=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Denver',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(t)).map(v=>[v.type,v.value]));return p.year+'-'+p.month+'-'+p.day;};
export function buildReviewQueue({ledger,scan,previousScan=null,checkedAt}){
 if(ledger?.schema!=='qp.kos.update-to-moment.v1'||!day(ledger.edition)||!Array.isArray(ledger.updates)||ledger.updates.length>500||!ledger.sources||typeof ledger.sources!=='object')throw Error('Invalid UTM ledger');
 if(scan?.schema!=='qp.kos.public-evidence-candidates.v1'||!iso(scan.checkedAt)||!iso(checkedAt)||Date.parse(scan.checkedAt)>Date.parse(checkedAt)||!Array.isArray(scan.sources)||scan.sources.length>64||scan.automaticPublication!==false||scan.automaticClaimCertification!==false)throw Error('Invalid read-only scan');
 const now=localDay(checkedAt),prior=new Map(),current=new Map();
 const priorValid=previousScan?.schema===scan.schema&&iso(previousScan.checkedAt)&&Date.parse(previousScan.checkedAt)<Date.parse(scan.checkedAt)&&previousScan.automaticPublication===false&&previousScan.automaticClaimCertification===false&&Array.isArray(previousScan.sources)&&previousScan.sources.length<=64;
 if(priorValid)for(const s of previousScan.sources)if(s.state==='RETRIEVED_UNVERIFIED'&&digest(s.bodySha256)&&typeof s.url==='string')prior.set(s.url,s.bodySha256);
 for(const s of scan.sources)if(typeof s.url==='string'){if(current.has(s.url))throw Error('Duplicate scan URL');current.set(s.url,s);}
 const queue=[],matched=new Set();
 for(const u of ledger.updates){
  if(!id(u.id)||!day(u.reviewDue)||!Array.isArray(u.sourceIds)||!u.sourceIds.every(k=>Object.hasOwn(ledger.sources,k)))throw Error('Invalid update reference');
  const observations=[];
  for(const key of new Set(u.sourceIds)){
   const url=ledger.sources[key]?.url,s=current.get(url);if(!s)continue;matched.add(url);
   const valid=s.state==='RETRIEVED_UNVERIFIED'&&digest(s.bodySha256),old=prior.get(url);
   const state=!valid?'UNAVAILABLE_OR_SKIPPED':!old?'FIRST_OBSERVATION':old===s.bodySha256?'SAME_BODY_HASH':'CHANGED_BODY_HASH';
   observations.push({sourceId:key,state,...(valid?{bodySha256:s.bodySha256}:{}),checkedAt:scan.checkedAt});
  }
  const due=now>=u.reviewDue;
  if(due||observations.length)queue.push({updateId:u.id,sourceEdition:ledger.edition,reviewDue:u.reviewDue,recheckDue:due,observations,disposition:'HUMAN_REVIEW_REQUIRED',certifiedFact:false,publicUpdate:false});
 }
 // Unmapped candidates remain metadata-only review leads, never inferred matches.
 const unmatched=scan.sources.filter(s=>!matched.has(s.url)).map(s=>({sourceKey:sha(String(s.url||'')),state:s.state==='RETRIEVED_UNVERIFIED'&&digest(s.bodySha256)?'RETRIEVED_UNVERIFIED':'UNAVAILABLE_OR_SKIPPED',referentCount:Array.isArray(s.referents)?s.referents.length:0}));
 return {schema:'qp.kos.utm-review-queue.v1',checkedAt,scanCheckedAt:scan.checkedAt,ledgerEdition:ledger.edition,sourceCoverage:{attempted:scan.sources.length,exactUrlMatches:matched.size,unmatched:unmatched.length,registrySourceCount:Number.isSafeInteger(scan.registrySourceCount)?scan.registrySourceCount:null,comparisonAvailable:Boolean(priorValid)},queue,unmatched,automaticPublication:false,automaticClaimCertification:false,originalEvidencePreserved:true,boundary:'A fetch, missing fetch, or body hash is not a fact, a changed claim, or a source-specific freshness certification. Open original evidence, compare dated records, resolve contradictions and obtain human review before an amendment.'};
}

// Review dependencies are existing public record identities, not causal findings.
const recordId=x=>typeof x==='string'&&/^(?:paper:)?[a-z0-9-]{1,100}$/.test(x);
export function dependencyReviewCandidates({graph,queue,knownIds}){
 if(graph?.schema!=='qp.kos.review-dependencies.v1'||!Array.isArray(graph.edges)||graph.edges.length>500||!Array.isArray(queue)||queue.length>500||!Array.isArray(knownIds)||knownIds.length>1000)throw Error('Invalid review graph');
 const nodes=new Set(knownIds);
 if(nodes.size!==knownIds.length||knownIds.some(x=>!recordId(x)))throw Error('Invalid review node');
 const adjacency=new Map(),edgeKeys=new Set();
 for(const e of graph.edges){
  if(!nodes.has(e.from)||!nodes.has(e.to)||e.from===e.to||typeof e.reason!=='string'||!e.reason.trim()||e.reason.length>240)throw Error('Invalid review dependency');
  const key=e.from+'|'+e.to;if(edgeKeys.has(key))throw Error('Duplicate review dependency');edgeKeys.add(key);
  const a=adjacency.get(e.from)||[];a.push(e);adjacency.set(e.from,a);
 }
 for(const a of adjacency.values())a.sort((a,b)=>a.to.localeCompare(b.to));
 const candidates=new Map(),seenRoots=new Set();
 for(const row of [...queue].sort((a,b)=>a.updateId.localeCompare(b.updateId))){
  if(!nodes.has(row.updateId)||seenRoots.has(row.updateId)||!Array.isArray(row.observations)||row.certifiedFact!==false||row.publicUpdate!==false)throw Error('Invalid review root');seenRoots.add(row.updateId);
  const changed=row.observations.some(x=>x.state==='CHANGED_BODY_HASH');
  // Missing or equal observations do not establish a changed finding. A due date
  // is a scheduled review reason, not evidence of change.
  if(!changed&&!row.recheckDue)continue;
  const reasons=[...(changed?['SOURCE_BODY_HASH_DIFFERS']:[]),...(row.recheckDue?['REVIEW_DATE_DUE']:[])];
  const seen=new Set([row.updateId]),pending=[{id:row.updateId,path:[row.updateId],edgeReasons:[]}];
  for(let i=0;i<pending.length;i++){
   const cur=pending[i];
   for(const e of adjacency.get(cur.id)||[]){
    if(seen.has(e.to))continue;seen.add(e.to);
    const next={id:e.to,path:[...cur.path,e.to],edgeReasons:[...cur.edgeReasons,e.reason]};pending.push(next);
    const entry=candidates.get(e.to)||{recordId:e.to,origins:[],disposition:'HUMAN_REVIEW_REQUIRED',certifiedFact:false,publicUpdate:false};
    entry.origins.push({rootId:row.updateId,reasons,path:next.path,edgeReasons:next.edgeReasons});candidates.set(e.to,entry);
   }
  }
 }
 return [...candidates.values()].sort((a,b)=>a.recordId.localeCompare(b.recordId));
}
export function validateEditionIndex(index,load){
 if(index?.schema!=='qp.kos.update-to-moment-index.v1'||!Array.isArray(index.editions)||index.editions.length===0||index.editions.length>1000)throw Error('Invalid UTM edition index');
 let prior='',previousLedger=null;
 for(const e of index.editions){
  if(!day(e.edition)||e.edition<=prior||e.path!=='/v2/data/qp-update-to-moment-'+e.edition+'.json')throw Error('Invalid ordered edition');
  const j=load(e.path);
  if(j?.schema!=='qp.kos.update-to-moment.v1'||j.edition!==e.edition||!Array.isArray(j.updates)||!j.sources||j.policy?.automaticPublication!==false)throw Error('Invalid retained edition');
  const ids=new Set();
  for(const u of j.updates){if(!id(u.id)||ids.has(u.id)||!day(u.reviewDue)||!Array.isArray(u.sourceIds)||!u.sourceIds.every(k=>Object.hasOwn(j.sources,k)))throw Error('Invalid edition update');if(u.reviewDue<j.edition||u.carriedFromEdition){const old=previousLedger?.updates.find(x=>x.id===u.id);if(!old||u.carriedFromEdition!==previousLedger.edition||u.carryForward!=='LAST_KNOWN_NOT_RECHECKED'||u.sourceCheck!==(old.sourceCheck||previousLedger.edition)||u.reviewDue!==old.reviewDue||!day(u.sourceCheck)||u.reviewDue<u.sourceCheck||['title','state','change','unknown','authority','leap'].some(k=>u[k]!==old[k])||JSON.stringify(u.sourceIds)!==JSON.stringify(old.sourceIds)||u.sourceIds.some(k=>JSON.stringify(j.sources[k])!==JSON.stringify(previousLedger.sources[k])))throw Error('Invalid retained update');}ids.add(u.id);}
  prior=e.edition;previousLedger=j;
 }
 if(index.latest!==index.editions.at(-1).path)throw Error('Latest pointer must match newest retained edition');
 return index.latest;
}

function main(){
 const index=JSON.parse(fs.readFileSync('public/v2/data/qp-update-to-moment-index.v1.json','utf8'));
 const load=p=>JSON.parse(fs.readFileSync('public'+p,'utf8'));
 const latest=validateEditionIndex(index,load),ledger=load(latest),scan=JSON.parse(fs.readFileSync('watch-artifacts/kos-public-evidence-candidates.json','utf8'));
 const priorPath=process.env.QP_UTM_PRIOR;const previousScan=priorPath?JSON.parse(fs.readFileSync(priorPath,'utf8')):null;
 const queue=buildReviewQueue({ledger,scan,previousScan,checkedAt:new Date().toISOString()});
 const graph=JSON.parse(fs.readFileSync('docs/research/qp-kos-review-dependencies.v1.json','utf8'));
 const papers=load('/v2/research-papers.v1.json').papers;
 queue.dependencyCandidates=dependencyReviewCandidates({graph,queue:queue.queue,knownIds:[...ledger.updates.map(u=>u.id),...papers.map(p=>p.id)]});
 fs.writeFileSync('watch-artifacts/kos-utm-review-queue.json',JSON.stringify(queue,null,2)+'\n');
 console.log(JSON.stringify({schema:queue.schema,reviewItems:queue.queue.length,coverage:queue.sourceCoverage,publicChanges:0}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main();
