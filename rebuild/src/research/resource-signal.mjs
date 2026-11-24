// Q Pueblo only: pure offline resource-signal gate. No network, PII or publication.
const PROJECT="Q Pueblo";
const allowed=new Set(["official-notice","official-provider-offer","official-program"]);
const time=x=>typeof x==="string"&&/[zZ]|[+-]\d\d:\d\d$/.test(x)&&Number.isFinite(Date.parse(x))?Date.parse(x):null;
const safeUrl=x=>typeof x==="string"&&x.length<=1024&&/^https:\/\/[a-z0-9.-]+(?:\/|$)/i.test(x)&&!/^https:\/\/(?:localhost|127\.|10\.|192\.168\.|172\.)/i.test(x);
const f=x=>typeof x==="string"&&x.length>0&&x.length<=300;
export function assessSignal(s,{asOf,project=PROJECT}={}){
 const failures=[];
 if(!s||typeof s!=="object"||Array.isArray(s))return {status:"HOLD",failures:["SCHEMA"]};
 if(project!==PROJECT||s.project_id!==PROJECT)failures.push("PROJECT_ISOLATION");
 if(!f(s.id)||!f(s.title)||!f(s.source_publisher))failures.push("IDENTITY");
 if(!safeUrl(s.primary_url))failures.push("PUBLIC_PRIMARY_URL");
 if(!allowed.has(s.kind)||s.rights!=="public-citation")failures.push("RIGHTS_OR_TYPE");
 if(s.private_data===true)failures.push("PRIVATE_DATA");
 if(s.original_source_checked!==true)failures.push("UNVERIFIED_ORIGINAL");
 const now=time(asOf),captured=time(s.captured_at),due=time(s.review_due);
 if(now===null||captured===null||due===null||captured>due||captured>now)failures.push("TIME_INVALID");
 else if(now>=due)failures.push("EXPIRED");
 if(s.contradiction_open===true)failures.push("CONTRADICTION");
 if(s.eligibility_confirmed!==true)failures.push("ELIGIBILITY_UNKNOWN");
 if(failures.length)return {status:"HOLD",failures,authority:"NONE"};
 return {status:"HUMAN_REVIEW",failures:[],authority:"NONE",can_publish:false};
}
export function classifyNotice(s,asOf){
 const assessed=assessSignal(s,{asOf});
 if(assessed.status!=="HUMAN_REVIEW")return {...assessed,display:"Do not present as current verified eligibility"};
 const opening=time(s.opening_at),now=time(asOf);
 if(opening!==null){
  if(now>=opening)return {...assessed,display:"Opening time has passed; recheck current status"};
  return {...assessed,display:"Scheduled window; access and eligibility still subject to authority confirmation"};
 }
 return {...assessed,display:"Program information; eligibility and current terms require confirmation"};
}
export function freshness(s,asOf){
 const now=time(asOf),due=time(s?.review_due);
 if(now===null||due===null)return "INVALID";
 return now>=due?"STALE":due-now<=86400000?"RECHECK_SOON":"FRESH";
}
