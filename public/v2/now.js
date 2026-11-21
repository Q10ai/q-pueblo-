// Q Pueblo v2 Now entry point: dated, source-linked records; no fabricated live updates.
"use strict";
const root=document.getElementById("now-root");
const node=(name,text,cls)=>{const e=document.createElement(name);if(text!=null)e.textContent=String(text);if(cls)e.className=cls;return e;};
const line=(parent,text,cls)=>parent.append(node("p",text,cls));
const anchor=(title,slug)=>{const a=node("a",title,"read");a.href="./issue.html?issue="+encodeURIComponent(slug);return a;};
const importance=item=>{
 const labels={"TO_MONITOR":"Effect requires verification","CONFIRMED_RULE":"Applicable rule","CONFIRMED_SCOPE":"Institutional scope","PROPOSAL":"Proposed, not final"};
 return (item.impact||[]).map(([level,note,code])=>level+": "+(labels[code]||"Under review")).join(" · ");
};
const renderCard=(item,index)=>{
 const card=node("article",null,"change-card");
 line(card,"Issue "+(index+1)+" · "+item.category,"eyeline");
 card.append(node("h2",item.title));
 card.append(node("span",item.stateLabel,"status"));
 line(card,item.lead);
 line(card,"Follow: "+(item.follow||[])[0],"card-follow");
 line(card,"Macro → micro: "+(item.impact||[]).map(v=>v[0]).join(" → "),"micro");
 line(card,"Source record: "+item.asOf+" · Review due: "+(item.reviewDue||"not set"),"meta");
 card.append(anchor("Read full context, impacts, sources and options",item.slug));
 return card;
};
(async()=>{
 try{
  const response=await fetch("./now-2027.json",{cache:"no-store",credentials:"omit"});
  if(!response.ok)throw new Error("No reviewed source record");
  const data=await response.json();
  if(data.items?.length!==8)throw new Error("Feature inventory mismatch");
  root.replaceChildren();
  const lead=node("section");
  lead.append(node("h2","Eight major 2027 developments"));
  line(lead,"Each issue distinguishes what is already known from what is proposed, unresolved or awaiting evidence. Follow the underlying source links and the federal-to-household impact chain.");
  line(lead,"Research edition: "+data.asOf+" · Subsequent changes require source rechecking.","eyeline");
  const grid=node("div",null,"change-grid");
  data.items.forEach((item,index)=>grid.append(renderCard(item,index)));
  lead.append(grid);root.append(lead);
  if(data.secondaryItems?.length){
   const more=node("section");more.append(node("h2","Other developments to follow"));
   line(more,"These connected items retain their own context and are not discarded because the lead selection is eight.");
   const list=node("ul",null,"source-list");
   for(const item of data.secondaryItems){const li=node("li");li.append(anchor(item.title,item.slug));li.append(node("span"," — "+item.stateLabel));list.append(li);}
   more.append(list);root.append(more);
  }
  const help=node("section");help.append(node("h2","Explore the connected systems"));
  line(help,"Ask Q and the 24 subject entries remain available from the main Explore grid; research is source-grounded and not a live autonomous investigation.");
  const a=node("a","Browse all 25 entry points");a.href="./index.html#explore";help.append(a);root.append(help);
 }catch{
  root.replaceChildren(node("h2","The dated development record is unavailable"),node("p","No current claims were generated from missing information."));
  const a=node("a","Return to all 25 entry points");a.href="./index.html#explore";root.append(a);
 }
})();
