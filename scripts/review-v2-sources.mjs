// Public-source readback receipts, bounded GETs and optional conditional refresh.
// No claim promotion, publication, email or AI calls. Response content is hashed,
// not republished; this is a retrieval receipt, not an independent fact check.
import fs from 'node:fs';
import crypto from 'node:crypto';
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const arg=n=>{const i=process.argv.indexOf(n);return i>=0?process.argv[i+1]:null;};
const watch=JSON.parse(fs.readFileSync('public/v2/now-2027.json','utf8'));
const sources=new Map();
for(const issue of [...watch.items,...watch.secondaryItems])for(const s of issue.sources){
 const row=sources.get(s.url)||{url:s.url,publisher:s.publisher,title:s.title,issueIds:[]};
 row.issueIds.push(issue.id);sources.set(s.url,row);
}
const previous=arg('--previous')?JSON.parse(fs.readFileSync(arg('--previous'),'utf8')):null;
const prior=new Map((previous?.sources||[]).map(s=>[s.url,s]));
const rows=[...sources.values()],results=[];let cursor=0;
const checkedAt=new Date().toISOString();
async function worker(){while(cursor<rows.length){const row=rows[cursor++],old=prior.get(row.url),controller=new AbortController(),timer=setTimeout(()=>controller.abort(),18000);
 try{
  const headers={'User-Agent':'Q-Pueblo-Public-Source-Review/1.0 (read-only)','Accept':'text/html,application/json,application/pdf'};
  if(old?.etag)headers['If-None-Match']=old.etag;
  else if(old?.lastModified)headers['If-Modified-Since']=old.lastModified;
  const r=await fetch(row.url,{headers,signal:controller.signal,redirect:'follow'});
  if(r.status===304&&old?.bodySHA256){results.push({...row,status:304,checkedAt,bodySHA256:old.bodySHA256,etag:old.etag,lastModified:old.lastModified,change:'UNCHANGED_CONDITIONAL',editorial:'NOT_FACT_CHECKED_BY_THIS_SCRIPT'});continue;}
  const reader=r.body?.getReader(),chunks=[];let size=0,truncated=false;
  if(reader)while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>1500000){truncated=true;await reader.cancel();break;}chunks.push(value);}
  const body=Buffer.concat(chunks),bodySHA256=truncated?null:hash(body);
  results.push({...row,status:r.status,checkedAt,finalURL:r.url,contentType:r.headers.get('content-type'),etag:r.headers.get('etag'),lastModified:r.headers.get('last-modified'),bytesReceived:size,truncated,bodySHA256,change:!r.ok||truncated?'MANUAL_RECHECK':!old?'FIRST_OBSERVATION':old.bodySHA256===bodySHA256?'UNCHANGED_BYTES':'CHANGED_REQUIRES_REVIEW',editorial:'NOT_FACT_CHECKED_BY_THIS_SCRIPT'});
 }catch(e){results.push({...row,checkedAt,status:null,change:'MANUAL_RECHECK',error:e.name,editorial:'NOT_FACT_CHECKED_BY_THIS_SCRIPT'});}
 finally{clearTimeout(timer);}
}}
await Promise.all(Array.from({length:4},worker));
results.sort((a,b)=>a.url.localeCompare(b.url));
const receipt={schema:'qp.v2.source-readback.v1',checkedAt,sourceEdition:watch.asOf,priorReceiptSHA256:previous?hash(fs.readFileSync(arg('--previous'))):null,sourceCount:rows.length,humanReviewRequired:true,boundary:'Retrieval and byte-change detection only. A response, stable hash or 304 does not corroborate a claim or establish an official procedural stage.',sources:results};
fs.mkdirSync('release-audit',{recursive:true});
const output=arg('--out')||'release-audit/v2-source-readback.json';fs.writeFileSync(output,JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify({sources:rows.length,received:results.filter(r=>r.status>=200&&r.status<400&&!r.truncated).length,manual:results.filter(r=>r.change==='MANUAL_RECHECK').length,output}));
if(results.some(r=>[404,410].includes(r.status)))process.exitCode=1;
