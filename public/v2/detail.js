// Q Pueblo v2 — source-linked public narratives with no HTML injection,
// trackers, private AI methods, user-data collection or third-party SDK.
"use strict";
const by=id=>document.getElementById(id);
const qs=new URLSearchParams(location.search);
const elem=(tag,text,cls)=>{
 const e=document.createElement(tag);
 if(text!==undefined&&text!==null)e.textContent=String(text);
 if(cls)e.className=cls;
 return e;
};
const para=(host,text,cls)=>host.append(elem("p",text,cls));
const heading=(host,text,level=2)=>host.append(elem("h"+level,text));
const link=(label,url)=>{
 const a=elem("a",label);
 if(typeof url==="string"&&url.startsWith("./"))a.href=url;
 else{
  try{const u=new URL(url);if(u.protocol!=="https:")throw new Error("URL not HTTPS");a.href=u.href;a.rel="noopener noreferrer";}catch{a.href="./index.html";}
 }
 return a;
};
const list=(host,items,render)=>{
 const ul=elem("ul");
 for(const x of (Array.isArray(items)?items:[]).slice(0,80)){
  const li=elem("li");
  if(render)render(li,x);else li.textContent=String(x);
  ul.append(li);
 }
 if(ul.children.length)host.append(ul);
};
const sectionAnchors={
 "The full context":"story",
 "The story behind the question":"story",
 "Who does what?":"people",
 "Who decides?":"people",
 "How it affects Pueblo — from macro to micro":"impacts",
 "Legacy Learning, Interconnections and questions to explore":"learning",
 "LEAP: practical options and future choices":"options",
 "What needs to be followed":"follow",
 "Original sources and further checking":"sources",
 "Explore this topic":"topics",
 "2027 decisions and stories connected to this subject":"issues",
 "Connect this subject with research, history, Interconnections and options":"learning",
 "Other subjects that help explain it":"related",
 "Research and evidence status":"sources"
};
const section=(host,name)=>{
 const s=elem("section");
 if(sectionAnchors[name])s.id=sectionAnchors[name];
 heading(s,name);host.append(s);return s;
};
const focusRequestedSection=()=>{
 let key;
 try{key=decodeURIComponent(location.hash.slice(1));}catch{return;}
 if(!/^[a-z][a-z-]{1,40}$/.test(key))return;
 requestAnimationFrame(()=>{
  const s=document.getElementById(key);
  if(s){s.tabIndex=-1;s.focus({preventScroll:true});s.scrollIntoView({block:"start",behavior:"auto"});}
 });
};
const status=x=>{
 const base=typeof x==="string"?x:"Not yet established";
 return base.replaceAll("_"," ").toLocaleLowerCase();
};
const notFound=(root,message)=>{
 root.replaceChildren(elem("h1","That subject could not be found"),elem("p",message),
  link("Browse all Pueblo subjects","./index.html#explore"));
};
async function getJSON(filename){
 const resp=await fetch("./"+filename,{cache:"no-store",credentials:"omit"});
 if(!resp.ok)throw new Error("The current source record is unavailable");
 return resp.json();
}
function related(host,data,all){
 const keys=new Set((data.relatedWatchKeys||[]).filter(x=>x!==data.slug));
 if(keys.size===0)return;
 const found=[...(all.items||[]),...(all.secondaryItems||[])].filter(x=>keys.has(x.slug));
 if(!found.length)return;
 const s=section(host,"Related issues");
 para(s,"These are connected investigations, not proof that one issue caused another.");
 list(s,found,(li,item)=>li.append(link(item.title,"./issue.html?issue="+encodeURIComponent(item.slug))));
}
function evidence(host,record){
 const s=section(host,"Original sources and further checking");
 para(s,"The links below identify the records or dated reports used to prepare this context. Their publication dates and procedural status matter. A source link does not independently certify every claim in this preview.");
 list(s,record.sources,(li,source)=>{
  li.append(link(source.title,source.url));
  if(source.publisher)li.append(elem("span"," — "+source.publisher));
 });
 const box=elem("div",null,"key-points");
 const label=elem("strong","Record status and provenance");
 box.append(label);
 para(box,record.provenance||"This content is a reviewed public-source preview, not a final investigative or judicial finding.");
 para(box,"Research edition: "+record.asOf+". Claims, proposals and decisions may change; original materials must be rechecked for a current answer.");
 s.append(box);
 para(s,"Found a missing public document or a possible error? You can suggest a correction. Ordinary email is not confidential and no automatic investigation is promised.");
 const correction=elem("a","Suggest a public-source correction");correction.href="../participate.html";s.append(correction);
}
function renderIssue(root,issue,all){
 document.title=issue.title+" — Q Pueblo";
 root.replaceChildren();
 const top=elem("div");
 para(top,issue.category+" · "+issue.jurisdiction,"eyebrow");
 top.append(elem("h1",issue.title));
 para(top,issue.lead,"story-intro");
 para(top,"Status: "+issue.stateLabel+" · Source record: "+issue.asOf,"eyeline");
 if(issue.timeline)para(top,issue.timeline);
 root.append(top);
 const visualLink=elem("p",null,"qp-issue-visual-link");visualLink.append(link("See charts and Interconnections","./visuals.html#visual-connected"));root.append(visualLink);
 const narrative=section(root,"The full context");
 const body=elem("div",null,"story-copy");
 for(const p of (issue.story||[]))para(body,p);
 narrative.append(body);
 if(Array.isArray(issue.whoDoesWhat)&&issue.whoDoesWhat.length){
  const s=section(root,"Who does what?");
  para(s,"These responsibilities are different. An organization that recruits a company does not automatically approve public incentives, provide utilities or control the employer's final decision.");
  const ul=elem("ul",null,"impact-list");
  for(const actor of issue.whoDoesWhat){
   const li=elem("li");li.append(elem("strong",actor.actor,"impact-level"));
   const d=elem("div");para(d,actor.function);
   if(actor.boundary)para(d,"Boundary: "+actor.boundary,"micro");
   const src=elem("a","View this story’s source records");src.href="./issue.html?issue="+encodeURIComponent(issue.slug)+"#sources";src.className="qp-role-source";d.append(src);
   li.append(d);ul.append(li);
  }s.append(ul);
 }else if(issue.whoDecides){
  const s=section(root,"Who decides?");
  para(s,issue.whoDecides);
 }
 if(issue.impact?.length){
  const s=section(root,"How it affects Pueblo — from macro to micro");
  para(s,"Documented scope and impacts still needing verification are distinguished. A possible neighborhood or household effect is not a confirmed outcome.");
  const ul=elem("ul",null,"impact-list");
  for(const [level,description,stage] of issue.impact){
   const li=elem("li");li.append(elem("strong",level,"impact-level"));
   const details=elem("div");para(details,description,"impact-note");
   const human={TO_MONITOR:"Local effect still to verify",CONFIRMED_RULE:"Rule established by cited guidance",CONFIRMED_SCOPE:"Institutional responsibility or coverage",PROPOSAL:"Proposed, not final"}[stage]||status(stage);
   details.append(elem("span",human,"impact-state"));
   const source=elem("a","See the evidence and limits");source.href="./issue.html?issue="+encodeURIComponent(issue.slug)+"#sources";details.append(source);
   li.append(details);ul.append(li);
  }s.append(ul);
 }
 if(issue.fragmentationAndTransition){
  const x=issue.fragmentationAndTransition;
  const s=section(root,"Where coordination and information can break down");
  if(x.observed?.length){heading(s,"What is documented",3);list(s,x.observed);}
  if(x.possibleNotProven?.length){heading(s,"What needs checking—not established facts",3);list(s,x.possibleNotProven);}
  if(x.transitionCosts?.length){heading(s,"Work and costs that may be overlooked",3);
   para(s,"Before attaching a dollar amount, KOS must identify who pays, when it is paid, whether the cost is proposed or actual, and whether different agencies count the same work twice.");
   list(s,x.transitionCosts);}
  if(x.costBoundary)para(s,x.costBoundary,"micro");
 }
 {
  const l=issue.learning||{};
  const s=section(root,"Legacy Learning, Interconnections and questions to explore");
  heading(s,"How this story developed",3);
  para(s,l.historic||"Follow the earliest cited records through later proposals, votes, legal stages and results. Preserve original dated editions when a source or conclusion changes.");
  heading(s,"Interconnections: how issues link across subjects",3);
  if(l.quilt?.length)list(s,l.quilt);
  else para(s,"Cross-check the related subjects, affected institutions, original budgets, rights, public services and any effects that reach people. A crosswalk shows a connection, not automatically causation.");
  heading(s,"Questions and evidence to explore",3);
  if(l.exercises?.length)list(s,l.exercises);
  else para(s,"Compare an original document with the dated brief: identify what is directly supported, what remains proposed, and what evidence could correct the story.");
  if(l.verification?.length){heading(s,"Records that could change the assessment",3);list(s,l.verification);}
 }
 if(issue.leap?.possiblePaths?.length){
  const s=section(root,"LEAP: practical options and future choices");
  para(s,"These are possible approaches to investigate—not official decisions, guaranteed benefits or predictions. Each requires evidence, lawful authority and consideration of who carries the costs.");
  for(const option of issue.leap.possiblePaths){
   const c=elem("article",null,"source-card");
   heading(c,option.title,3);
   para(c,option.mechanism);
   const labels=[["Potential benefit",option.potentialBenefit],["Potential downside",option.potentialDownside],["Risk",option.risk],["What it needs",option.needs]];
   for(const [name,value] of labels){if(!value)continue;const p=elem("p");p.append(elem("strong",name+": "),document.createTextNode(value));c.append(p);}
   s.append(c);
  }
  if(issue.leap.nextVerification?.length){heading(s,"What would change the assessment?",3);list(s,issue.leap.nextVerification);}
 }
 if(issue.follow?.length){const s=section(root,"What needs to be followed");list(s,issue.follow);}
 if(issue.risks?.length){const s=section(root,"Important risks and misunderstandings");list(s,issue.risks);}
 if(issue.subjects?.length){
  const s=section(root,"Explore connected subjects");
  const names={economy:"Jobs & Business",governance:"Governance",money:"Public Money",infrastructure:"Infrastructure",education:"Education",water:"Water",energy:"Energy",housing:"Housing",law:"Law & Rights",places:"Pueblo Places",solutions:"Solutions",ai:"AI & Future",safety:"Public Safety",social:"Social Issues",help:"Help & Services",healthcare:"Healthcare",state_federal:"State & Federal"};
  list(s,issue.subjects,(li,slug)=>li.append(link(names[slug]||slug.replaceAll("-"," "),"./subject.html?subject="+encodeURIComponent(slug))));
 }
 related(root,issue,all);evidence(root,issue);
}
function renderSubject(root,subject,all,entry){
 document.title=subject.title+" — Q Pueblo";
 root.replaceChildren();
 para(root,"Pueblo subject guide · Dated research edition November 21, 2026","eyebrow");
 root.append(elem("h1",subject.title));
 if(entry){
  const intro=elem("div",null,"story-entry-lead");
  heading(intro,entry.question,2);
  para(intro,entry.story,"story-intro");
  para(intro,"Keep reading for the fuller story, what is known, and the links to check the record.","micro");
  root.append(intro);
 }else para(root,subject.description,"story-intro");
 const picked=qs.get("topic");
 if(picked && (subject.subtopics||[]).includes(picked)){
  const note=elem("aside",null,"story-focus");
  heading(note,"You chose: "+picked);
  para(note,"This is one part of a larger Pueblo subject. The guide below gives background and links to related stories. A separate source-verified report about this exact topic may not be available yet.");
  root.append(note);
 }
 const s=section(root,"The story behind the question");
 const story=elem("div",null,"story-copy");para(story,subject.overview);s.append(story);
 const topics=section(root,"Explore this topic");
 para(topics,"These are ways into the story, not empty reports or a checklist the reader must complete.");
 list(topics,subject.subtopics);
 const items=[...all.items,...(all.secondaryItems||[])].filter(i=>i.subjects?.some(x=>x.replaceAll("_","-")===subject.slug));
 if(items.length){
  const matches=section(root,"2027 decisions and stories connected to this subject");
  list(matches,items,(li,i)=>li.append(link(i.title,"./issue.html?issue="+encodeURIComponent(i.slug))));
 }
 const methods=section(root,"Connect this subject with research, history, Interconnections and options");
 const visual=elem("p");visual.append(link("See Interconnections and visual explainers","./visuals.html#visual-connected"));methods.append(visual);
 para(methods,"Q Pueblo connects dated primary sources, public responsibilities, money, costs and human effects. Legacy Learning retains earlier versions; Interconnections shows related subjects; options compare possible actions, benefits and risks. Links alone do not prove an allegation, and people retain final authority.");
 list(methods,[
  ["Explore the KOS research approach","kos"],
  ["History and Legacy Learning","history"],
  ["Conflicts, options and solutions","solutions"]
 ],(li,item)=>li.append(link(item[0],"./subject.html?subject="+encodeURIComponent(item[1]))));
 const next=section(root,"Other subjects that help explain it");
 const data=window.__qp_subjects||[];
 list(next,subject.related,(li,slug)=>{
  const target=data.find(x=>x.slug===slug);
  if(target)li.append(link(target.title,"./subject.html?subject="+encodeURIComponent(slug)));
  else li.textContent=String(slug);
 });
 const note=section(root,"Research and evidence status");
 para(note,"This educational guide is an entrance to related research, not a completed on-demand KOS paper. Its wording explains the subject and links known issue stories. Full automatically generated research, linked institutional ledgers and specialist panels have not been deployed.");
}
(async()=>{
 const issueRoot=by("issue-root"),subjectRoot=by("subject-root");
 try{
  if(issueRoot){
   const key=qs.get("issue")||"";
   if(!/^[a-z0-9-]{3,90}$/.test(key))return notFound(issueRoot,"Choose a current or linked issue from the homepage.");
   const data=await getJSON("now-2027.json");
   const issue=[...(data.items||[]),...(data.secondaryItems||[])].find(x=>x.slug===key);
   if(!issue)return notFound(issueRoot,"That issue is not in the current review edition.");
   renderIssue(issueRoot,issue,data);
   focusRequestedSection();
  }else if(subjectRoot){
   const key=qs.get("subject")||"";
   if(!/^[a-z0-9-]{2,90}$/.test(key))return notFound(subjectRoot,"Choose one of the 25 Pueblo subjects.");
   const [subjects,issues,stories]=await Promise.all([getJSON("subjects.v1.json"),getJSON("now-2027.json"),getJSON("entry-stories.v1.json").catch(()=>({entries:[]}))]);
   window.__qp_subjects=subjects.subjects||[];
   const subject=(subjects.subjects||[]).find(x=>x.slug===key);
   if(!subject)return notFound(subjectRoot,"That subject is not in the current guide.");
   renderSubject(subjectRoot,subject,issues,(stories.entries||[]).find(x=>x.slug===key));
   focusRequestedSection();
  }
 }catch{
  const root=issueRoot||subjectRoot;
  if(root){root.replaceChildren(elem("h1","Source record unavailable"),
   elem("p","This preview could not load the current issue material. No claims were generated from missing data."),
   link("Return to Explore Pueblo","./index.html#explore"));}
 }
})();
