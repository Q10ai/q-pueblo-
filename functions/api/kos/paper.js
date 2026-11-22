/* Q Pueblo clean Pages gateway to the existing governed KOS paper service.
 * This does NOT implement a new model or promote an unverified research paper.
 * It only requests and validates a sourced, provisional private user response.
 * Default OFF; no model credentials or source bytes ever enter the browser.
 */
const reply=(x,status=200)=>new Response(JSON.stringify(x),{status,headers:{
 'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',
 'X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow',
 'Referrer-Policy':'no-referrer'
}});
const safeUrl=x=>{
 if(typeof x!=='string'||x.length>1600)return false;
 try{
  const u=new URL(x),host=u.hostname.toLowerCase();
  return u.protocol==='https:'&&!u.username&&!u.password&&!u.hash&&
   !!host&&!/^(?:localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(?:1[6-9]|2\d|3[01])\.|\[(?:::1|fc|fd|fe80))/i.test(host)&&
   !host.endsWith('.internal')&&!host.endsWith('.local')&&
   ![...u.searchParams.keys()].some(k=>/^(token|secret|password|key|api_key|access_token|signature|sig)$/i.test(k));
 }catch{return false;}
};
const enabled=env=>{
 if(env?.QP_KOS_PAPER_ENABLED!=='enabled'||typeof env?.QP_KOS_PAPER_TOKEN!=='string'||
  env.QP_KOS_PAPER_TOKEN.length<20||!safeUrl(env?.QP_KOS_PAPER_URL)||
  !env?.QP_KOS_PAPER_ALLOWED_HOST||typeof env?.QP_KOS_RATE_LIMITER?.limit!=='function'||
  typeof env?.QP_KOS_PAPER_COST_GUARD?.authorize!=='function'||
  typeof env?.QP_KOS_RATE_SALT!=='string'||env.QP_KOS_RATE_SALT.length<24)return false;
 try{
  return new URL(env.QP_KOS_PAPER_URL).hostname===env.QP_KOS_PAPER_ALLOWED_HOST;
 }catch{return false;}
};
const clean=x=>String(x||'').replace(/\s+/g,' ').trim();
function validPaper(paper){
 if(!paper||typeof paper!=='object'||typeof paper.title!=='string'||
   paper.title.length<12||paper.title.length>240||! /^\d{4}-\d{2}-\d{2}$/.test(paper.asOf||'')||
   !Array.isArray(paper.sources)||paper.sources.length<2||paper.sources.length>40||
   !Array.isArray(paper.sections)||paper.sections.length<2||paper.sections.length>25||
   !Array.isArray(paper.claimEvidence)||paper.claimEvidence.length<2||paper.claimEvidence.length>120)return false;
 const ids=new Set();let totalChars=0;
 for(const source of paper.sources){
  if(!source||typeof source.id!=='string'||!/^s[a-z0-9_-]{1,38}$/i.test(source.id)||
   ids.has(source.id)||!safeUrl(source.url)||
   typeof source.title!=='string'||source.title.length<4||source.title.length>250||
   !/^\d{4}-\d{2}-\d{2}$/.test(source.checkedAt||''))return false;
  ids.add(source.id);
 }
 for(const section of paper.sections){
  if(typeof section?.heading!=='string'||section.heading.length>160||
     !Array.isArray(section.paragraphs)||section.paragraphs.length<1||section.paragraphs.length>24)return false;
  for(const paragraph of section.paragraphs){
   if(typeof paragraph?.text!=='string'||paragraph.text.length<30||paragraph.text.length>4000||
     !Array.isArray(paragraph.sourceIds)||!paragraph.sourceIds.length||
     !paragraph.sourceIds.every(s=>ids.has(s)))return false;
   totalChars+=paragraph.text.length;
  }
 }
 if(totalChars<950||totalChars>70000)return false;
 return paper.claimEvidence.every(c=>typeof c?.claim==='string'&&c.claim.length>=15&&
  Array.isArray(c.sourceIds)&&c.sourceIds.length>=1&&c.sourceIds.every(s=>ids.has(s)));
}
async function readLimited(response){
 if(!response.ok||!(response.headers.get('Content-Type')||'').includes('application/json'))
  throw Error('Unqualified upstream');
 const reader=response.body?.getReader();if(!reader)throw Error('Missing body');
 let count=0,length=0,chunks=[];
 try{
  while(true){
   const {value,done}=await reader.read();
   if(done)break;
   count++;length+=value.byteLength;
   if(count>250||length>220000)throw Error('Unbounded source output');
   chunks.push(value);
  }
 }finally{reader.releaseLock();}
 const bytes=new Uint8Array(length);let offset=0;
 for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
 return JSON.parse(new TextDecoder().decode(bytes));
}
export function onRequestGet({env}){
 return reply({schema:'qp.kos.paper-service-status.v1',available:enabled(env),
  publicationAuthorized:false,modelCredentialsAvailableToBrowser:false,
  requiresIndependentSourceReview:true});
}
export async function onRequestPost({request,env}){
 if(!enabled(env))return reply({error:'GOVERNED_REPORT_SERVICE_NOT_CONFIGURED'},503);
 const u=new URL(request.url),origin=request.headers.get('Origin');
 if(origin&&origin!==u.origin)return reply({error:'CROSS_ORIGIN_DENIED'},403);
 if(request.headers.get('Sec-Fetch-Site')==='cross-site')return reply({error:'CROSS_SITE_DENIED'},403);
 if(!(request.headers.get('Content-Type')||'').toLowerCase().startsWith('application/json'))
  return reply({error:'JSON_REQUIRED'},415);
 if(Number(request.headers.get('Content-Length')||0)>650)return reply({error:'TOO_LONG'},413);
 let question,comparative;
 try{
  const raw=await request.text();
  if(raw.length>650)throw Error('too long');
  const data=JSON.parse(raw);
  if(data.consent!==true)return reply({error:'EXPLICIT_RESEARCH_CONSENT_REQUIRED'},400);
  if(typeof data.question!=='string'||data.question.trim().length<3||data.question.length>180)
   return reply({error:'INVALID_QUESTION'},400);
  question=data.question.trim();
  comparative=typeof data.comparativePlace==='string'?clean(data.comparativePlace).slice(0,100):'';
  if(/[\x00-\x1f]/.test(question+comparative))return reply({error:'INVALID_CONTENT'},400);
 }catch{return reply({error:'INVALID_JSON'},400);}
 const ip=request.headers.get('CF-Connecting-IP');
 if(!ip||ip.length>65)return reply({error:'RATE_LIMIT_IDENTITY_REQUIRED'},503);
 let key;
 try{
  const buf=new TextEncoder().encode(env.QP_KOS_RATE_SALT+':'+ip);
  const digest=await crypto.subtle.digest('SHA-256',buf);
  key='kos-paper:'+Array.from(new Uint8Array(digest)).map(b=>b.toString(16).padStart(2,'0')).join('');
  const limit=await env.QP_KOS_RATE_LIMITER.limit({key});
  if(limit?.success!==true)return reply({error:'REQUEST_LIMIT'},429);
  const budget=await env.QP_KOS_PAPER_COST_GUARD.authorize({provider:'Governed KOS',key,costUnits:1});
  if(budget?.allowed!==true)return reply({error:'COST_APPROVAL_REQUIRED'},403);
 }catch{return reply({error:'COST_OR_RATE_GATE_FAILED'},503);}
 const payload={
  schema:'qp.kos.governed-report-request.v1',question,comparisonPlace:comparative,
  jurisdiction:'Pueblo and Southern Colorado',asOf:new Date().toISOString().slice(0,10),
  readerLevel:'plain-language grade-9/10',
  mode:'SOURCE_VERIFIED_CONTEXTUAL_REPORT',
  sourceRule:'Independently retrieve original records, compare contrary evidence and chronology. Never cite Q Pueblo repeats as independent corroboration. Separate money stages and legal jurisdictions. Every paragraph and material claim requires source IDs.',
  methodsRequested:['LL','T2Y','QIFY','GLEAN','SUPRA','EH_EVID','EE_INTEL','RX','LEAP','TSLP'],
  privateUserResponseOnly:true,publicPublishingAllowed:false,
  actionAuthority:'HUMAN_ONLY',noAutomaticDatabaseWrite:true
 };
 let data;
 try{
  const response=await fetch(env.QP_KOS_PAPER_URL,{
   method:'POST',redirect:'error',headers:{
    'Content-Type':'application/json','Accept':'application/json',
    'Authorization':'Bearer '+env.QP_KOS_PAPER_TOKEN},
   body:JSON.stringify(payload),signal:AbortSignal.timeout(45000)
  });
  data=await readLimited(response);
 }catch{return reply({error:'SOURCE_VERIFIED_REPORT_SERVICE_UNAVAILABLE'},502);}
 if(!validPaper(data?.paper))return reply({error:'UNQUALIFIED_OR_INCOMPLETE_SOURCE_REPORT'},422);
 return reply({schema:'qp.kos.provisional-report-response.v1',question,
  status:'PROVISIONAL_SOURCE_SERVICE_REPORTED',publicPublished:false,
  verifiedByQpueblo:false,sourceVerificationStatus:'UPSTREAM_REPORTED_NOT_INDEPENDENTLY_AUDITED',
  humanReviewRequired:true,asOf:data.paper.asOf,paper:data.paper});
}
