// Q Pueblo: bounded public source intake for the full civic research inventory.
// Produces candidates and graph traversal evidence, not factual findings or public updates.
import fs from 'node:fs';
import crypto from 'node:crypto';
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const load=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const userAgent='QPuebloEvidenceBot/1.0 (+https://qpueblo.pages.dev/v2/legal.html)';
export const sourceKinds=['featured','historical','connected','entity','directory','hub'];
export function safeUrl(value){
 try{
  const u=new URL(value),host=u.hostname.toLowerCase();
  return u.protocol==='https:'&&!u.username&&!u.password&&!u.hash&&host.includes('.')&&
   !/^(?:localhost|127\.|10\.|0\.|192\.168\.|169\.254\.|172\.(?:1[6-9]|2[0-9]|3[01])\.)/.test(host)&&
   !/\.(?:internal|local|lan)$/.test(host)&&
   ![...u.searchParams.keys()].some(k=>/^(?:secret|key|api_key|token|password|access_token|sig|signature)$/i.test(k));
 }catch{return false;}
}
export function buildRegistry({watch,historical,connected,resources}){
 const urls=new Map(),add=(url,kind,id,title)=>{
  if(!safeUrl(url))return;
  const row=urls.get(url)||{url,referents:[],kinds:[],titles:[]};
  if(!row.referents.includes(id)){row.referents.push(id);row.titles.push(String(title||'').slice(0,180));}
  if(!row.kinds.includes(kind))row.kinds.push(kind);
  urls.set(url,row);
 };
 for(const i of watch.items||[])for(const s of i.sources||[])add(s.url,'featured',i.id,i.title);
 for(const i of historical.issues||[])for(const url of i.availableSourceUrls||[])add(url,'historical',i.id,i.title);
 for(const i of connected.issues||[])add(i.source_url,'connected',i.id,i.title);
 for(const e of connected.entities||[])add(e.source_url,'entity',e.id,e.name);
 for(const s of resources.resources||[])add(s.url,'directory',s.id,s.title);
 for(const [id,url] of [
  ['city-council','https://www.pueblo.us/list.aspx'],
  ['city-finance','https://www.pueblo.us/92/Finance'],
  ['pueblo-county','https://www.pueblocounty.gov/'],
  ['pueblo-west','https://www.pueblowestmetro.us/'],
  ['pueblo-water','https://pueblowater.org/'],
  ['pacog','https://www.pacog.net/']
 ])add(url,'hub',id,id);
 return [...urls.values()].sort((a,b)=>a.url.localeCompare(b.url));
}
export function traverseGraph(connected,{startId,maxDepth=3,maxNodes=80}={}){
 if(!startId||!Number.isInteger(maxDepth)||maxDepth<1||maxDepth>3)throw Error('Invalid graph request');
 const graph=new Map(),labels=new Map();
 const join=(a,b,role)=>{if(!graph.has(a))graph.set(a,[]);graph.get(a).push({id:b,role});};
 for(const issue of connected.issues||[]){
  const id='issue:'+issue.id;labels.set(id,{kind:'issue',title:issue.title,state:issue.state});
  for(const e of issue.edges||[]){
   const target='entity:'+e.entity_id;
   join(id,target,e.role||'registry link');join(target,id,e.role||'registry link');
  }
 }
 for(const entity of connected.entities||[])labels.set('entity:'+entity.id,{kind:'entity',title:entity.name,state:entity.identity_state});
 if(!labels.has(startId))return {startId,depths:[],count:0,boundary:'Unknown or unmapped entity/issue ID'};
 const visited=new Set([startId]),queue=[{id:startId,depth:0,parent:null,role:null}],out=[];
 while(queue.length&&out.length<maxNodes){
  const node=queue.shift();out.push({...node,...labels.get(node.id)});
  if(node.depth===maxDepth)continue;
  for(const edge of graph.get(node.id)||[])if(!visited.has(edge.id)&&labels.has(edge.id)&&visited.size<maxNodes){
   visited.add(edge.id);queue.push({id:edge.id,depth:node.depth+1,parent:node.id,role:edge.role});
  }
 }
 return {startId,depths:[1,2,3].map(depth=>({depth,nodes:out.filter(n=>n.depth===depth)})),count:out.length,
  associationOnly:true,authorityVerified:false,moneyFlowVerified:false,
  boundary:'Registry associations are not proof of contracts, payments, legal identity, current authority, wrongdoing, or causation'};
}
function robotsPermit(body,pathname){
 let active=false,disallow=[],allow=[];
 for(const line of String(body).split(/\r?\n/)){
  const x=line.replace(/#.*/,'').trim();const sep=x.indexOf(':');if(sep<0)continue;
  const k=x.slice(0,sep).trim().toLowerCase(),v=x.slice(sep+1).trim();
  if(k==='user-agent')active=v==='*'||v.toLowerCase()===userAgent.toLowerCase().split('/')[0];
  if(active&&k==='disallow'&&v)disallow.push(v);
  if(active&&k==='allow'&&v)allow.push(v);
 }
 const hit=a=>a.filter(x=>pathname.startsWith(x)).reduce((m,x)=>Math.max(m,x.length),0);
 return hit(allow)>=hit(disallow);
}
async function readText(url,fetcher,{maxBytes=320000,expectHtml=true}={}){
 const resp=await fetcher(url,{method:'GET',redirect:'manual',headers:{'Accept':expectHtml?'text/html,application/xhtml+xml':'text/plain','User-Agent':userAgent},signal:AbortSignal.timeout(10000)});
 if(!resp.ok)throw Error('HTTP_'+resp.status);
 if(resp.status>=300&&resp.status<400)throw Error('REDIRECT_STOP');
 const mime=(resp.headers.get('content-type')||'').toLowerCase();
 if(expectHtml&&!/text\/(?:html|plain)|application\/xhtml\+xml/.test(mime))throw Error('NON_HTML_SOURCE');
 if(!expectHtml&&!/text\/plain/.test(mime))throw Error('NON_TEXT_ROBOTS');
 if(Number(resp.headers.get('content-length')||0)>maxBytes)throw Error('SOURCE_TOO_LARGE');
 if(!resp.body)throw Error('NO_BODY');
 const parts=[],reader=resp.body.getReader();let size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>maxBytes)throw Error('SOURCE_TOO_LARGE');parts.push(value);}}
 finally{try{await reader.cancel();}catch{}reader.releaseLock();}
 const data=new Uint8Array(size);let offset=0;
 for(const part of parts){data.set(part,offset);offset+=part.length;}
 return {body:new TextDecoder('utf-8',{fatal:false}).decode(data),sha256:hash(data),size};
}
export function extractCandidates(html,titles){
 const cleaned=String(html).replace(/<(script|style|svg|nav|footer|form)\b[^>]*>[\s\S]*?<\/\1>/gi,' ');
 const title=(cleaned.match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||'';
 const text=x=>x.replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
 const chunks=[...cleaned.matchAll(/<(?:p|li|h[1-4])\b[^>]*>([\s\S]*?)<\/(?:p|li|h[1-4])>/gi)]
  .map(x=>text(x[1])).filter(x=>x.length>=60&&x.length<1700).slice(0,90);
 const terms=[...new Set((titles||[]).join(' ').toLowerCase().split(/[^a-z0-9]+/).filter(x=>x.length>5&&!['pueblo','government','county','public','research'].includes(x)))].slice(0,35);
 const evidence=chunks.map((paragraph,i)=>({paragraph,i,score:terms.filter(t=>paragraph.toLowerCase().includes(t)).length}))
  .filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.i-b.i).slice(0,3)
  .map(x=>({excerpt:x.paragraph.slice(0,260),sourceExcerptHash:hash(x.paragraph),status:'UNVERIFIED_SOURCE_TEXT'}));
 return {pageTitle:text(title).slice(0,150),scanned:chunks.length,evidence};
}
export async function crawlOne(row,{fetcher=fetch,robotsCache=new Map(),checkedAt=new Date().toISOString()}={}){
 const base={url:row.url,referents:row.referents,kinds:row.kinds,checkedAt};
 if(!safeUrl(row.url))return {...base,state:'SKIPPED_UNSAFE_URL'};
 const url=new URL(row.url),host=url.origin;
 let robots=robotsCache.get(host);
 if(!robots){
  try{const r=await readText(host+'/robots.txt',fetcher,{expectHtml:false,maxBytes:120000});robots={state:'READ',content:r.body};}
  catch(e){robots={state:String(e.message)==='HTTP_404'?'NOT_FOUND':'UNAVAILABLE',content:''};}
  robotsCache.set(host,robots);
 }
 if(robots.state==='UNAVAILABLE')return {...base,state:'SKIPPED_ROBOTS_UNAVAILABLE'};
 if(robots.state==='READ'&&!robotsPermit(robots.content,url.pathname))return {...base,state:'SKIPPED_BY_ROBOTS'};
 try{
  const page=await readText(row.url,fetcher);
  const e=extractCandidates(page.body,row.titles);
  return {...base,state:'RETRIEVED_UNVERIFIED',bodySha256:page.sha256,bytes:page.size,
   pageTitle:e.pageTitle,paragraphsScanned:e.scanned,evidenceCandidates:e.evidence};
 }catch(error){return {...base,state:'SOURCE_UNAVAILABLE',error:String(error.message||error.name).slice(0,100)};}
}
export async function crawlBatch(registry,{fetcher=fetch,batchSize=8,slot=0,checkedAt=new Date().toISOString()}={}){
 const batches=Math.max(1,Math.ceil(registry.length/batchSize)),batch=((slot%batches)+batches)%batches;
 const selected=registry.slice(batch*batchSize,(batch+1)*batchSize),robotsCache=new Map(),sources=[];
 for(let i=0;i<selected.length;i+=2){
  const two=await Promise.all(selected.slice(i,i+2).map(row=>crawlOne(row,{fetcher,robotsCache,checkedAt})));sources.push(...two);
 }
 return {schema:'qp.kos.public-evidence-candidates.v1',checkedAt,registrySourceCount:registry.length,
  batch,batches,attempted:sources.length,agents:['catalog','three-hop-linker','robots-checker','bounded-retriever','evidence-extractor','source-hasher'],
  sources,automaticPublication:false,automaticClaimCertification:false,
  boundary:'Evidence candidates need source comparison, issue context, confidence checks and risk-specific approval; internal agents do the work, not visitors.'};
}
async function main(){
 const w=load('public/v2/now-2027.json'),inv=load('public/data/qp-site-inventory.json');
 const reg=buildRegistry({watch:w,historical:load('public/'+inv.registers.historical),connected:load('public/'+inv.registers.connected),resources:load('public/v2/public-resources.v1.json')});
 const slot=Math.floor(Date.now()/3600000),out=await crawlBatch(reg,{slot});
 fs.mkdirSync('watch-artifacts',{recursive:true});
 fs.writeFileSync('watch-artifacts/kos-public-evidence-candidates.json',JSON.stringify(out,null,2)+'\n');
 console.log(JSON.stringify({registrySources:reg.length,attempted:out.attempted,batch:out.batch,batches:out.batches,retrieved:out.sources.filter(s=>s.state==='RETRIEVED_UNVERIFIED').length,publicChanges:0}));
}
if(process.argv[1]&&import.meta.url.endsWith(process.argv[1].replaceAll('\\','/')))main().catch(e=>{console.error(e);process.exitCode=1;});
