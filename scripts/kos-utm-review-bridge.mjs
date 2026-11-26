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
function main(){
 const index=JSON.parse(fs.readFileSync('public/v2/data/qp-update-to-moment-index.v1.json','utf8'));
 if(index.schema!=='qp.kos.update-to-moment-index.v1'||!/^\/v2\/data\/qp-update-to-moment-\d{4}-\d{2}-\d{2}\.json$/.test(index.latest))throw Error('Invalid UTM index');
 const ledger=JSON.parse(fs.readFileSync('public'+index.latest,'utf8')),scan=JSON.parse(fs.readFileSync('watch-artifacts/kos-public-evidence-candidates.json','utf8'));
 const queue=buildReviewQueue({ledger,scan,checkedAt:new Date().toISOString()});
 fs.writeFileSync('watch-artifacts/kos-utm-review-queue.json',JSON.stringify(queue,null,2)+'\n');
 console.log(JSON.stringify({schema:queue.schema,reviewItems:queue.queue.length,coverage:queue.sourceCoverage,publicChanges:0}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main();
