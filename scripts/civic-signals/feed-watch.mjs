import {createHash} from 'node:crypto';
import {triage} from './source-triage.mjs';
const limit=512*1024;
export async function collect(registry,{fetcher=fetch,now=()=>new Date().toISOString(),cursor={}}={}){
 const rows=registry.filter(s=>s.mode==='authorized-feed'&&s.approved===true);
 if(rows.length>16)throw Error('source budget exceeded');
 const observations=[],details=[];
 for(const s of rows){
  const checkedAt=now();
  try{
   const u=new URL(s.feed);
   if(u.protocol!=='https:'||u.username||u.password||!['www.youtube.com','www.koaa.com'].includes(u.hostname))throw Error('host not allowed');
   if(u.hostname==='www.youtube.com'&&(u.pathname!=='/xml/feeds/videos.xml'||!/^UC[A-Za-z0-9_-]{22}$/.test(u.searchParams.get('channel_id')||'')||[...u.searchParams.keys()].length!==1))throw Error('video feed not allowed');
   if(u.hostname==='www.koaa.com'&&(u.pathname!=='/news.rss'||u.search))throw Error('news feed not allowed');
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
   try{
    const response=await fetcher(u.href,{redirect:'error',signal:controller.signal,headers:{Accept:'application/atom+xml, application/rss+xml, application/xml, text/xml','User-Agent':'QPueblo-public-feed-watch/1.0 (read-only metadata)'}});
    if(!response.ok)throw Error('HTTP '+response.status);
    const type=response.headers.get('content-type')||'';
    if(!/xml|rss|atom/i.test(type))throw Error('not a feed content type');
    if(Number(response.headers.get('content-length'))>limit)throw Error('feed exceeds byte budget');
    const reader=response.body.getReader();const chunks=[];let size=0;
    try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit)throw Error('feed exceeds byte budget');chunks.push(Buffer.from(value));}}finally{await reader.cancel().catch(()=>{});}
    const body=Buffer.concat(chunks).toString('utf8');
    if(!/<(?:feed|rss)(?:\s|>)/i.test(body)||/<!DOCTYPE|<!ENTITY/i.test(body))throw Error('unexpected feed format');
    const digest=createHash('sha256').update(body).digest('hex');
    observations.push({sourceId:s.id,checkedAt,state:'ok',digest});
    details.push({sourceId:s.id,checkedAt,status:'ok',bytes:size,digest});
   }finally{clearTimeout(timer);}
  }catch(e){observations.push({sourceId:s.id,checkedAt,state:'unavailable'});details.push({sourceId:s.id,checkedAt,status:'unavailable',reason:String(e.message).slice(0,100)});}
 }
 return {...triage(registry,observations,cursor),details,mode:'READ_ONLY_FEED_HASHES_NOT_CONTENT_OR_COMMENTS',commentCollection:false};
}
