// Exact-source publication CI gate; read-only, no token or response logging.
import {pathToFileURL} from 'node:url';
export const required=Object.freeze(['validate-v2-rebuild.yml','browser-audit.yml','validate.yml','launch-checks.yml','pages-deployment.yml']);
export function classifyRuns(sha,runs){
 if(!/^[a-f0-9]{40}$/.test(sha)||!Array.isArray(runs))return {code:1,reason:'invalid status response'};
 let pending=[];
 for(const file of required){
  const matches=runs.filter(x=>x&&x.head_sha===sha&&x.path==='.github/workflows/'+file);
  if(matches.some(x=>!Number.isSafeInteger(x.id)))return {code:1,reason:'invalid run identity'};
  const latest=matches.sort((a,b)=>b.id-a.id)[0];
  if(!latest){pending.push(file);continue;}
  if(latest.status==='completed'){
   if(latest.conclusion!=='success')return {code:1,reason:'terminal CI failure: '+file};
  }else if(['queued','in_progress','requested','waiting','pending'].includes(latest.status)){pending.push(file);}
  else return {code:1,reason:'unknown workflow state: '+file};
 }
 return pending.length?{code:75,reason:'pending: '+pending.join(', ')}:{code:0,reason:'all five exact-revision workflows passed'};
}
async function main(){
 const sha=process.env.QP_SOURCE_SHA,token=process.env.GH_TOKEN;
 if(!/^[a-f0-9]{40}$/.test(sha||'')||!token){console.error('Exact source revision and read-only GitHub token required');return 1;}
 const url='https://api.github.com/repos/Q10ai/q-pueblo-/actions/runs?head_sha='+sha+'&per_page=100';
 let r;
 try{r=await fetch(url,{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'},signal:AbortSignal.timeout(20000)});}
 catch{console.error('Transient CI status transport error');return 76;}
 if(r.status===429||r.status>=500){console.error('Temporary CI status service failure: '+r.status);return 76;}
 if(!r.ok){console.error('CI status access failed: '+r.status);return 1;}
 let data;
 try{data=await r.json();}catch{console.error('Invalid CI status payload');return 1;}
 if(!data||!Array.isArray(data.workflow_runs)||data.total_count>100){console.error('Incomplete CI status coverage');return 1;}
 const d=classifyRuns(sha,data.workflow_runs);console.log(d.reason);return d.code;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)process.exitCode=await main();
