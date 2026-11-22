// Q Pueblo v2 Now entry point: dated, source-linked records; no fabricated live updates.
"use strict";
const root=document.getElementById("now-root");
const node=(name,text,cls)=>{const e=document.createElement(name);if(text!=null)e.textContent=String(text);if(cls)e.className=cls;return e;};
const line=(parent,text,cls)=>parent.append(node("p",text,cls));
const anchor=(title,slug)=>{const a=node("a",title,"read");a.href="/v2/read/issue-"+encodeURIComponent(slug)+".html";return a;};
const importance=item=>{
 const labels={"TO_MONITOR":"Effect requires verification","CONFIRMED_RULE":"Applicable rule","CONFIRMED_SCOPE":"Institutional scope","PROPOSAL":"Proposed, not final"};
 return (item.impact||[]).map(([level,note,code])=>level+": "+(labels[code]||"Under review")).join(" · ");
};
const plainStories=new Map([["public-trust-transition-2027","Can people trust local decisions?","Public money, complaints, and legal disputes deserve a fair review. We look for records and answers, not rumors."],["regional-jobs-coordination-2027","Who helps bring jobs to Pueblo?","Finding a large employer takes more than a promise. Learn which groups recruit businesses and who must deliver land, services, and workers."],["county-budget-2027","What will Pueblo County pay for?","County leaders have put forward a budget plan. See what they want to fund, what is approved, and what is still unknown."],["sheriff-staffing-2027","Could sheriff staffing change?","Budget pressure may affect deputy jobs and public safety services. A warning about possible layoffs is not a final layoff notice."],["medicaid-2027","Will Medicaid rules affect my family?","Some adults may face new rules in 2027. Learn who could be affected, who may be exempt, and where to find official guidance."],["energy-rate-2027","Could Pueblo power bills go up?","Black Hills has asked for a rate change. Regulators still must decide. Learn what has been requested and how residents can take part."],["city-budget-2027","What services will the City pay for?","A proposed budget shows what City leaders want to spend. We follow the votes and compare the plan with actual results."],["csac-2027","Will community groups get funding?","A City–County funding dispute could affect services run by local nonprofits. Follow the requests, decisions, and final awards."],["pueblo-west-infrastructure-2027","What infrastructure will Pueblo West need?","Water, roads and sewer services need steady planning. See the choices, funding needs and possible effects for Pueblo West households."],["ai-records-transition-2027","How do we keep public information trustworthy?","Changing old record systems can introduce errors, costs and confusion. See what Pueblo needs to protect accuracy, access and human oversight."]].map(([slug,question,story])=>[slug,{question,story}]));
const renderCard=(item,index)=>{
 const card=node("article",null,"change-card");
 line(card,"Issue "+(index+1)+" · "+item.category,"eyeline");
 const reader=plainStories.get(item.slug);
 card.append(node("h2",reader?.question||item.title));
 card.append(node("span",item.stateLabel,"status"));
 line(card,reader?.story||item.lead);
 if(item.follow?.length)line(card,"What to watch: "+item.follow[0],"card-follow");
 line(card,"How the story connects: "+(item.impact||[]).map(v=>v[0]).join(" → "),"micro");
 line(card,"Source record: "+item.asOf+" · Review due: "+(item.reviewDue||"not set"),"meta");
 card.append(anchor("Read the full story and check the sources",item.slug));
 return card;
};
(async()=>{
 try{
  const response=await fetch("./now-2027.json",{cache:"no-store",credentials:"omit"});
  if(!response.ok)throw new Error("No reviewed source record");
  const data=await response.json();
  if(data.items?.length!==10)throw new Error("Feature inventory mismatch");
  root.replaceChildren();
  const lead=node("section");
  lead.append(node("h2","Top 10 developments to follow in Pueblo"));
  line(lead,"Some plans are still being discussed. Others are moving toward a decision. Each story explains what is known, who is involved, how it may affect Pueblo, and what to watch next.");
  line(lead,"Editorial importance ranking, not measured popularity. Read about the factors behind the selection; all research remains available.","micro");
  line(lead,"Research edition: "+data.asOf+" · Subsequent changes require source rechecking.","eyeline");
  const method=node("details",null,"key-points");
  method.append(node("summary","How the Top 10 was selected"));
  line(method,"These are editorial priorities for Pueblo's near-term public decisions, not the most-clicked or most popular articles. A lower placement does not mean a topic is less important to an affected person.");
  const criteria=node("ul");
  for(const factor of data.featureMethod?.factors||[])criteria.append(node("li",factor));
  method.append(criteria);
  line(method,"Limit: "+(data.featureMethod?.limitations||"Popularity and impact scores have not been established."),"micro");
  lead.append(method);
  const libraryShortcut=node("p",null,"guide-status");
  libraryShortcut.append(node("span","Need another investigation? "));
  for(const [label,url] of [["Browse historical issue records","../issues.html"],["Living research library","../living-research.html"]]){
    if(libraryShortcut.querySelector("a"))libraryShortcut.append(node("span"," · "));
    const a=node("a",label);a.href=url;libraryShortcut.append(a);
  }
  lead.append(libraryShortcut);

  const grid=node("div",null,"change-grid");
  data.items.forEach((item,index)=>grid.append(renderCard(item,index)));
  lead.append(grid);root.append(lead);
  if(data.secondaryItems?.length){
   const more=node("section");more.append(node("h2","Other developments to follow"));
   line(more,"Additional dated investigations remain available; a story outside the Top 10 is not less deserving of accurate coverage.");
   const list=node("ul",null,"source-list");
   for(const item of data.secondaryItems){const li=node("li");li.append(anchor(item.title,item.slug));li.append(node("span"," — "+item.stateLabel));list.append(li);}
   more.append(list);root.append(more);
  }
  const archive=node("section");archive.append(node("h2","Explore all Q Pueblo investigations and research"));
  line(archive,"The Top 10 is a short editorial selection, not the whole collection. Q Pueblo also has historical issue records, connected issue records, curated source-linked reports and living investigations. These collections overlap; their counts must not be added together.");
  const resources=node("ul",null,"source-list");
  for(const [label,url] of [
   ["Historical issue records and source coverage","../issues.html"],
   ["Connected regional issues by priority","../priorities.html"],
   ["Living investigations and recovered research","../living-research.html"],
   ["Curated public research reports","../reports-static.html"],
   ["Entire research and website directory","../site-inventory.html"]
  ]){const li=node("li");const a=node("a",label);a.href=url;li.append(a);resources.append(li);}
  archive.append(resources);root.append(archive);
  const help=node("section");help.append(node("h2","Explore the connected systems"));
  line(help,"Explore the other 24 topics, ask questions about sources, or learn more about the people and places in each story. Live AI research is not yet active.");
  const a=node("a","Browse all 25 entry points");a.href="./index.html#explore";help.append(a);root.append(help);
 }catch{
  if(root.querySelector(".change-card")){root.prepend(node("p","The dated stories below remain available. The optional refresh could not load; check the recorded edition."));return;}
  root.replaceChildren(node("h2","The dated development record is unavailable"),node("p","No current claims were generated from missing information."));
  const a=node("a","Return to all 25 entry points");a.href="./index.html#explore";root.append(a);
 }
})();
