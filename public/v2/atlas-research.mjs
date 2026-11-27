function createAtlas(){
 const fail=m=>{throw new Error(m)};
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(x);
 const finite=x=>typeof x==="number"&&Number.isFinite(x);
 const classes=["OBSERVED","CALCULATED","INFERRED","SIMULATED","ILLUSTRATIVE","UNKNOWN"];
 const fields=["id","version","sourceId","concept","units","period","boundary","classification","rights"];
 function layer(x){
  if(!x||typeof x!=="object"||fields.some(k=>!id(x[k])))fail("invalid layer descriptor");
  if(!classes.includes(x.classification)||!["PUBLIC_REUSE","LOCAL_ONLY","RESTRICTED","UNKNOWN"].includes(x.rights))fail("invalid status or rights");
  return Object.fromEntries(fields.map(k=>[k,x[k]]));
 }
 function compatibility(a,b){
  a=layer(a);b=layer(b);
  const mismatches=["concept","units","period","boundary"].filter(k=>a[k]!==b[k]);
  return {compatible:mismatches.length===0,mismatches,identityEstablished:false,causationEstablished:false};
 }
 function allocate({source,target,rows,edges,method,weightSourceId}){
  source=layer(source);target=layer(target);
  if(source.concept!==target.concept||source.units!==target.units||source.period!==target.period)fail("incompatible concept, units or period");
  if(!["PUBLIC_REUSE","LOCAL_ONLY"].includes(source.rights)||!["PUBLIC_REUSE","LOCAL_ONLY"].includes(target.rights))fail("rights unresolved");
  if(!["OBSERVED","ILLUSTRATIVE"].includes(source.classification)||source.classification!==target.classification)fail("source classification not supported");
  if(!["AREA","ANCILLARY","REVIEWED_PARTITION"].includes(method)||!id(weightSourceId))fail("weight provenance required");
  if(!Array.isArray(rows)||!rows.length||rows.length>10000||!Array.isArray(edges)||edges.length>50000)fail("bounds");
  const by=new Map(),totals=new Map(),seen=new Set(),sums=new Map();
  for(const row of rows){if(!row||!id(row.id)||by.has(row.id)||!finite(row.value)||row.value<0||row.value>1e12||row.kind!=="COUNT")fail("invalid extensive count");by.set(row.id,row.value);}
  for(const e of edges)if(!e||!by.has(e.from)||!id(e.to)||!finite(e.weight)||e.weight<0||e.weight>1)fail("invalid edge");
  const ordered=[...edges].sort((a,b)=>(a.from<b.from?-1:a.from>b.from?1:a.to<b.to?-1:a.to>b.to?1:0));
  for(const e of ordered){
   if(!e||!by.has(e.from)||!id(e.to)||!finite(e.weight)||e.weight<0||e.weight>1)fail("invalid edge");
   const key=JSON.stringify([e.from,e.to]);if(seen.has(key))fail("duplicate edge");seen.add(key);
   const s=(sums.get(e.from)||0)+e.weight;if(s>1+1e-12)fail("over-allocation");sums.set(e.from,s);
   totals.set(e.to,(totals.get(e.to)||0)+by.get(e.from)*e.weight);
  }
  const residual=[...by.keys()].sort().map(k=>({source:k,value:by.get(k)*Math.max(0,1-(sums.get(k)||0))}));
  const values=[...totals.keys()].sort().map(k=>({target:k,value:totals.get(k)}));
  const original=[...by.keys()].sort().reduce((s,k)=>s+by.get(k),0);
  const allocated=values.reduce((s,x)=>s+x.value,0),unallocated=residual.reduce((s,x)=>s+x.value,0);
  if(Math.abs(original-allocated-unallocated)>1e-10*Math.max(1,original))fail("conservation");
  return {schema:"q10.atlas.allocation.v0.1",classification:source.classification==="ILLUSTRATIVE"?"ILLUSTRATIVE":"CALCULATED",source,target,method,weightSourceId,values,residual,original,allocated,unallocated,uncertainty:"UNKNOWN",geometryVerified:false,publicationAuthorized:false,limitations:["Weights supplied by caller; geographic partition not verified","Not suitable for rates or unreviewed consequential decisions"]};
 }
 function pureNash(a,b){
  if(!Array.isArray(a)||!Array.isArray(b)||!a.length||a.length>50||a.length!==b.length||!Array.isArray(a[0])||!a[0].length||a[0].length>50)fail("matrix shape");
  const m=a.length,n=a[0].length;
  for(const matrix of [a,b])for(const row of matrix)if(!Array.isArray(row)||row.length!==n||Array.from(row).some(x=>!finite(x)||Math.abs(x)>1e12))fail("invalid payoff");
  const equilibria=[];
  for(let i=0;i<m;i++)for(let j=0;j<n;j++)if(a.every(row=>row[j]<=a[i][j])&&b[i].every(v=>v<=b[i][j]))equilibria.push([i,j]);
  return {schema:"q10.atlas.strategy.v0.1",classification:"SIMULATED",equilibria,scope:"PURE_TWO_PLAYER_FINITE_ONLY",publicationAuthorized:false};
 }
 function water({supply,demand,growth,loss,conservation}){
  if([supply,demand,growth,loss,conservation].some(v=>!finite(v))||supply<0||demand<0||supply>1e12||demand>1e12||growth<0||growth>1||loss<0||loss>1||conservation<0||conservation>1)fail("invalid scenario");
  const available=supply*(1-loss),required=demand*(1+growth)*(1-conservation);
  return {classification:"SIMULATED",units:"synthetic units",available,required,balance:available-required,publicationAuthorized:false};
 }
 return {layer,compatibility,allocate,pureNash,water};
}
export const {layer,compatibility,allocate,pureNash,water}=createAtlas();


/* Atlas research interface: no requests, storage, or external map embedding. */
if(typeof document!=="undefined"){
 const root=document.getElementById("atlas-research");
 if(root){
 const $=id=>root.querySelector("#"+id);
 const list=$("ar-source"),search=$("ar-search"),pick=$("ar-pick"),short=$("ar-shortlist"),msg=$("ar-source-status");
 const options=Array.from(list.options).map(x=>x.cloneNode(true)),selected=new Map();
 function filter(){
  const q=search.value.trim().toLowerCase();
  const matches=options.filter(x=>(x.textContent+" "+x.dataset.purpose).toLowerCase().includes(q));
  list.replaceChildren(...matches.map(x=>x.cloneNode(true)));
  pick.disabled=!matches.length;
  msg.textContent=matches.length+" matching source links · "+selected.size+" selected. External data not loaded.";
 }
 function refresh(){
  short.replaceChildren();
  for(const [url,entry] of selected){
   const li=document.createElement("li"),a=document.createElement("a"),p=document.createElement("span"),button=document.createElement("button");
   a.href=url;a.textContent=entry.name;a.target="_blank";a.rel="noopener noreferrer";
   p.textContent=" — "+entry.purpose+"; verify date, coverage and reuse rights at provider.";
   button.type="button";button.textContent="Remove";button.setAttribute("aria-label","Remove "+entry.name);
   button.addEventListener("click",()=>{selected.delete(url);refresh();filter();pick.focus();});
   li.append(a,p,document.createTextNode(" "),button);short.append(li);
  }
  if(!selected.size){const li=document.createElement("li");li.textContent="No sources selected yet.";short.append(li);}
 }
 pick.addEventListener("click",()=>{
  const o=list.selectedOptions[0];if(!o)return;
  const url=new URL(o.value);
  if(url.protocol!=="https:"||url.username||url.password){msg.textContent="Source link not supported.";return;}
  if(selected.has(url.href)){msg.textContent="Already selected.";return;}
  if(selected.size>=8){msg.textContent="Choose up to eight sources; remove one first.";return;}
  selected.set(url.href,{name:o.textContent,purpose:o.dataset.purpose});refresh();filter();
 });
 $("ar-clear").addEventListener("click",()=>{selected.clear();refresh();filter();});
 search.addEventListener("input",filter);
 const source={id:"source-zone",version:"v1",sourceId:"synthetic-fixture",concept:"population",units:"people",period:"2020",boundary:"old",classification:"ILLUSTRATIVE",rights:"LOCAL_ONLY"};
 function recalc(){
  const n=$("ar-count").valueAsNumber,a=$("ar-a").valueAsNumber,b=$("ar-b").valueAsNumber;
  const t={...source,id:"target-zone",boundary:"new",period:$("ar-period").value};
  const vals=["ar-total-a","ar-total-b","ar-residual"];
  try{
   if(![n,a,b].every(Number.isFinite)||n<0||n>1000000||a<0||b<0||a>100||b>100)throw Error("Enter valid nonnegative values within the displayed limits.");
   const r=allocate({source,target:t,rows:[{id:"zone",kind:$("ar-kind").value,value:n}],edges:[{from:"zone",to:"A",weight:a/100},{from:"zone",to:"B",weight:b/100}],method:"AREA",weightSourceId:"synthetic-fixture"});
   const values=[r.values.find(v=>v.target==="A").value,r.values.find(v=>v.target==="B").value,r.unallocated];
   vals.forEach((id,i)=>$(id).textContent=values[i].toLocaleString(undefined,{maximumFractionDigits:2}));
   $("ar-rect-a").setAttribute("width",String(a*3));$("ar-rect-b").setAttribute("x",String(20+a*3));$("ar-rect-b").setAttribute("width",String(b*3));$("ar-boundary").setAttribute("x1",String(20+a*3));$("ar-boundary").setAttribute("x2",String(20+a*3));$("ar-figure").hidden=false;
   $("ar-result").textContent="Compatible fictional count allocation. Uncertainty unknown; input weights are assumed, not measured. No real geographic conclusion.";
  }catch(e){
   vals.forEach(id=>$(id).textContent="Unavailable");$("ar-figure").hidden=true;$("ar-result").textContent="Comparison blocked: "+e.message;
  }
 }
 for(const id of ["ar-count","ar-a","ar-b","ar-period","ar-kind"])$(id).addEventListener("input",recalc);
 $("ar-reset").addEventListener("click",()=>{$("ar-count").value=100;$("ar-a").value=60;$("ar-b").value=30;$("ar-period").value="2020";$("ar-kind").value="COUNT";recalc();});
 filter();refresh();recalc();
 }
}
