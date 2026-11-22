/* Q Pueblo KOS: bounded public research discovery, no general web crawling.
 * Deployment is default-OFF. Requires separate QP_KOS_PUBLIC_DISCOVERY toggle,
 * real Cloudflare rate limiter, and private rate salt. The browser must present
 * explicit query-transmission consent. External metadata are never factual
 * findings, and no user history is written.
 *
 * Fixed, public, read-only provider APIs (not arbitrary user-supplied URLs):
 * Crossref works bibliographic metadata; U.S. Data.gov CKAN catalog.
 * An independent broad-web search API can be attached only with a paid-provider
 * key, separate explicit activation, and a trusted cost-budget authorizer.
 * Provider outages create explicit coverage gaps, not fabricated results.
 */
const make=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{
 'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',
 'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
 'X-Robots-Tag':'noindex, nofollow'
}});
const enabled=env=>env?.QP_KOS_PUBLIC_DISCOVERY==='enabled' &&
 typeof env?.QP_KOS_RATE_LIMITER?.limit==='function' &&
 typeof env?.QP_KOS_RATE_SALT==='string'&&env.QP_KOS_RATE_SALT.length>=24;
const wideEnabled=env=>env?.QP_KOS_WIDE_WEB_ENABLED==='enabled' &&
 typeof env?.QP_KOS_BRAVE_SEARCH_TOKEN==='string'&&env.QP_KOS_BRAVE_SEARCH_TOKEN.length>=20 &&
 typeof env?.QP_KOS_COST_GUARD?.authorize==='function';
const safeUrl=value=>{
 if(typeof value!=='string'||value.length>1800)return false;
 try{
  const u=new URL(value),h=u.hostname.toLowerCase();
  if(u.protocol!=='https:'||u.username||u.password||u.hash||!h||h==='localhost'||
   /\.(?:local|internal|lan)$/.test(h)||
   /^(?:127\.|10\.|192\.168\.|169\.254\.|172\.(?:1[6-9]|2\d|3[01])\.|\[(?:::1|fc|fd|fe80))/i.test(h))return false;
  const secret=new Set(['token','access_token','refresh_token','apikey','api_key','key',
   'secret','password','signature','sig','authorization','x-amz-signature']);
  return [...u.searchParams.keys()].every(k=>!secret.has(k.toLowerCase()));
 }catch{return false;}
};
const clean=s=>String(s||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,240);
async function boundedJson(url,fetcher,extraHeaders={}){
 const resp=await fetcher(url,{method:'GET',redirect:'error',cache:'no-store',
  headers:{'Accept':'application/json',...extraHeaders},signal:AbortSignal.timeout(6500)});
 if(!resp.ok||!(resp.headers.get('Content-Type')||'').includes('json'))
  throw Error('PROVIDER_NOT_READY');
 const reader=resp.body?.getReader();
 if(!reader)throw Error('STREAM_UNAVAILABLE');
 let read=0,chunks=[],size=0;
 try{
  while(true){
   const {value,done}=await reader.read();
   if(done)break;
   read++;size+=value.byteLength;
   if(size>600000||read>100)throw Error('BOUNDED_RESPONSE_EXCEEDED');
   chunks.push(value);
  }
 }finally{reader.releaseLock();}
 const joined=new Uint8Array(size);let offset=0;
 for(const chunk of chunks){joined.set(chunk,offset);offset+=chunk.byteLength;}
 return JSON.parse(new TextDecoder().decode(joined));
}
const isoDate=parts=>{
 if(!Array.isArray(parts)||!parts.length||!Array.isArray(parts[0]))return null;
 const [y,m,d]=parts[0];
 if(!Number.isInteger(y)||y<1600||y>2200)return null;
 return String(y).padStart(4,'0')+'-'+String(m||1).padStart(2,'0')+'-'+String(d||1).padStart(2,'0');
};
function crossref(data,observedDate){
 const source=data?.message?.items;
 if(!Array.isArray(source))throw Error('PROVIDER_SCHEMA_CHANGED');
 return source.slice(0,6).flatMap(item=>{
  const title=clean(Array.isArray(item.title)?item.title[0]:item.title);
  const url=item.URL;
  if(!title||!safeUrl(url))return [];
  return [{provider:'Crossref',sourceType:'SCHOLARLY_METADATA',title,
   url,identifier:clean(item.DOI),published:isoDate(item.published?.['date-parts']||
    item.created?.['date-parts']),observedDate,
   evidenceStatus:'PUBLIC_BIBLIOGRAPHIC_LEAD_UNVERIFIED',
   ttlClass:'SCHOLARLY_METADATA_RECHECK_ON_CHANGE'}];
 });
}
function dataGov(data,observedDate){
 const source=data?.result?.results;
 if(!data?.success||!Array.isArray(source))throw Error('PROVIDER_SCHEMA_CHANGED');
 return source.slice(0,6).flatMap(item=>{
  const slug=String(item.name||'');
  if(!/^[a-z0-9_-]{5,160}$/i.test(slug))return [];
  const url='https://catalog.data.gov/dataset/'+encodeURIComponent(slug);
  const title=clean(item.title);
  if(!title)return [];
  const published=/^\d{4}-\d{2}-\d{2}/.test(item.metadata_created||'')?
   item.metadata_created.slice(0,10):null;
  return [{provider:'Data.gov',sourceType:'OPEN_DATASET_CATALOG',title,
    url,identifier:slug,published,observedDate,
    evidenceStatus:'CATALOG_LEAD_NOT_DATASET_VERIFIED',
    ttlClass:'DATA_CATALOG_RECHECK_ON_CHANGE'}];
 });
}
function broadWeb(data,observedDate){
 const source=data?.web?.results;
 if(!Array.isArray(source))throw Error('PROVIDER_SCHEMA_CHANGED');
 return source.slice(0,6).flatMap(item=>{
  const title=clean(item.title),url=item.url;
  if(!title||!safeUrl(url))return [];
  return [{provider:'Brave Search',sourceType:'WIDE_PUBLIC_WEB_INDEX',title,url,
   identifier:clean(item.url),published:null,observedDate,
   evidenceStatus:'SEARCH_INDEX_LEAD_UNVERIFIED',
   ttlClass:'GENERAL_WEB_SOURCE_RECHECK_ON_CHANGE'}];
 });
}
export function onRequestGet({env}){
 return make({schema:'qp.kos.public-discovery-status.v1',configured:enabled(env),
  optionalWideWebConfigured:wideEnabled(env),publicPublication:false,
  scope:'BOUNDED_METADATA_SEARCH; WIDE_WEB_REQUIRES_SEPARATE_COST_AUTHORIZATION'});
}
export async function onRequestPost({request,env}){
 if(!enabled(env))return make({error:'PUBLIC_DISCOVERY_NOT_CONFIGURED'},503);
 let origin;
 try{origin=new URL(request.url).origin;}catch{return make({error:'INVALID_REQUEST_ORIGIN'},400);}
 if(request.headers.get('Origin')&&request.headers.get('Origin')!==origin)
  return make({error:'CROSS_ORIGIN_DENIED'},403);
 if(request.headers.get('Sec-Fetch-Site')==='cross-site')
  return make({error:'CROSS_SITE_DENIED'},403);
 if(!(request.headers.get('Content-Type')||'').toLowerCase().startsWith('application/json'))
  return make({error:'JSON_REQUIRED'},415);
 if(Number(request.headers.get('Content-Length')||0)>650)
  return make({error:'REQUEST_TOO_LARGE'},413);
 let query,requestWide=false;
 try{
  const body=await request.text();
  if(body.length>650)throw Error('REQUEST_TOO_LARGE');
  const parsed=JSON.parse(body);
  if(parsed.consent!==true||typeof parsed.query!=='string')return make({error:'EXPLICIT_CONSENT_REQUIRED'},400);
  query=parsed.query.trim();
  requestWide=parsed.mode==='broad';
  if(query.length<3||query.length>180||/[\x00-\x1f]/.test(query))
   return make({error:'INVALID_PUBLIC_QUERY'},400);
 }catch{return make({error:'INVALID_JSON'},400);}
 const ip=request.headers.get('CF-Connecting-IP');
 if(!ip||ip.length>65)return make({error:'RATE_LIMIT_IDENTITY_UNAVAILABLE'},503);
 let rateKey;
 try{
  const encoded=new TextEncoder().encode(env.QP_KOS_RATE_SALT+':'+ip);
  const digest=await crypto.subtle.digest('SHA-256',encoded);
  rateKey='kos:'+Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,'0')).join('');
  const r=await env.QP_KOS_RATE_LIMITER.limit({key:rateKey});
  if(r?.success!==true)return make({error:'PUBLIC_SEARCH_LIMIT_REACHED'},429);
 }catch{return make({error:'RATE_LIMIT_NOT_AVAILABLE'},503);}
 const observedDate=new Date().toISOString().slice(0,10);
 const providers=[
  {id:'Crossref',url:'https://api.crossref.org/works?query='+encodeURIComponent(query)+
   '&rows=6&select=DOI,title,URL,published,created',parser:crossref},
  {id:'Data.gov',url:'https://catalog.data.gov/api/3/action/package_search?q='+
   encodeURIComponent(query)+'&rows=6',parser:dataGov}
 ];
 const hits=[],providerErrors=[];
 if(requestWide){
  if(!wideEnabled(env)){providerErrors.push('WIDE_WEB_NOT_CONFIGURED');}
  else{
   try{
    const budget=await env.QP_KOS_COST_GUARD.authorize({provider:'Brave Search',units:1,key:rateKey});
    if(budget?.allowed===true){
     providers.push({id:'Brave Search',
      url:'https://api.search.brave.com/res/v1/web/search?q='+encodeURIComponent(query)+'&count=6',
      headers:{'X-Subscription-Token':env.QP_KOS_BRAVE_SEARCH_TOKEN},parser:broadWeb});
    }else providerErrors.push('WIDE_WEB_BUDGET_NOT_AUTHORIZED');
   }catch{providerErrors.push('WIDE_WEB_BUDGET_GATE_FAILED');}
  }
 }
 // Sequential requests limit concurrent load and make provider failures
 // independently reportable. No request ever fetches an arbitrary input URL.
 for(const provider of providers){
  try{
   const result=provider.parser(await boundedJson(provider.url,fetch,provider.headers),observedDate);
   for(const source of result){
    if(safeUrl(source.url)&&!hits.some(x=>x.url===source.url))hits.push(source);
   }
  }catch{providerErrors.push(provider.id);}
 }
 return make({schema:'qp.kos.public-discovery.v1',query,
  sources:hits.slice(0,18),providerErrors,observedDate,
  sourceState:'EXTERNAL_METADATA_ONLY',sourceCount:hits.length,
  claimsVerified:0,publicPublicationAuthorized:false,
  providerCount:providers.length,liveSearchScope:requestWide&&providers.some(p=>p.id==='Brave Search')
   ?'Crossref, Data.gov and limited broad-web search index metadata; not the whole web'
   :'Crossref and Data.gov metadata endpoints only; not the whole web'});
}
