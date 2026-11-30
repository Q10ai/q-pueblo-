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

function visualModel(){
 const presets={
  water:{title:"Water resource balance",unit:"fictional water units",s:[120,75,45],d:[100,90,40]},
  energy:{title:"Energy capacity balance",unit:"fictional energy units",s:[95,125,55],d:[110,95,50]},
  services:{title:"Service capacity balance",unit:"fictional service slots",s:[75,110,65],d:[90,100,70]}
 };
 const zones=["North district","Central district","South district"],views=["map","bars","timeline","flow","network","matrix","table"];
 const esc=x=>String(x).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
 const num=x=>Number(x.toFixed(2)),fmt=x=>num(x).toLocaleString("en-US",{maximumFractionDigits:2});
 const palette={ink:"#182e3a",muted:"#526873",blue:"#246a80",gold:"#a95115",light:"#e4edf0",green:"#216c54",red:"#9f3c36",paper:"#fff"};
 function model(p){
  if(!p||!Object.hasOwn(presets,p.domain)||!["all","0","1","2"].includes(p.zone)||!Number.isInteger(p.period)||p.period<0||p.period>4||[p.growth,p.loss,p.conservation].some(x=>typeof x!=="number"||!Number.isFinite(x)||x<0||x>50))throw Error("Invalid model parameters");
  const preset=presets[p.domain],rows=[];
  for(let t=0;t<5;t++)for(let i=0;i<3;i++){
   const supply=preset.s[i]*(1-p.loss/100),baseline=preset.d[i]*(1+p.growth/100)**t,alternative=baseline*(1-p.conservation/100);
   const served=Math.min(supply,alternative),unmet=Math.max(0,alternative-supply),spare=Math.max(0,supply-alternative);
   rows.push({period:t,zone:String(i),district:zones[i],supply,baseline,alternative,baselineUnmet:Math.max(0,baseline-supply),served,unmet,spare});
  }
  const scoped=rows.filter(r=>p.zone==="all"||r.zone===p.zone),current=scoped.filter(r=>r.period===p.period);
  const keys=["supply","baseline","alternative","baselineUnmet","served","unmet","spare"];
  const sum=rs=>Object.fromEntries(keys.map(k=>[k,rs.reduce((s,r)=>s+r[k],0)]));
  return {schema:"q10.atlas.visual-model.v0.2",classification:"SIMULATED_SYNTHETIC",title:preset.title,unit:preset.unit,parameters:{domain:p.domain,zone:p.zone,period:p.period,growth:p.growth,loss:p.loss,conservation:p.conservation},scope:p.zone==="all"?"All districts":zones[Number(p.zone)],rows:scoped,current,totals:sum(current),timeline:Array.from({length:5},(_,period)=>({period,...sum(scoped.filter(r=>r.period===period))})),limitations:["Fictional resource balances; no actual geography, forecast or measured relationship.","District spare capacity is not transferred between districts.","Uncertainty unknown; assumptions are not calibrated."],publicationAuthorized:false};
 }
 const text=(x,y,s,size=15,weight=400,fill=palette.ink,anchor="start")=>`<text x="${x}" y="${y}" font-family="system-ui,sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;
 const rect=(x,y,w,h,fill,stroke="none",rx=5)=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`;
 const line=(x,y,x2,y2,stroke=palette.muted,width=1,dash="")=>`<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" ${dash?'stroke-dasharray="'+dash+'"':""}/>`;
 const header=(m,title,sub)=>rect(0,0,720,400,palette.paper,"#c7d4d9",12)+text(24,30,"ATLAS / RESEARCH MODEL",12,700,palette.blue)+text(24,58,title,23,700)+text(24,80,sub,13,400,palette.muted)+line(24,92,696,92,"#c7d4d9")+text(24,378,"SIMULATED / SYNTHETIC · "+m.unit,12,700,palette.red);
 function render(m,view,opts={}){
  if(!views.includes(view)||view==="table")throw Error("Unsupported visual format");
  let s=header(m,{map:"District overlay schematic",bars:"Baseline versus alternative",timeline:"Resource balance over time",flow:"Resource accounting flows",network:"Model dependency network",matrix:"District × period deficit matrix"}[view],m.scope+" · Period "+(m.parameters.period+1)+" of 5");
  const max=Math.max(1,...m.timeline.flatMap(t=>[t.baseline,t.alternative,t.supply,t.baselineUnmet,t.unmet]));
  if(view==="map"){
   const colors=[palette.blue,palette.green,palette.gold];
   for(let i=0;i<3;i++){
    const r=m.current.find(x=>x.zone===String(i)),x=28+i*223;
    s+=rect(x,113,211,212,r?"#eef4f6":"#f0f0f0",r?colors[i]:"#a7b3b6",10)+text(x+12,141,zones[i],16,700);
    if(!r){s+=text(x+12,172,"Outside selection",13,400,palette.muted);continue;}
    const layers=[["Supply",r.supply,colors[0]],["Demand",r.alternative,colors[1]],["Unmet",r.unmet,colors[2]]].filter((_,j)=>!opts.layers||opts.layers[j]);
    layers.forEach(([name,v,c],j)=>{const y=168+j*47;s+=text(x+12,y,name+" "+fmt(v),13,600)+rect(x+12,y+9,185,11,"#d5e0e3")+rect(x+12,y+9,185*v/max,11,c);});
   }
   s+=text(28,347,"Schematic districts · no real locations · common scale 0–"+fmt(max),13,400,palette.muted);
  }else if(view==="bars"){
   const rows=[["Supply",m.totals.supply,palette.blue],["Baseline demand",m.totals.baseline,palette.muted],["Alternative demand",m.totals.alternative,palette.green],["Baseline unmet",m.totals.baselineUnmet,palette.red],["Alternative unmet",m.totals.unmet,palette.gold]];
   rows.forEach(([name,v,c],i)=>{const y=115+i*44;s+=text(25,y+18,name,14,600)+rect(195,y,420,24,palette.light)+rect(195,y,420*v/max,24,c)+text(690,y+18,fmt(v),15,700,palette.ink,"end");});
   s+=text(195,353,"0",12)+text(615,353,fmt(max),12,400,palette.muted,"end");
  }else if(view==="timeline"){
   const x=t=>70+t*145,y=v=>320-190*v/max;
   for(let i=0;i<=4;i++){const v=max*i/4;s+=line(70,y(v),650,y(v),"#d1dde1")+text(62,y(v)+4,fmt(v),11,400,palette.muted,"end");}
   s+=line(x(m.parameters.period),115,x(m.parameters.period),323,palette.gold,2,"5 4");
   for(const [key,c] of [["supply",palette.blue],["baseline",palette.muted],["alternative",palette.green]]){
    s+=`<polyline points="${m.timeline.map(t=>x(t.period)+","+y(t[key])).join(" ")}" fill="none" stroke="${c}" stroke-width="3"/>`;
    m.timeline.forEach(t=>{s+=`<circle cx="${x(t.period)}" cy="${y(t[key])}" r="4.5" fill="${c}" stroke="#fff"><title>${esc(key)}: ${fmt(t[key])}</title></circle>`;});
   }
   m.timeline.forEach(t=>{s+=text(x(t.period),341,"P"+(t.period+1),13,600,palette.ink,"middle");});
   [["Supply",palette.blue],["Baseline demand",palette.muted],["Alternative demand",palette.green]].forEach(([n,c],i)=>{s+=line(70+i*205,106,90+i*205,106,c,4)+text(96+i*205,110,n,12);});
  }else if(view==="flow"){
   const t=m.totals,scale=470/Math.max(1,t.supply,t.alternative);
   const row=(name,y,total,parts)=>{
    s+=text(28,y+18,name,17,700)+text(690,y+18,fmt(total),17,700,palette.ink,"end")+rect(190,y,470,40,palette.light);
    let x=190;parts.forEach(([n,v,c])=>{const w=v*scale;s+=rect(x,y,w,40,c,"#fff",0);if(w>=82)s+=text(x+w/2,y+26,fmt(v),14,700,"#fff","middle");x+=w;});
   };
   row("Supply",136,t.supply,[["Served",t.served,palette.green],["Spare",t.spare,palette.blue]]);
   row("Demand",236,t.alternative,[["Served",t.served,palette.green],["Unmet",t.unmet,palette.gold]]);
   if(t.served>0)s+=rect(190,176,t.served*scale,60,"#216c5420","none",0)+line(190,176,190,236,palette.green,1,"4 4")+line(190+t.served*scale,176,190+t.served*scale,236,palette.green,1,"4 4");
   [["Served",t.served,palette.green],["Spare",t.spare,palette.blue],["Unmet",t.unmet,palette.gold]].forEach(([n,v,c],i)=>{s+=rect(28+i*225,302,13,13,c)+text(49+i*225,314,n+" "+fmt(v),15,600);});
   s+=text(28,347,"Common scale · supply = served + spare · demand = served + unmet",13,400,palette.muted);
  }else if(view==="network"){
   const nodes=[[30,125,"Supply loss",fmt(m.parameters.loss)+"%"],[30,210,"Growth",fmt(m.parameters.growth)+"%"],[30,295,"Conservation",fmt(m.parameters.conservation)+"%"],[276,140,"Available supply",fmt(m.totals.supply)],[276,270,"Adjusted demand",fmt(m.totals.alternative)],[520,204,"Unmet demand",fmt(m.totals.unmet)]];
   [[205,151,276,166],[205,236,276,296],[205,321,276,296],[451,166,520,230],[451,296,520,230]].forEach(a=>{s+=line(...a,palette.blue,2);});
   nodes.forEach(([x,y,n,v])=>{s+=rect(x,y,175,58,"#eef4f6",palette.blue,8)+text(x+9,y+21,n,13,700)+text(x+9,y+44,v,17,700,palette.blue);});
   s+=text(25,360,"Equation dependencies only · no inferred real-world causation",12,400,palette.muted);
  }else if(view==="matrix"){
   const mx=Math.max(1,...m.rows.map(r=>r.unmet)); const rs=zones.map((z,i)=>({z,i})).filter(x=>m.parameters.zone==="all"||String(x.i)===m.parameters.zone);
   for(let t=0;t<5;t++)s+=text(230+t*99,125,"P"+(t+1),15,700,palette.ink,"middle");
   rs.forEach(({z,i},j)=>{const y=145+j*63;s+=text(24,y+30,z,14,600);for(let t=0;t<5;t++){const v=m.rows.find(r=>r.zone===String(i)&&r.period===t).unmet;const x=183+t*99;s+=rect(x,y,94,52,`rgb(${Math.round(248-40*v/mx)},${Math.round(241-101*v/mx)},${Math.round(222-130*v/mx)})`,t===m.parameters.period?palette.ink:"#b0bfc3",4)+text(x+47,y+32,fmt(v),15,700,palette.ink,"middle");}});
   s+=text(24,349,"Exact values shown · darker cells indicate higher unmet demand",13,400,palette.muted);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 400" role="img" aria-label="${esc(view+" — "+m.title+", "+m.scope+", synthetic simulation")}"><title>${esc(m.title+" — "+view)}</title>${s}</svg>`;
 }
 function csv(m){return ["classification,domain,unit,period,district,supply,baseline_demand,alternative_demand,baseline_unmet,served,unmet,spare",...m.rows.map(r=>[m.classification,m.parameters.domain,m.unit,r.period+1,r.district,...["supply","baseline","alternative","baselineUnmet","served","unmet","spare"].map(k=>r[k])].join(","))].join("\n")+"\n";}
 function spec(m){return {$schema:"https://vega.github.io/schema/vega-lite/v5.json",title:m.title+" (synthetic; "+m.unit+")",description:m.limitations.join(" "),data:{values:m.timeline.flatMap(t=>["supply","baseline","alternative"].map(k=>({period:t.period+1,measure:k,value:t[k]})))},mark:{type:"line",point:true},encoding:{x:{field:"period",type:"ordinal",title:"Synthetic period"},y:{field:"value",type:"quantitative",title:m.unit,scale:{zero:true}},color:{field:"measure",type:"nominal"}}};}
 function table(m){return `<table><caption>Exact modeled values, ${esc(m.unit)}; period ${m.parameters.period+1}</caption><thead><tr><th scope="col">District</th><th scope="col">Supply</th><th scope="col">Baseline demand</th><th scope="col">Alternative demand</th><th scope="col">Unmet</th><th scope="col">Spare</th></tr></thead><tbody>${m.current.map(r=>`<tr><th scope="row">${esc(r.district)}</th>${["supply","baseline","alternative","unmet","spare"].map(k=>`<td>${fmt(r[k])}</td>`).join("")}</tr>`).join("")}</tbody></table>`;}
 function report(m){return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'"><title>${esc(m.title)} — research model</title><style>body{font:16px/1.5 system-ui,sans-serif;color:#182e3a;max-width:900px;margin:24px auto;padding:16px}svg{width:100%;height:auto}section{margin:24px 0;break-inside:avoid}table{width:100%;border-collapse:collapse}td,th{padding:6px;text-align:left;border-bottom:1px solid #aab9bf}pre{white-space:pre-wrap}</style></head><body><h1>${esc(m.title)}</h1><p>SIMULATED / SYNTHETIC — not a forecast. ${esc(m.scope)}.</p><p>Assumptions: growth ${m.parameters.growth}% each period; supply loss ${m.parameters.loss}%; conservation ${m.parameters.conservation}%. Selected period ${m.parameters.period+1}.</p><p>${esc(m.limitations.join(" "))}</p>${views.filter(v=>v!=="table").map(v=>"<section>"+render(m,v)+"</section>").join("")}<section>${table(m)}</section><p>Model ${esc(m.schema)}. Publication authority: none.</p></body></html>`;}
 return {model,render,csv,spec,table,report,views,presets};
}
export const atlasVisual=visualModel();


/* Linked visual model UI: synthetic only, no remote requests. */
if(typeof document!=="undefined"){
 const root=document.getElementById("atlas-visual-model");
 if(root){
 const $=id=>root.querySelector("#"+id);
 const controls=["av-domain","av-zone","av-period","av-growth","av-loss","av-conservation","av-view","av-supply","av-demand","av-unmet"];
 let current=null,selected="map",layers=[true,true,true];
 const names={map:"Map schematic",bars:"Comparative bars",timeline:"Time series",flow:"Resource flows",network:"Dependency network",matrix:"Deficit matrix",table:"Data table",dashboard:"All visual views"};
 const fmt=n=>Number(n.toFixed(2)).toLocaleString(undefined,{maximumFractionDigits:2});
 function paint(){
  try{
   current=atlasVisual.model({domain:$("av-domain").value,zone:$("av-zone").value,period:Number($("av-period").value),growth:$("av-growth").valueAsNumber,loss:$("av-loss").valueAsNumber,conservation:$("av-conservation").valueAsNumber});
   selected=$("av-view").value;layers=["av-supply","av-demand","av-unmet"].map(id=>$(id).checked);
   $("av-title").textContent=current.title+" — "+current.scope;
   $("av-available").textContent=fmt(current.totals.supply);$("av-demand-value").textContent=fmt(current.totals.alternative);$("av-deficit").textContent=fmt(current.totals.unmet);
   $("av-units").textContent=current.unit+" · period "+(current.parameters.period+1);
   $("av-view-heading").textContent=names[selected];
   $("av-layer-controls").hidden=selected!=="map"&&selected!=="dashboard";
   const shown=selected==="dashboard"?atlasVisual.views.filter(x=>x!=="table"):selected==="table"?[]:[selected];
   $("av-canvas").classList.toggle("av-multi",selected==="dashboard");
   $("av-canvas").innerHTML=shown.map(v=>'<figure>'+atlasVisual.render(current,v,{layers})+'</figure>').join("");
   $("av-table").innerHTML=atlasVisual.table(current);
   $("av-summary").textContent="In this synthetic model, baseline unmet demand is "+fmt(current.totals.baselineUnmet)+"; alternative unmet demand is "+fmt(current.totals.unmet)+". Spare capacity is not transferred between districts. These are conditional calculations, not a regional forecast.";
   $("av-export").disabled=false;
  }catch(e){current=null;$("av-canvas").replaceChildren();$("av-table").replaceChildren();$("av-title").textContent="Invalid model";$("av-summary").textContent="Model blocked: "+e.message;for(const id of ["av-available","av-demand-value","av-deficit","av-units"])$(id).textContent="—";$("av-export").disabled=true;}
 }
 function download(data,type,name){
  const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement("a");
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 $("av-export").addEventListener("click",()=>{
  if(!current)return;
  const form=$("av-format").value,stem="atlas-"+current.parameters.domain+"-synthetic";
  if(form==="json")download(JSON.stringify({model:current,visualization:{view:selected,layers}},null,2),"application/json",stem+".json");
  else if(form==="csv")download(atlasVisual.csv(current),"text/csv;charset=utf-8",stem+".csv");
  else if(form==="svg")download(atlasVisual.render(current,["dashboard","table"].includes(selected)?"bars":selected,{layers}),"image/svg+xml",stem+"-"+(["dashboard","table"].includes(selected)?"bars":selected)+".svg");
  else if(form==="html")download(atlasVisual.report(current),"text/html;charset=utf-8",stem+".html");
  else if(form==="vega")download(JSON.stringify(atlasVisual.spec(current),null,2),"application/json",stem+"-vega-lite.json");
  else if(form==="print"){const html=atlasVisual.report(current);download(html,"text/html;charset=utf-8",stem+"-print.html");}
 });
 $("av-reset").addEventListener("click",()=>{
  for(const [id,value] of Object.entries({"av-domain":"water","av-zone":"all","av-period":"2","av-growth":"8","av-loss":"20","av-conservation":"15","av-view":"dashboard"}))$(id).value=value;
  ["av-supply","av-demand","av-unmet"].forEach(id=>$(id).checked=true);paint();
 });
 controls.forEach(id=>$(id).addEventListener("input",paint));paint();
 }
}

function researchData(){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,39}$/.test(x);
 const label=(x,n)=>typeof x==="string"&&x.trim().length>0&&x.length<=n&&!/[\x00-\x1f\x7f]/.test(x);
 const fail=m=>{throw Error(m)};
 const escape=x=>String(x).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
 const fmt=v=>v===null?"Unknown":Number(v.toPrecision(7)).toLocaleString("en-US",{maximumFractionDigits:8});
 const period=x=>typeof x==="string"&&(/^\d{4}$/.test(x)||(/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x));
 function validate(x){
  if(!x||x.schema!=="q10.atlas.local-research.v1"||!id(x.datasetId)||!label(x.source,240)||!label(x.concept,80)||!label(x.unit,40)||!["LOCAL_ONLY","PUBLIC_REUSE"].includes(x.rights))fail("Required metadata is missing or invalid.");
  if(!Array.isArray(x.entities)||x.entities.length<1||x.entities.length>12||!Array.isArray(x.periods)||x.periods.length<1||x.periods.length>12||!Array.isArray(x.observations)||x.observations.length>144)fail("Dataset exceeds bounds.");
  const ids=new Set(),entities=x.entities.map(e=>{if(!e||!id(e.id)||e.id==="all"||!label(e.label,60)||ids.has(e.id))fail("Invalid or duplicate entity.");ids.add(e.id);return{id:e.id,label:e.label};});
  if(x.periods.some(p=>!period(p)||p.length!==x.periods[0].length)||new Set(x.periods).size!==x.periods.length)fail("Invalid or mixed periods.");
  const periods=[...x.periods].sort(),ps=new Set(periods),seen=new Map();
  for(const o of x.observations){if(!o||!ids.has(o.entity)||!ps.has(o.period)||(o.value!==null&&(typeof o.value!=="number"||!Number.isFinite(o.value)||Math.abs(o.value)>1e12)))fail("Invalid observation.");const k=o.entity+"|"+o.period;if(seen.has(k))fail("Duplicate observation.");seen.set(k,o.value);}
  return{schema:x.schema,datasetId:x.datasetId,source:x.source,concept:x.concept,unit:x.unit,rights:x.rights,classification:"USER_SUPPLIED_UNVERIFIED",publicationAuthorized:false,entities,periods,observations:entities.flatMap(e=>periods.map(p=>({entity:e.id,period:p,value:seen.has(e.id+"|"+p)?seen.get(e.id+"|"+p):null})))};
 }
 function select(d,entity,p){
  if((entity!=="all"&&!d.entities.some(e=>e.id===entity))||!d.periods.includes(p))fail("Invalid selection.");
  const entities=d.entities.filter(e=>entity==="all"||e.id===entity),rows=d.observations.filter(r=>entities.some(e=>e.id===r.entity));
  return{datasetId:d.datasetId,source:d.source,concept:d.concept,unit:d.unit,rights:d.rights,classification:d.classification,publicationAuthorized:false,entities,periods:d.periods,period:p,rows,current:rows.filter(r=>r.period===p)};
 }
 const textAt=(x,y,v,size=13,anchor="start")=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="#182e3a" font-family="system-ui,sans-serif">${escape(v)}</text>`;
 const line=(x,y,X,Y,c="#a4b5ba",w=1)=>`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${c}" stroke-width="${w}"/>`;
 const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" fill="${c}" rx="3"/>`;
 const short=(s,n)=>s.length>n?s.slice(0,n-1)+"…":s;
 const colors=["#216a7f","#a14c16","#256b51","#85549d","#95524f","#38568e"];
 function svg(m,view){
  if(!["comparison","timeline","matrix"].includes(view))fail("Unknown view.");
  const h=view==="timeline"?400:Math.max(260,150+m.entities.length*33);
  let s=rect(0,0,760,h,"#fff")+textAt(20,28,"ATLAS / LOCAL RESEARCH",12)+textAt(20,53,short(m.concept,64),20)+textAt(20,75,short(m.unit,40)+" · "+m.period+" · USER SUPPLIED / UNVERIFIED",12);
  const vals=m.rows.map(r=>r.value).filter(v=>v!==null),lo=Math.min(0,...vals),hi=Math.max(0,...vals),span=hi-lo||1;
  if(!vals.length)s+=textAt(20,95,"All selected observations are unknown.",12);
  if(view==="comparison"){
   const x=v=>225+(v-lo)/span*395;
   s+=line(x(0),96,x(0),h-25,"#526873",2)+textAt(225,95,fmt(lo),11)+textAt(620,95,fmt(hi),11,"end");
   m.entities.forEach((e,i)=>{const v=m.current.find(r=>r.entity===e.id).value,y=111+i*33;s+=textAt(20,y+17,short(e.label,24));if(v!==null)s+=rect(Math.min(x(0),x(v)),y,Math.abs(x(v)-x(0)),21,v>=0?colors[0]:colors[1]);s+=textAt(740,y+17,fmt(v),13,"end");});
  }else if(view==="timeline"){
   const x=i=>m.periods.length===1?400:100+i*605/(m.periods.length-1),y=v=>310-(v-lo)/span*200;
   for(let k=0;k<=4;k++){const v=lo+span*k/4;s+=line(100,y(v),705,y(v))+textAt(92,y(v)+4,fmt(v),10,"end");}
   s+=line(100,y(0),705,y(0),"#526873",2);
   m.periods.forEach((p,i)=>{s+=textAt(x(i),337,m.periods.length>6?String(i+1):p,11,"middle");if(p===m.period)s+=line(x(i),100,x(i),310,"#d6a363",2);});
   m.entities.forEach((e,j)=>{let last=null;const c=colors[j%colors.length];m.periods.forEach((p,i)=>{const v=m.rows.find(r=>r.entity===e.id&&r.period===p).value;if(v===null){last=null;return;}const pt=[x(i),y(v)];if(last)s+=line(last[0],last[1],pt[0],pt[1],c,2);s+=`<circle cx="${pt[0]}" cy="${pt[1]}" r="4" fill="${c}"><title>${escape(e.label+" · "+p+" · "+fmt(v))}</title></circle>`;last=pt;});});
   s+=textAt(20,370,"Unknown observations break lines. Dates and values are in the table.",12);
  }else{
   const cw=535/m.periods.length,max=Math.max(1,...vals.map(Math.abs));
   m.periods.forEach((p,i)=>{s+=textAt(205+(i+.5)*cw,105,m.periods.length>6?String(i+1):p,10,"middle");});
   m.entities.forEach((e,j)=>{const y=114+j*33;s+=textAt(20,y+19,short(e.label,23),12);m.periods.forEach((p,i)=>{const v=m.rows.find(r=>r.entity===e.id&&r.period===p).value,a=v===null?0:Math.abs(v)/max;const c=v===null?"#e8e8e8":v>=0?`rgb(${Math.round(235-78*a)},${Math.round(245-53*a)},${Math.round(248-35*a)})`:`rgb(${Math.round(252-20*a)},${Math.round(239-72*a)},${Math.round(226-70*a)})`;s+=rect(205+i*cw,y,cw-3,29,c)+textAt(205+(i+.5)*cw,y+19,v===null?"?":short(fmt(v),cw<65?6:12),cw<65?9:11,"middle");});});
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 ${h}" role="img" aria-label="${escape(view+" for "+m.concept+"; user supplied, unverified")}"><title>${escape(m.concept+" — "+view)}</title>${s}</svg>`;
 }
 function table(m){
  const head=m.periods.map(p=>`<th scope="col">${escape(p)}</th>`).join("");
  const rows=m.entities.map(e=>{const cells=m.periods.map(p=>`<td>${escape(fmt(m.rows.find(r=>r.entity===e.id&&r.period===p).value))}</td>`).join("");return`<tr><th scope="row">${escape(e.label)}</th>${cells}</tr>`;}).join("");
  return`<table><caption>${escape(m.concept+" ("+m.unit+") — user supplied, unverified")}</caption><thead><tr><th scope="col">Entity</th>${head}</tr></thead><tbody>${rows}</tbody></table>`;
 }
 function csv(m){const q=v=>'"'+String(v).replace(/^\s*[=+\-@]/,"'$&").replaceAll('"','""')+'"';return["classification,dataset_id,source,concept,unit,entity_id,entity_label,period,value",...m.rows.map(r=>[m.classification,m.datasetId,m.source,m.concept,m.unit,r.entity,m.entities.find(e=>e.id===r.entity).label,r.period].map(q).join(",")+","+(r.value===null?"":r.value))].join("\n")+"\n";}
 function template(){return{schema:"q10.atlas.local-research.v1",datasetId:"illustrative-example",source:"Fictional starter values — replace with your own authorized source",concept:"Example measurement",unit:"example units",rights:"LOCAL_ONLY",entities:[{id:"a",label:"Area A"},{id:"b",label:"Area B"}],periods:["2024","2025","2026"],observations:[{entity:"a",period:"2024",value:10},{entity:"a",period:"2025",value:null},{entity:"a",period:"2026",value:14},{entity:"b",period:"2024",value:7},{entity:"b",period:"2025",value:12},{entity:"b",period:"2026",value:9}]};}
 return{validate,select,svg,table,csv,template};
}
export const atlasResearchData=researchData();


/* Local research observations. No network, persistence or automatic publication. */
if(typeof document!=="undefined"){
 const root=document.getElementById("atlas-local-research");
 if(root){
 const $=id=>root.querySelector("#"+id);
 let data=null,current=null,epoch=0;
 const save=(body,type,name)=>{const url=URL.createObjectURL(new Blob([body],{type})),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 function clear(msg){epoch++;data=null;current=null;$("al-file").value="";$("al-rights").checked=false;$("al-tools").hidden=true;$("al-canvas").replaceChildren();$("al-table").replaceChildren();$("al-source").textContent="";$("al-status").textContent=msg;}
 function update(){if(!data)return;current=atlasResearchData.select(data,$("al-entity").value,$("al-period").value);const view=$("al-view").value;$("al-canvas").innerHTML=view==="table"?"":atlasResearchData.svg(current,view);$("al-table").innerHTML=atlasResearchData.table(current);$("al-export").disabled=!$("al-rights").checked;}
 function options(id,values){const el=$(id);el.replaceChildren(...values.map(([v,n])=>{const o=document.createElement("option");o.value=v;o.textContent=n;return o;}));}
 $("al-file").addEventListener("change",async()=>{const file=$("al-file").files?.[0];if(!file)return;const run=++epoch;try{if(file.size>131072)throw Error("File exceeds 128 KiB.");const raw=JSON.parse(await file.text());if(run!==epoch)return;data=atlasResearchData.validate(raw);$("al-rights").checked=false;options("al-entity",[["all","All entities"],...data.entities.map(e=>[e.id,e.label])]);options("al-period",data.periods.map(p=>[p,p]));$("al-period").value=data.periods.at(-1);$("al-source").textContent="Source: "+data.source+" | Unit: "+data.unit+" | Declared rights: "+data.rights+" | User supplied, unverified."; $("al-tools").hidden=false;$("al-status").textContent="Dataset loaded in this tab. Missing observations are unknown, not zero. No automatic aggregation.";update();}catch(e){if(run===epoch)clear("Import rejected: "+e.message);}});
 $("al-template").addEventListener("click",()=>save(JSON.stringify(atlasResearchData.template(),null,2),"application/json","atlas-research-template.json"));
 $("al-clear").addEventListener("click",()=>clear("Local dataset cleared."));
 ["al-entity","al-period","al-view","al-rights"].forEach(id=>$(id).addEventListener("input",update));
 $("al-export").addEventListener("click",()=>{if(!current||!$("al-rights").checked)return;const fmt=$("al-format").value;if(fmt==="csv")save(atlasResearchData.csv(current),"text/csv;charset=utf-8","atlas-local-unverified.csv");else save(JSON.stringify({schema:"q10.atlas.local-research-export.v1",selection:current,publicationAuthorized:false},null,2),"application/json","atlas-local-unverified.json");});
 }
}
