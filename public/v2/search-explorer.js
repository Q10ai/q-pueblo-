// Q Pueblo guided explorer: four levels, sourced only from the published review datasets.
// No remote AI calls, user profiling, tracking, account state or HTML injection.
"use strict";
(() => {
 const root=document.getElementById("guided-explorer");
 if(!root)return;
 const ids=["guide-level-1","guide-level-2","guide-level-3","guide-level-4"];
 const levels=ids.map(id=>document.getElementById(id));
 const choices=["guide-areas","guide-subjects","guide-topics","guide-views"].map(id=>document.getElementById(id));
 const status=document.getElementById("guide-status");
 const state={area:null,subject:null,topic:null};
 const mk=(tag,text,className)=>{
  const el=document.createElement(tag);
  if(text!==null && text!==undefined)el.textContent=String(text);
  if(className)el.className=className;
  return el;
 };
 const summary=(i,value)=>{const s=levels[i].querySelector(".guide-current");if(s)s.textContent=value;};
 const reset=(start)=>{
  for(let i=start;i<4;i++){
   levels[i].open=false;levels[i].hidden=true;choices[i].replaceChildren();
  }
 };
 const reveal=(i,options,caption)=>{
  const level=levels[i];
  level.hidden=false;
  choices[i].replaceChildren(...options);
  summary(i,caption);
  level.open=true;
  const control=level.querySelector("summary");
  if(control)control.focus({preventScroll:true});
 };
 const groupTitle=(value)=>mk("p",value,"guide-group-title");
 const option=(title,description,callback,tag)=>{
  const b=mk("button",null,"guide-option");
  b.type="button";
  b.append(mk("strong",title),mk("span",description,"guide-option-note"));
  if(tag)b.append(mk("span",tag,"guide-option-tag"));
  b.addEventListener("click",callback);
  return b;
 };
 const link=(title,description,href,tag)=>{
  const a=mk("a",null,"guide-option guide-link");
  a.href=href;
  a.append(mk("strong",title),mk("span",description,"guide-option-note"));
  if(tag)a.append(mk("span",tag,"guide-option-tag"));
  return a;
 };
 const base=(slug,topic)=>{
  const url="/v2/read/subject-"+encodeURIComponent(slug)+".html";
  return topic ? url+"?topic="+encodeURIComponent(topic) : url;
 };
 const issueLink=(slug)=>"/v2/now.html#issue-"+encodeURIComponent(slug);
 const sameSubject=(issue,slug)=>(issue.subjects||[]).some(x=>x.replaceAll("_","-")===slug);
 const get=(file)=>fetch("/v2/"+file,{cache:"no-store",credentials:"omit"}).then(response=>{
  if(!response.ok)throw Error("Missing reviewed navigation data");
  return response.json();
 });
 Promise.all([
  get("explore-levels.v1.json"),
  get("subjects.v1.json"),
  get("now-2027.json"),
  get("entry-stories.v1.json")
 ]).then(([catalog,subjectsData,issuesData,storiesData])=>{
  const titles=new Map((subjectsData.subjects||[]).map(s=>[s.slug,s.title]));
  const subjectMap=new Map((subjectsData.subjects||[]).map(s=>[s.slug,s]));
  const teaser=new Map((storiesData.entries||[]).map(s=>[s.slug,s]));
  const nowSubject={slug:"now",title:"What’s Happening Now",description:"Decisions, projects and changes affecting Pueblo",subtopics:[]};
  subjectMap.set("now",nowSubject);
  const features=[...(issuesData.items||[]),...(issuesData.secondaryItems||[])];
  const groups=catalog.groups||[];
  const chosen=groups.flatMap(g=>g.slugs||[]);
  const expected=new Set(["now",...(subjectsData.subjects||[]).map(s=>s.slug)]);
  if(groups.length===0||chosen.length!==26||new Set(chosen).size!==26||chosen.some(s=>!expected.has(s)))throw Error("Entry inventory mismatch");

  const showViews=(selection)=>{
   state.topic=selection;
   reset(3);
   summary(2,selection.label);
   levels[2].open=false;
   const out=[];
   if(selection.kind==="issue"){
    const issue=selection.item;
    out.push(groupTitle("Inside this issue story"));
    out.push(link("Read the whole story","What happened, what is known and what is disputed",issueLink(issue.slug,"story"),"Start here"));
    if(issue.whoDoesWhat?.length||issue.whoDecides)out.push(link("Who decides?","Public agencies, roles and responsibilities",issueLink(issue.slug,"people")));
    if(issue.impact?.length)out.push(link("How could this affect Pueblo?","From federal and state changes to households",issueLink(issue.slug,"impacts")));
    out.push(link("History and learning","Earlier records, questions and connected subjects",issueLink(issue.slug,"learning")));
    if(issue.leap?.possiblePaths?.length)out.push(link("Possible choices and tradeoffs","What options may offer and what could go wrong",issueLink(issue.slug,"options")));
    if(issue.follow?.length)out.push(link("What happens next?","Decisions and information still to follow",issueLink(issue.slug,"follow")));
    out.push(link("Check the original sources","See records and publication dates",issueLink(issue.slug,"sources")));
   }else if(state.subject?.slug==="now"){
    out.push(groupTitle("The whole Now page"));
    out.push(link("See all 2027 developments","Top 10 featured stories","/v2/now.html","Start here"));
    out.push(link("Browse other Pueblo subjects","Find deeper connections across the region","/v2/index.html#explore"));
   }else{
    const slug=state.subject.slug;
    const chosenTopic=selection.kind==="topic"?selection.label:null;
    const url=base(slug,chosenTopic);
    const related=features.filter(issue=>sameSubject(issue,slug));
    out.push(groupTitle("Inside this subject guide"));
    out.push(link("Start with the story","A plain explanation before the detailed material",url+"#story","Start here"));
    out.push(link("Browse what this covers","See all of the subject's available topics",url+"#topics"));
    if(related.length)out.push(link("Read connected 2027 stories",related.length+" dated issue"+(related.length===1?"":"s")+" linked to this subject",url+"#issues"));
    out.push(link("Other published research","Read what else is available on this subject",url+"#library"));
    if(["governance","money","ai","ai-rights","infrastructure","economy","solutions"].includes(slug))out.push(link("Who controls Pueblo’s technology?","Technology contracts, ownership, vendor lock-in, recovery and lifetime costs","/v2/technology-independence.html"));
    if(["governance","money","ai","ai-rights","infrastructure","economy","solutions"].includes(slug))out.push(link("SAP in Pueblo and Colorado","Documented regional software use, costs and contract review","/v2/sap-pueblo.html"));
    out.push(link("Explore related subjects","Follow other Pueblo topics that may help explain it",url+"#related"));
    out.push(link("Where answers come from","Understand source dates and what is not confirmed","/v2/kos/sources.html"));
   }
   if(selection.kind!=="issue"){
    out.push(groupTitle("Other connected tools"));
    out.push(link("People and organizations","See public entries, relationships and source links","/v2/reconciliation.html#entities"));
    out.push(link("Issues and investigations","Explore public historical and connected issue indexes","/v2/index.html#pueblo-index"));
   }
   reveal(3,out,out.filter(n=>n.matches?.("a")).length+" ways to explore");
   status.textContent="Your path: "+state.area.title+" → "+state.subject.title+" → "+selection.label+". Choose what you'd like to open.";
  };
  const showTopics=(s)=>{
   state.subject=s;state.topic=null;
   reset(2);summary(1,s.title);levels[1].open=false;
   const out=[];
   if(s.slug==="now"){
    out.push(groupTitle("Start with the big picture"));
    out.push(option("All current developments","See what's being watched across Pueblo",()=>showViews({kind:"now",label:"All current developments"}),"Overview"));
    out.push(groupTitle("Top 10 important developments"));
    for(const issue of issuesData.items||[])out.push(option(issue.title,issue.stateLabel,()=>showViews({kind:"issue",label:issue.title,item:issue}),"Issue"));
   }else{
    out.push(groupTitle("Understand the whole subject"));
    out.push(option("Start with the full story",teaser.get(s.slug)?.story||s.description,()=>showViews({kind:"overview",label:"Full subject story"}),"Overview"));
    if(s.subtopics?.length){
     out.push(groupTitle("Choose a specific topic ("+s.subtopics.length+")"));
     for(const topic of s.subtopics)out.push(option(topic,"See how this topic fits the larger story",()=>showViews({kind:"topic",label:topic}),"Topic"));
    }
    const related=features.filter(issue=>sameSubject(issue,s.slug));
    if(related.length){
     out.push(groupTitle("Current and upcoming decisions ("+related.length+")"));
     for(const issue of related)out.push(option(issue.title,issue.stateLabel,()=>showViews({kind:"issue",label:issue.title,item:issue}),"2027 issue"));
    }
   }
   const quantity=out.filter(x=>x.matches?.("button")).length;
   reveal(2,out,quantity+" choices inside "+s.title);
   status.textContent="You chose "+s.title+". Open a topic, a current issue or the full story.";
  };
  const showSubjects=(g)=>{
   state.area=g;state.subject=null;state.topic=null;
   reset(1);summary(0,g.title);levels[0].open=false;
   const out=(g.slugs||[]).map(slug=>{
    const s=subjectMap.get(slug);
    const t=teaser.get(slug);
    const connected=features.filter(issue=>sameSubject(issue,s.slug)).length;
    const count=s.slug==="now"?(issuesData.items||[]).length+" dated developments":
      s.subtopics.length+" topics"+(connected?" · "+connected+" linked issues":"");
    return option(s.title,t?.question||s.description,()=>showTopics(s),count);
   });
   reveal(1,out,out.length+" Pueblo "+(out.length===1?"subject":"subjects"));
   status.textContent="You chose "+g.title+". Select a subject to see what's available.";
  };
  // Show all 26 actual entry topics first. The seven editorial themes are an
  // optional filing aid, never a limit on what the site knows or can search.
  const directOrder=["ai","now",...(storiesData.entries||[]).map(e=>e.slug).filter(x=>x!=="ai"&&x!=="now")];
  const direct=directOrder.map(slug=>{
   const s=subjectMap.get(slug),t=teaser.get(slug);
   if(!s)throw Error("Topic missing from published catalog");
   return option(s.title,t?.question||s.description,()=>{
    state.area={title:"Pueblo region"};
    state.subject=null;state.topic=null;
    summary(0,s.title);
    levels[0].open=false;
    showTopics(s);
   },s.slug==="now"?"Current developments":(s.subtopics||[]).length+" subtopics");
  });
  const themes=mk("details",null,"guide-browse-themes");
  themes.append(mk("summary","Prefer a smaller list? Browse seven familiar groups"));
  for(const g of groups)themes.append(option(g.title,g.description,()=>showSubjects(g),(g.slugs||[]).length+" related topics"));
  choices[0].replaceChildren(mk("p","Choose a topic directly. Each has more subjects and explanations underneath it.","guide-hint"),...direct,themes);
  summary(0,"Choose from all 26 topics");
  status.textContent="Select any topic to see its detailed options. The seven optional groups are only a way to organize these 26 topics.";
  root.dataset.ready="true";
 }).catch(()=>{
  choices[0].replaceChildren(mk("p","The guided list cannot load right now. You can still use the question search or the illustrated topic tiles above."));
  status.textContent="Guided browsing is unavailable; no results were created from missing data.";
 });
})();
