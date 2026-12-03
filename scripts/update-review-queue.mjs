// Read-only scheduling telemetry; never promotes a source observation or changes a review date.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {classify,mountainDay}=require('../public/v2/freshness-core.js');
export function reviewSummary({watch,updates,contract,day,scan=null}){
 const rows=[...watch.items.map(r=>({id:r.id,title:r.title,asOf:r.asOf,reviewDue:r.reviewDue,owner:'research-and-crosswalk'})),...(updates.updates||[]).map(r=>({id:'update:'+r.id,title:r.title,asOf:r.sourceCheck||r.asOf||updates.edition,reviewDue:r.reviewDue,owner:'research-and-crosswalk'})),...contract.resourceGuides];
 const seen=new Set();for(const r of rows){if(seen.has(r.id))throw Error('Duplicate review identity '+r.id);seen.add(r.id);}
 const records=rows.map(r=>({id:r.id,title:r.title||r.id,owner:r.owner,asOf:r.asOf,reviewDue:r.reviewDue||null,state:classify(r,day)}));
 const due=records.filter(r=>r.state!=='WITHIN_REVIEW_WINDOW');
 const observed=scan?.schema==='qp.kos.public-evidence-candidates.v1'&&Array.isArray(scan.sources)&&scan.automaticPublication===false?{checkedAt:scan.checkedAt,registrySources:scan.registrySourceCount,attempted:scan.attempted,retrieved:scan.sources.filter(s=>s.state==='RETRIEVED_UNVERIFIED').length}:null;
 return {schema:'qp.continuous-update-review.v1',day,total:records.length,due,counts:Object.fromEntries([...new Set(records.map(r=>r.state))].map(s=>[s,records.filter(r=>r.state===s).length])),observedScan:observed,reviewThroughput:null,cost:null,automaticPublication:false,automaticClaimCertification:false,continuityIssue:contract.queue.continuityIssue,boundary:'Snapshot, not completed review. Carry unresolved records into maintained review queue; source retrieval is not verification.'};
}
function main(){
 const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
 const watch=read('public/v2/now-2027.json'),pointer=read('public/v2/data/qp-update-to-moment-index.v1.json');
 if(!/^\/v2\/data\/qp-update-to-moment-\d{4}-\d{2}-\d{2}\.json$/.test(pointer.latest))throw Error('Invalid edition route');
 const scanPath='watch-artifacts/kos-public-evidence-candidates.json';
 const out=reviewSummary({watch,updates:read('public'+pointer.latest),contract:read('rebuild/contracts/continuous-update.v1.json'),day:mountainDay(),scan:fs.existsSync(scanPath)?read(scanPath):null});
 fs.mkdirSync('watch-artifacts',{recursive:true});fs.writeFileSync('watch-artifacts/continuous-update-review.json',JSON.stringify(out,null,2)+'\n');
 console.log(JSON.stringify({day:out.day,total:out.total,due:out.due.length,counts:out.counts,publicChanges:0}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main();
