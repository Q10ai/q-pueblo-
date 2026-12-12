// Read-only scheduling telemetry; never promotes a source observation or changes a review date.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {classify,mountainDay}=require('../public/v2/freshness-core.js');
// Preserve both registries. Candidate identity matches are links, not automatic merges.
export function inventoryRows({historical,connected,crosswalk,living,canonical}){
 const groups=[historical?.issues,connected?.issues,connected?.entities,crosswalk?.rows,living?.rows,canonical?.reports,historical?.coverageCandidates];
 if(groups.some(x=>!Array.isArray(x)))throw Error('Incomplete issue inventory');
 const h=new Map(historical.issues.map(x=>[x.id,x])),g=new Map(connected.issues.map(x=>[x.id,x]));
 if(h.size!==historical.issues.length||g.size!==connected.issues.length)throw Error('Duplicate source identity');
 const hm=new Map(),gm=new Map();
 for(const x of crosswalk.rows){
  if(x.historicalId&&!h.has(x.historicalId)||x.graphId&&!g.has(x.graphId))throw Error('Dangling issue crosswalk');
  if(x.historicalId){if(!hm.has(x.historicalId))hm.set(x.historicalId,[]);if(x.graphId)hm.get(x.historicalId).push({id:'connected:'+x.graphId,state:x.state});}
  if(x.graphId){if(!gm.has(x.graphId))gm.set(x.graphId,[]);if(x.historicalId)gm.get(x.graphId).push({id:'historical:'+x.historicalId,state:x.state});}
 }
 const date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)?x:null;
 const count=x=>new Set((x||[]).filter(v=>typeof v==='string'&&/^https?:\/\//.test(v))).size;
 const base=(lane,x,asOf,reviewDue,sourceCount,dateBasis)=>({id:lane+':'+x.id,lane,title:x.title||x.name||x.topic||x.id,asOf:date(asOf),reviewDue:date(reviewDue),sourceCount,dateBasis,owner:'research-and-crosswalk'});
 return [
  ...historical.issues.map(x=>({...base('historical',x,x.lastReviewed,x.reviewDue,count(x.availableSourceUrls),'recorded last review, not current verification'),parent:x.parent||null,related:hm.get(x.id)||[],nextAction:'Reopen original records, map missing sources and reconcile current state.'})),
  ...connected.issues.map(x=>({...base('connected',x,x.source_date,x.reviewDue,count([x.source_url]),'recorded source date'),related:gm.get(x.id)||[],nextAction:x.needed||'Find original evidence and check status.'})),
  ...connected.entities.map(x=>({...base('entity',x,null,null,count([x.source_url]),'date not established'),nextAction:'Confirm entity identity, current role and linked records.'})),
  ...living.rows.map(x=>({...base('living',x,typeof x.edition==='string'?x.edition.match(/^\d{4}-\d{2}-\d{2}/)?.[0]:null,x.reviewDue,null,'recorded edition'),nextAction:'Recheck case-specific evidence and report outcomes.'})),
  ...canonical.reports.map(x=>({...base('report',x,x.sourceChecked||x.date,x.reviewDue,count((x.sources||[]).map(s=>s.url)),'recorded source check'),nextAction:'Reconcile outstanding evidence and recorded outcomes.'})),
  ...historical.coverageCandidates.map(x=>({...base('candidate',x,null,null,null,'candidate, not a finding'),related:(x.possibleMatches||[]).map(id=>({id:'historical:'+id,state:'possible match'})),nextAction:'Reconcile against existing issue identities before promotion.'}))
 ];
}
export function reviewSummary({watch,updates,contract,day,scan=null,inventory=null}){
 const rows=[...watch.items.map(r=>({id:r.id,title:r.title,asOf:r.asOf,reviewDue:r.reviewDue,owner:'research-and-crosswalk'})),...(updates.updates||[]).map(r=>({id:'update:'+r.id,title:r.title,asOf:r.sourceCheck||r.asOf||updates.edition,reviewDue:r.reviewDue,owner:'research-and-crosswalk'})),...contract.resourceGuides,...(inventory?inventoryRows(inventory):[])];
 const seen=new Set();for(const r of rows){if(seen.has(r.id))throw Error('Duplicate review identity '+r.id);seen.add(r.id);}
 const records=rows.map(r=>({...r,title:r.title||r.id,asOf:r.asOf||null,reviewDue:r.reviewDue||null,state:classify(r,day)}));
 const due=records.filter(r=>r.state!=='WITHIN_REVIEW_WINDOW');
 const observed=scan?.schema==='qp.kos.public-evidence-candidates.v1'&&Array.isArray(scan.sources)&&scan.automaticPublication===false?{checkedAt:scan.checkedAt,registrySources:scan.registrySourceCount,attempted:scan.attempted,retrieved:scan.sources.filter(s=>s.state==='RETRIEVED_UNVERIFIED').length}:null;
 return {schema:'qp.continuous-update-review.v1',day,total:records.length,due,records,coverage:inventory?Object.fromEntries([...new Set(records.map(r=>r.lane||'existing'))].map(s=>[s,records.filter(r=>(r.lane||'existing')===s).length])):null,counts:Object.fromEntries([...new Set(records.map(r=>r.state))].map(s=>[s,records.filter(r=>r.state===s).length])),observedScan:observed,reviewThroughput:null,cost:null,automaticPublication:false,automaticClaimCertification:false,continuityIssue:contract.queue.continuityIssue,boundary:'Snapshot, not completed review. Counts are registry records, not unique investigations. Candidate crosswalks never merge automatically. Carry unresolved records into maintained review queue; source retrieval is not verification.'};
}
function main(){
 const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
 const watch=read('public/v2/now-2027.json'),pointer=read('public/v2/data/qp-update-to-moment-index.v1.json');
 if(!/^\/v2\/data\/qp-update-to-moment-\d{4}-\d{2}-\d{2}\.json$/.test(pointer.latest))throw Error('Invalid edition route');
 const scanPath='watch-artifacts/kos-public-evidence-candidates.json';
 const registry=read('public/data/qp-site-inventory.json').registers;
 const inventory=Object.fromEntries([['historical','historical'],['connected','connected'],['crosswalk','identityCrosswalk'],['living','living'],['canonical','canonical']].map(([key,reg])=>[key,read('public/'+registry[reg])]));
 const out=reviewSummary({inventory,watch,updates:read('public'+pointer.latest),contract:read('rebuild/contracts/continuous-update.v1.json'),day:mountainDay(),scan:fs.existsSync(scanPath)?read(scanPath):null});
 fs.mkdirSync('watch-artifacts',{recursive:true});fs.writeFileSync('watch-artifacts/continuous-update-review.json',JSON.stringify(out,null,2)+'\n');
 console.log(JSON.stringify({day:out.day,total:out.total,due:out.due.length,counts:out.counts,publicChanges:0}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main();
