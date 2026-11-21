import fs from "node:fs";
const entries=JSON.parse(fs.readFileSync("release-audit/v2-source-urls.json","utf8"));
const output=[],concurrency=5,timeoutMs=9000;
async function request(url,method){
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),timeoutMs);
 try{
  const r=await fetch(url,{method,redirect:"follow",signal:c.signal,headers:{
   "User-Agent":"Q-Pueblo-Public-Source-Link-Check/1.0 (public interest verification)",
   Accept:"text/html,application/pdf,application/json,*/*"
  }});
  return {status:r.status,finalURL:r.url};
 }catch(e){return {error:e.name==="AbortError"?"timeout":"network-or-tls"};}
 finally{clearTimeout(timer);}
}
async function inspect(item){
 const initial=await request(item.url,"HEAD");
 let best=initial;
 if(initial.error||[403,405,406,429,501,404,410].includes(initial.status))best=await request(item.url,"GET");
 const state=best.status>=200&&best.status<400?"REACHABLE":
   [404,410].includes(best.status)?"CONFIRMED_MISSING":
   "MANUAL_RECHECK";
 return {url:item.url,issues:item.issues,status:best.status||null,
  check:state,reason:best.error||null,redirectedTo:best.finalURL||null};
}
let index=0;
async function runner(){
 while(index<entries.length){const n=index++;output[n]=await inspect(entries[n]);}
}
await Promise.all(Array.from({length:Math.min(concurrency,entries.length)},runner));
const summary={
 checkedAt:new Date().toISOString(),sourceCount:entries.length,
 reachable:output.filter(x=>x.check==="REACHABLE").length,
 missing:output.filter(x=>x.check==="CONFIRMED_MISSING").length,
 manual:output.filter(x=>x.check==="MANUAL_RECHECK").length,
 note:"HTTP response audit, not substantive claim verification. Publisher anti-bot or TLS failures require human recheck."
};
fs.mkdirSync("release-audit",{recursive:true});
fs.writeFileSync("release-audit/v2-link-check.json",JSON.stringify({summary,results:output},null,2)+"\n");
console.log(JSON.stringify(summary));
for(const r of output.filter(x=>x.check!=="REACHABLE"))console.log(r.check+" "+(r.status||r.reason)+" "+r.url);
if(summary.missing){console.error("Confirmed source URLs missing; release blocked pending correction.");process.exitCode=1;}
