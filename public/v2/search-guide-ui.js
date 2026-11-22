// Q Pueblo: local, privacy-preserving, accessible guided search popup.
// Suggestions come only from the published 25 tiles, their authored subtopics,
// and the 10+1 dated public issue register. No tracking, remote AI, or HTML injection.
"use strict";
(() => {
 const inputs=["subject-search","library-query"].map(id=>document.getElementById(id)).filter(Boolean);
 if(!inputs.length)return;
 const plain=s=>String(s||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
 const safeUrl=s=>typeof s==="string"&&/^\/v2\/[a-zA-Z0-9/_.,?=&#%+-]+$/.test(s)&&!s.includes("..")&&!s.startsWith("//");
 const searchHint="Search the full public research library";
 const kindLabel={tile:"Pueblo tile",subcategory:"Subcategory",featured:"Top 10 issue",secondary:"Other relevant issue",library:"Broader research"};
 const filler=new Set(["what","where","which","when","does","will","with","have","this","that","pueblo","about","the","and","for"]);
 let index=null,failed=false;
 const configs=inputs.map((input,ordinal)=>{
  const wrap=document.createElement("div");wrap.className="qp-search-guide-wrap";
  input.parentNode.insertBefore(wrap,input);wrap.append(input);
  const list=document.createElement("div");
  list.className="qp-search-guide-popup";list.id="qp-search-popup-"+ordinal;
  list.setAttribute("role","listbox");list.setAttribute("aria-label","Suggested Pueblo topics and research paths");
  list.hidden=true;wrap.append(list);
  input.setAttribute("role","combobox");
  input.setAttribute("aria-autocomplete","list");
  input.setAttribute("aria-haspopup","listbox");
  input.setAttribute("aria-expanded","false");
  input.setAttribute("aria-controls",list.id);
  return {input,wrap,list,open:false,active:-1,items:[]};
 });
 function score(r,q){
  const normTitle=plain(r.title),normDesc=plain(r.description),normTerms=plain(r.terms);
  const words=[...new Set(q.split(" ").filter(x=>x&&!filler.has(x)))].slice(0,8);
  if(!words.length)return 0;
  let matched=0,total=0;
  for(const w of words){
   if(normTitle===w){total+=15;matched++;continue;}
   if(normTitle.startsWith(w)){total+=10;matched++;continue;}
   if(normTitle.includes(w)){total+=7;matched++;continue;}
   if(normDesc.includes(w)){total+=4;matched++;continue;}
   if(normTerms.includes(w)){total+=1;matched++;continue;}
  }
  return matched>=Math.max(1,Math.ceil(words.length*.5))?total:0;
 }
 function optionsFor(query){
  if(!index)return [];
  if(!query.trim())return index.filter(r=>r.kind==="tile").slice(0,5);
  return index.map(r=>({r,score:score(r,plain(query))}))
   .filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.r.title.localeCompare(b.r.title))
   .slice(0,8).map(x=>x.r);
 }
 function close(c){
  c.list.hidden=true;c.open=false;c.active=-1;
  c.input.setAttribute("aria-expanded","false");c.input.removeAttribute("aria-activedescendant");
 }
 function closeOthers(except){for(const c of configs)if(c!==except)close(c);}
 function go(url){if(safeUrl(url))window.location.assign(url);}
 function setActive(c,value){
  c.active=value;
  const nodes=[...c.list.querySelectorAll('[role="option"]')];
  nodes.forEach((node,i)=>{node.setAttribute("aria-selected",i===value?"true":"false");});
  if(value>=0&&nodes[value]){
   c.input.setAttribute("aria-activedescendant",nodes[value].id);
   nodes[value].scrollIntoView({block:"nearest"});
  }else c.input.removeAttribute("aria-activedescendant");
 }
 function render(c){
  closeOthers(c);
  c.list.replaceChildren();c.items=[];
  if(failed){close(c);return;}
  if(!index){close(c);return;}
  const query=c.input.value.slice(0,180),matches=optionsFor(query);
  const title=document.createElement("p");
  title.className="qp-popup-heading";
  title.textContent=query.trim()?"Matching Pueblo pathways":"Where would you like to start?";
  c.list.append(title);
  const add=(r)=>{
   if(!safeUrl(r.url))return;
   const option=document.createElement("button");
   option.type="button";option.className="qp-popup-option";
   option.setAttribute("role","option");option.setAttribute("aria-selected","false");option.tabIndex=-1;
   option.id=c.list.id+"-option-"+c.items.length;
   const badge=document.createElement("span");
   badge.className="qp-popup-kind";badge.textContent=kindLabel[r.kind]||"Pueblo topic";
   const name=document.createElement("strong");name.textContent=r.title;
   const detail=document.createElement("span");detail.className="qp-popup-detail";detail.textContent=r.description||"";
   option.append(badge,name,detail);
   option.addEventListener("pointerdown",e=>e.preventDefault());
   option.addEventListener("click",()=>go(r.url));
   c.list.append(option);c.items.push(r);
  };
  for(const result of matches)add(result);
  if(!matches.length){
   const no=document.createElement("p");no.className="qp-popup-detail";
   no.textContent="No direct tile or subcategory match. Try fewer words or search the public archive.";
   c.list.append(no);
  }
  const q=query.trim();
  const library={kind:"library",title:searchHint,description:q?"Search additional public reports for “"+q+"”":"Explore earlier reports, documents and institutional records",
   url:"/v2/library.html"+(q?"?q="+encodeURIComponent(q):"")};
  add(library);
  c.open=true;c.list.hidden=false;c.input.setAttribute("aria-expanded","true");setActive(c,-1);
 }
 for(const c of configs){
  c.input.closest("form")?.addEventListener("submit",()=>close(c));
  c.input.addEventListener("focus",()=>render(c));
  c.input.addEventListener("input",()=>render(c));
  c.input.addEventListener("keydown",e=>{
   if(e.key==="Escape"&&c.open){close(c);e.preventDefault();return;}
   if(e.key==="ArrowDown"||e.key==="ArrowUp"){
    if(!c.open)render(c);
    if(!c.items.length)return;
    const direction=e.key==="ArrowDown"?1:-1;
    setActive(c,(c.active+direction+c.items.length)%c.items.length);
    e.preventDefault();return;
   }
   if(e.key==="Enter"&&c.open&&c.active>=0&&c.items[c.active]){
    e.preventDefault();go(c.items[c.active].url);return;
   }
   if(e.key==="Tab")close(c);
  });
 }
 // Close AFTER another control has received its click. Closing on pointerdown
 // moved the expanding panel before pointerup and cancelled form/guide clicks.
 document.addEventListener("click",e=>{for(const c of configs)if(!c.wrap.contains(e.target))close(c);});
 fetch("/v2/kos/search-guide.v1.json",{credentials:"omit"})
  .then(r=>{if(!r.ok)throw Error("Index unavailable");return r.json();})
  .then(x=>{
   if(x.schema!=="qp.v2.guided-search-index.v1"||!Array.isArray(x.records)||x.counts?.tiles!==25||
      x.counts?.featured!==10||x.counts?.secondary!==1)throw Error("Invalid guided index");
   index=x.records.filter(r=>["tile","subcategory","featured","secondary"].includes(r.kind)&&safeUrl(r.url));
   for(const c of configs)if(document.activeElement===c.input)render(c);
  })
  .catch(()=>{failed=true;for(const c of configs)close(c);}); // Native tile search remains available.
})();
