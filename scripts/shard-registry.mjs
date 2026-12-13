// Offline shard sorter: no external fetches, personal intake or publication authority.
import {createHash} from 'node:crypto';
const hash=x=>createHash('sha256').update(x).digest('hex');
const norm=x=>String(x??'').normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ');
const stop=new Set('a an the and of for to in on with by from pueblo what how is are its public research records record community local'.split(' '));
const tokens=x=>[...new Set(norm(x).match(/[\p{L}\p{N}]{3,}/gu)||[])].filter(x=>!stop.has(x));
const idOK=x=>typeof x==='string'&&/^[a-zA-Z0-9_:/.-]{1,200}$/.test(x)&&!x.includes('..');
const access='PUBLIC_SAFE_REVIEWED_METADATA';
export function buildRegistry(queue){
 const rows=[];
 const add=(collection,key,title,context,origin,subjects=[],refs=[])=>{
  if(!idOK(key)||typeof title!=='string'||!title.trim())throw Error('Invalid source identity');
  rows.push({id:collection+':'+key,origin,collection,sourceId:key,title,context,subjects:[...new Set(subjects)],refs:[...new Set(refs)],access,evidenceStatus:'RESEARCH_LEAD_NOT_VERIFIED',state:'DORMANT_OR_EXISTING_RESEARCH',publicationAuthorized:false});
 };
 for(const r of queue.historical||[])add('historical',r.id,r.title,r.domain??'','historical-issue-register',[],r.parent?[r.parent]:[]);
 for(const r of queue.graph||[])add('graph',r.id,r.title,r.category??'','connected-issue-register');
 for(const r of queue.routes||[])add('route',r.route,r.title,r.group??'','preserved-route-register',[],r.canonicalIssueIds??[]);
 for(const a of queue.intakeAmendments||[])for(const r of a.records||[])add('intake',r.intakeId,r.title,r.sourceStatus??'',r.intakeId,r.subjects??[],[...(r.candidateIssueIds??[]),...(r.relatedRouteCandidates??[]),...(r.homeRoutes??[]),...(queue.homeAssignments??[]).filter(x=>x.intakeId===r.intakeId).flatMap(x=>x.homeRoutes??[]),...(r.parentIntakeId?[r.parentIntakeId]:[])]);
 const map=new Map();for(const r of rows){if(map.has(r.id))throw Error('Duplicate registry identity '+r.id);map.set(r.id,r);}
 return {schema:'qp.shard-registry.projection.v0.1',sourceEdition:queue.asOf,records:[...map.values()].sort((a,b)=>a.id.localeCompare(b.id)),coverage:'Queue topic metadata only; collections overlap, not independent claims or unique investigations.',publicationAuthorized:false};
}
export function indexFeatures(r){return {terms:tokens([r.title,r.context,...r.subjects].join(' ')),refs:[...new Set([r.id,r.sourceId,...r.refs])]};}
export function makeSorter(registry,featuresById=new Map()){
 const records=new Map(),terms=new Map(),refs=new Map(),duplicates=new Map(),retired=new Set();
 function index(r,prepared=indexFeatures(r)){if(records.has(r.id))throw Error('Duplicate shard identity');
  records.set(r.id,r);for(const t of prepared.terms){if(!terms.has(t))terms.set(t,new Set());terms.get(t).add(r.id);}
  for(const ref of prepared.refs){if(!refs.has(ref))refs.set(ref,new Set());refs.get(ref).add(r.id);}
 }
 for(const r of registry.records)index(r,featuresById.get(r.id));
 function search({text='',references=[],excludeIds=[],limit=15}={}){
  const words=tokens(text).slice(0,64),scores=new Map(),explicit=new Set();
  for(const ref of references.slice(0,64))for(const id of refs.get(ref)||[]){explicit.add(id);scores.set(id,100);}
  for(const word of words)for(const id of terms.get(word)||[])scores.set(id,(scores.get(id)||0)+1);
  const excluded=new Set(excludeIds);
  const matches=[...scores].filter(([id,n])=>!excluded.has(id)&&!retired.has(id)&&(explicit.has(id)||n>=2)).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
  const cap=Math.max(1,Math.min(100,Number.isFinite(limit)?Math.floor(limit):15));
  return {candidateCount:matches.length,omittedCount:Math.max(0,matches.length-cap),candidates:matches.slice(0,cap).map(([id,score])=>({id,title:records.get(id).title,sourceId:records.get(id).sourceId,score,relation:'RETRIEVAL_CANDIDATE_NOT_CORROBORATION'})),publicationAuthorized:false};
 }
 function ingest(input){
  if(input?.access!==access)return {state:'RESTRICTED_PRIVATE_REVIEW',stored:false,publicationAuthorized:false};
  if(!idOK(input.sourceRef)||!idOK(input.origin)||!idOK(input.edition)||typeof input.text!=='string'||!input.text.trim()||input.text.length>4000)throw Error('Invalid reviewed metadata input');
  const key=hash(JSON.stringify([input.origin,norm(input.text)]));
  if(duplicates.has(key))return {state:'DUPLICATE_ORIGIN_CONTENT',stored:false,existingId:duplicates.get(key),publicationAuthorized:false};
  const id='shard:'+hash(JSON.stringify([input.origin,input.sourceRef,input.edition,input.text]));
  if(records.has(id))return {state:'DUPLICATE_IDENTITY',stored:false,existingId:id,publicationAuthorized:false};
  const subjects=(Array.isArray(input.subjects)?input.subjects:[]).filter(idOK).slice(0,25);
  const references=(Array.isArray(input.references)?input.references:[]).filter(idOK).slice(0,64);
  const candidates=search({text:input.text+' '+subjects.join(' '),references});
  const r={id,sourceId:input.sourceRef,origin:input.origin,edition:input.edition,title:input.text,context:'',subjects,refs:references,access,evidenceStatus:'UNVERIFIED_LEAD',state:candidates.candidateCount?'CANDIDATE_REVIEW':'DORMANT',publicationAuthorized:false};
  index(r);duplicates.set(key,id);return {id,state:r.state,stored:true,...candidates};
 }
 function withdraw(id){if(!records.has(id)||!id.startsWith('shard:'))return false;retired.add(id);return true;}
 function inventory(){return {records:records.size,withdrawn:retired.size,active:records.size-retired.size,publicationAuthorized:false};}
 return Object.freeze({search,ingest,withdraw,inventory});
}
