// Q Pueblo KOS incremental PUBLIC source watch. Research leads only, never publication.
// This runs on scheduled GitHub Actions; full source bytes, secrets and visitor queries are not retained.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root=path.resolve('.');
const sha=s=>createHash('sha256').update(s).digest('hex');
const allowedHosts=[
 'pueblo.us','pueblocounty.gov','county.pueblo.org','pueblowestmetro.us',
 'pueblowater.org','pacog.net','healthfirstcolorado.gov','leg.colorado.gov',
 'blackhillsenergy.com','procurement.opengov.com','coloradojudicial.gov',
 'tracer.sos.colorado.gov'
];
const bannedKeys=/^(token|access_token|refresh_token|secret|password|apikey|api_key|sig|signature|key)$/i;
export function sourceUrl(value){
 if(typeof value!=='string'||value.length>1600)return null;
 try{
  const u=new URL(value),host=u.hostname.toLowerCase();
  if(u.protocol!=='https:'||u.username||u.password||u.hash||u.port)return null;
  if(!allowedHosts.some(h=>host===h||host.endsWith('.'+h)))return null;
  if([...u.searchParams.keys()].some(k=>bannedKeys.test(k)))return null;
  return u.toString();
 }catch{return null;}
}
const subjectForIssue={
 'public-trust-transition-2027':['governance','law','money'],
 'regional-jobs-coordination-2027':['economy','governance'],
 'county-budget-2027':['money','governance'],
 'city-budget-2027':['money','governance'],
 'energy-rate-2027':['energy','money'],
 'medicaid-2027':['healthcare','help'],
 'sheriff-staffing-2027':['safety','money'],
 'csac-2027':['help','governance'],
 'pueblo-west-infrastructure-2027':['infrastructure','water'],
 'ai-records-transition-2027':['ai','governance'],
 'ag-overtime-2027':['agriculture','law']
};
const seeds=[
 ['city-agendas','City of Pueblo agendas','https://www.pueblo.us/list.aspx','governance'],
 ['city-finance','City of Pueblo finance','https://www.pueblo.us/92/Finance','money'],
 ['county-hub','Pueblo County public records','https://www.pueblocounty.gov/','governance'],
 ['west-hub','Pueblo West Metropolitan District','https://www.pueblowestmetro.us/','infrastructure'],
 ['water-hub','Pueblo Water','https://pueblowater.org/','water'],
 ['regional-hub','Pueblo Area Council of Governments','https://www.pacog.net/','infrastructure']
];
const code=id=>String(id||'').replace(/^qp:change:/,'');
export function buildRegistry(watch){
 if(!Array.isArray(watch?.items)||!Array.isArray(watch?.secondaryItems))throw Error('WATCH_LIST_INVALID');
 const byUrl=new Map();
 function add(title,url,issueId=null,subjects=[]){
  const safe=sourceUrl(url);if(!safe)return;
  let row=byUrl.get(safe);
  if(!row){row={id:'src-'+sha(safe).slice(0,16),title:String(title||'Official source').slice(0,150),url:safe,
    issueIds:[],subjectIds:[]};byUrl.set(safe,row);}
  if(issueId&&!row.issueIds.includes(issueId))row.issueIds.push(issueId);
  for(const sub of subjects)if(!row.subjectIds.includes(sub))row.subjectIds.push(sub);
 }
 for(const [id,title,url,subject] of seeds)add(title,url,null,[subject]);
 for(const item of [...watch.items,...watch.secondaryItems]){
  if(!/^qp:change:[a-z0-9-]{4,100}$/.test(item?.id||''))throw Error('INVALID_ISSUE_ID');
  let found=0;
  for(const s of item.sources||[]){
   if(!sourceUrl(s.url))continue;
   add(s.title,s.url,item.id,subjectForIssue[code(item.id)]||[]);
   found++;if(found===2)break;
  }
 }
 const entries=[...byUrl.values()].sort((a,b)=>a.id.localeCompare(b.id));
 if(entries.length>30)throw Error('SOURCE_BUDGET_EXCEEDED');
 return entries;
}
export function normalizedContent(input){
 return String(input||'')
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ')
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ')
  .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi,' ')
  .replace(/<!--[\s\S]*?-->/g,' ')
  .replace(/<[^>]+>/g,' ')
  .replace(/&(?:nbsp|#160);/g,' ')
  .replace(/\s+/g,' ').trim();
}
export function classify(previous,result,checkedAt){
 if(!result?.ok)return {state:'SOURCE_UNAVAILABLE',lastGood:previous||null,
  error:String(result?.error||'HTTP_OR_NETWORK_UNAVAILABLE').slice(0,100)};
 const oldDigest=previous?.digest||null;
 const state=oldDigest===null?'INITIAL_BASELINE':oldDigest===result.digest?'UNCHANGED':'CHANGE_CANDIDATE';
 return {state,oldDigest,newDigest:result.digest,lastGood:{digest:result.digest,
  lastSuccessfulAt:checkedAt,lastModified:result.lastModified||null},error:null};
}
async function cappedBody(response){
 if(!response.body)throw Error('EMPTY_HTTP_BODY');
 const reader=response.body.getReader();let size=0,chunks=[];
 try{
  while(true){
   const {value,done}=await reader.read();
   if(done)break;
   size+=value.byteLength;
   if(size>600000)throw Error('SOURCE_BODY_EXCEEDS_LIMIT');
   chunks.push(Buffer.from(value));
  }
 }finally{reader.releaseLock();}
 const txt=Buffer.concat(chunks).toString('utf8');
 const normalized=normalizedContent(txt);
 if(normalized.length<50)throw Error('SOURCE_CONTENT_TOO_SHORT');
 return {digest:sha(normalized),bytesSampled:size};
}
async function getSource(source){
 let url=source.url;
 try{
  for(let n=0;n<3;n++){
   const response=await fetch(url,{method:'GET',redirect:'manual',signal:AbortSignal.timeout(10000),
    headers:{'Accept':'text/html,text/plain,application/xhtml+xml',
     'User-Agent':'Q-Pueblo-public-source-monitor/0.2 (research only)'}});
   if([301,302,303,307,308].includes(response.status)){
    const next=sourceUrl(new URL(response.headers.get('location')||'',url).toString());
    if(!next)throw Error('REDIRECT_OUTSIDE_APPROVED_SOURCES');
    url=next;continue;
   }
   if(!response.ok)throw Error('SOURCE_HTTP_'+response.status);
   const type=(response.headers.get('content-type')||'').toLowerCase();
   if(!type.includes('html')&&!type.includes('text/plain'))throw Error('SOURCE_TYPE_NOT_TEXT');
   const payload=await cappedBody(response);
   return {ok:true,...payload,status:response.status,finalHost:new URL(url).hostname,
    lastModified:response.headers.get('last-modified')||null};
  }
  throw Error('REDIRECT_LIMIT_EXCEEDED');
 }catch(e){return {ok:false,error:String(e?.message||e).slice(0,100)};}
}
export function evaluate(entries,baseline,results,checkedAt){
 const prev=baseline?.schema==='qp.kos.source-baseline.v1'?baseline.sources||{}:{};
 const state={schema:'qp.kos.source-baseline.v1',updatedAt:checkedAt,sources:{...prev}};
 const rows=[],reviewCandidates=[];
 for(const entry of entries){
  const outcome=classify(prev[entry.id],results[entry.id],checkedAt);
  if(outcome.lastGood)state.sources[entry.id]=outcome.lastGood;
  const row={id:entry.id,title:entry.title,url:entry.url,issueIds:entry.issueIds,
    subjectIds:entry.subjectIds,observedAt:checkedAt,state:outcome.state,
    digest:outcome.newDigest||outcome.lastGood?.digest||null,error:outcome.error};
  rows.push(row);
  if(outcome.state==='CHANGE_CANDIDATE')reviewCandidates.push({
   id:entry.id,url:entry.url,title:entry.title,issueIds:entry.issueIds,
   subjectIds:entry.subjectIds,oldDigest:outcome.oldDigest,newDigest:outcome.newDigest,
   disposition:'REVIEW_SOURCE_DIFF_AND_EVIDENCE_BEFORE_ANY_REPORT_UPDATE'});
 }
 const tally={initial:rows.filter(x=>x.state==='INITIAL_BASELINE').length,
  unchanged:rows.filter(x=>x.state==='UNCHANGED').length,
  changed:reviewCandidates.length,unavailable:rows.filter(x=>x.state==='SOURCE_UNAVAILABLE').length};
 return {state,artifact:{schema:'qp.kos.source-delta.v1',checkedAt,mode:'READ_ONLY_RESEARCH_INPUT',
  autoPublication:false,factsVerified:0,recordsScanned:entries.length,
  reviewCandidateCount:reviewCandidates.length,
  comparison:baseline?.schema==='qp.kos.source-baseline.v1'?'PERSISTED_BASELINE':'NO_PRIOR_BASELINE',
  tally,reviewCandidates,sourceObservations:rows,
  note:'A source-page change is a research lead, not evidence that a public fact changed. Confirm dates, content, jurisdiction and independent sources before a published amendment.'}};
}
async function main(){
 const checkedAt=new Date().toISOString();
 const watch=JSON.parse(fs.readFileSync('public/v2/now-2027.json','utf8'));
 const entries=buildRegistry(watch);
 let prior=null;
 try{prior=JSON.parse(fs.readFileSync('watch-state/baseline.json','utf8'));}catch{}
 const results={};
 for(let i=0;i<entries.length;i+=4){
  const chunk=entries.slice(i,i+4);
  const batch=await Promise.all(chunk.map(s=>getSource(s)));
  for(let j=0;j<chunk.length;j++)results[chunk[j].id]=batch[j];
 }
 const {state,artifact}=evaluate(entries,prior,results,checkedAt);
 fs.mkdirSync('watch-state',{recursive:true});fs.mkdirSync('watch-artifacts',{recursive:true});
 fs.writeFileSync('watch-state/baseline.json',JSON.stringify(state,null,2)+'\n');
 fs.writeFileSync('watch-artifacts/kos-source-delta-'+checkedAt.replace(/[:.]/g,'-')+'.json',
  JSON.stringify(artifact,null,2)+'\n');
 console.log(JSON.stringify({mode:artifact.mode,comparison:artifact.comparison,
  observations:artifact.recordsScanned,reviewCandidates:artifact.reviewCandidateCount,
  tally:artifact.tally,publication:false}));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(e=>{
 console.error('KOS_SOURCE_WATCH_ERROR: '+String(e.message||e).slice(0,150));process.exitCode=1;
});
