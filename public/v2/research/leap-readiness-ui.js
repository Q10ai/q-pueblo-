(function(){'use strict';
const form=document.getElementById('leap-form'),result=document.getElementById('leap-result'),download=document.getElementById('leap-download');
if(!form||!result||!download||!window.QPLeap)return;
let report=null;
function evaluate(){
 const fd=new FormData(form),checks={};
 for(const key of QPLeap.dimensions)checks[key]={state:fd.get(key),evidence:fd.get(key+'-evidence')};
 report=QPLeap.assess({goal:fd.get('goal'),measure:fd.get('measure'),checks});
 result.replaceChildren();
 const summary=document.createElement('p');summary.textContent=report.outcome==='DEFINE_GOAL'?'Define a measurable outcome first.':report.outcome==='PREPARE'?'Preparation is incomplete. Work on the outstanding conditions before attempting the leap.':'All six conditions are marked ready with your supporting notes. Seek the appropriate human review and authorization before action.';
 result.append(summary);
 if(report.blockers.length){const list=document.createElement('ul');for(const b of report.blockers){const li=document.createElement('li');li.textContent=b.dimension.replace(/^./,x=>x.toUpperCase())+': '+(b.state==='unknown'?'not established':'not ready');list.append(li);}result.append(list);}
 const limit=document.createElement('p');limit.textContent='Self-assessment only. No independent evidence check, authorization, execution or verified accomplishment has occurred.';result.append(limit);download.disabled=false;
}
form.addEventListener('submit',e=>{e.preventDefault();evaluate();});
form.addEventListener('input',()=>{report=null;download.disabled=true;result.textContent='Inputs changed. Reassess to update your preparation record.';});
download.addEventListener('click',()=>{if(!report)return;const blob=new Blob([JSON.stringify(report,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='q-pueblo-leap-preparation.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);});
})();
