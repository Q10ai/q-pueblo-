// Read-only, on-demand explorer. Reuses public indexes; no AI, telemetry or writes.
"use strict";
(()=>{
const valid=u=>typeof u==="string"&&/^\/(?!\/)[a-zA-Z0-9/_.,?=&#%+-]+$/.test(u)&&!u.includes("..")&&!/%(?:2f|5c|2e)/i.test(u);
const normalize=(inputs)=>{
 const out=new Map();
 for(const rows of inputs)for(const r of rows){
  if(!r||!valid(r.url)||typeof r.title!=="string"||!r.title.trim())continue;
  const key=r.url;const old=out.get(key);
  const entry={url:key,title:r.title,edition:typeof r.edition==="string"?r.edition:"",editionMeaning:r.editionMeaning||"",status:r.status||"",collections:Array.isArray(r.collections)?r.collections.filter(x=>typeof x==="string"):[],abstract:typeof r.abstract==="string"?r.abstract:"",download:valid(r.download)?r.download:"",id:typeof r.id==="string"?r.id:""};
  if(!old){out.set(key,entry);continue;}
  const preferred=entry.abstract&&(!old.abstract||entry.edition>=old.edition)?entry:old;
  out.set(key,{...preferred,collections:[...new Set([...old.collections,...entry.collections])]});
 }
 return [...out.values()].sort((a,b)=>b.edition.localeCompare(a.edition)||a.title.localeCompare(b.title));
};
if(typeof module!=="undefined")module.exports={normalize,valid};
if(typeof document==="undefined")return;
const panel=document.getElementById("ke-live-catalog");if(!panel)return;
const form=document.getElementById("ke-catalog-form"),q=document.getElementById("ke-catalog-q"),category=document.getElementById("ke-catalog-category"),list=document.getElementById("ke-catalog-results"),status=document.getElementById("ke-catalog-status"),more=document.getElementById("ke-catalog-more");
const el=(tag,t)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e};
const link=(label,url)=>{const a=el("a",label);a.href=url;return a};
const specs=[
 ["/v2/library-index.v1.json","qp.public-library-search.v1","documents"],
 ["/v2/research-papers.v1.json","qp.kos.authored-papers.v1","papers"],
 ["/v2/research/aspen-acres-packets.v1.json","qp.aspen.public-packets.v1","papers"],
 ["/v2/research/knowledge-editions.v1.json","qp.public-knowledge-editions.v1","papers"]
];
let rows=[],started=false,limit=24,missing=[];
function render(){
 const terms=q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
 const hits=rows.filter(r=>(!category.value||r.collections.includes(category.value))&&terms.every(t=>(r.title+" "+r.abstract+" "+r.status).toLowerCase().includes(t)));
 list.replaceChildren();
 for(const r of hits.slice(0,limit)){
  const item=el("li"),d=el("details"),s=el("summary",r.title);d.append(s);
  d.append(el("p",r.edition?("Edition: "+r.edition+" · "+r.editionMeaning):"Edition date not available"),el("p",r.status||"Check original research for evidence status."));
  if(r.abstract)d.append(el("p",r.abstract));
  const p=el("p");p.append(link("Open complete record and evidence",r.url));if(r.download)p.append(document.createTextNode(" · "),link("Download research",r.download));d.append(p);
  item.append(d);list.append(item);
 }
 status.textContent=hits.length+" matching distinct links of "+rows.length+" available in loaded indexes. Links are not unique investigations."+(missing.length?" Some indexes unavailable: "+missing.join(", ")+".":"");
 more.hidden=limit>=hits.length;
}
async function load(){
 if(started||!panel.open)return;started=true;
 status.textContent="Loading existing public research indexes…";
 const results=await Promise.allSettled(specs.map(async ([url,schema,key])=>{const res=await fetch(url,{credentials:"omit"});if(!res.ok)throw Error(url);const data=await res.json();if(data.schema!==schema||!Array.isArray(data[key]))throw Error(url);return data[key]}));
 missing=results.flatMap((r,i)=>r.status==="rejected"?[specs[i][0].split("/").pop()]:[]);
 const extra=await fetch("/v2/rye-mountain-park.v1.json",{credentials:"omit"}).then(r=>r.ok?r.json():null).catch(()=>null);
 rows=normalize([...results.filter(r=>r.status==="fulfilled").map(r=>r.value),extra?.schema==="qp.pueblo.living-investigation.v1"?[{title:extra.displayTitle,url:"/v2/rye-mountain-park.html",edition:extra.asOf,status:extra.status,abstract:extra.confidenceBoundary,collections:["living","pages"]}]:[]]);
 form.hidden=false;render();
}
panel.addEventListener("toggle",load);if(panel.open)load();
form.addEventListener("submit",e=>{e.preventDefault();limit=24;render()});
category.addEventListener("change",()=>{limit=24;render()});
more.addEventListener("click",()=>{limit+=24;render()});
})();
