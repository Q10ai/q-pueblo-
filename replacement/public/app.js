const $=id=>document.getElementById(id);
const status=$("status"), cards=$("cards"), panel=$("reader"), reading=$("reading"), more=$("more");
let next=null,current="",serial=0,detailSerial=0,listController=null,detailController=null;
function el(tag,txt,cls){const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n;}
async function get(path,signal){const res=await fetch(path,{headers:{Accept:"application/json"},signal});if(!res.ok)throw Error("Unavailable");return res.json();}
function card(t){const b=el("button",undefined,"topic");b.type="button";b.append(el("strong",t.title),el("span",t.description));b.addEventListener("click",()=>open(t.slug));return b;}
async function list(query,append=false){
 if(!append){current=query;cards.replaceChildren();next=null;}
 const id=++serial;listController?.abort();listController=new AbortController();
 more.hidden=true;status.textContent="Loading…";
 try{
  const qs=new URLSearchParams({q:current,limit:"24",offset:String(append?next??0:0)});
  const data=await get("/api/v1/topics?"+qs,listController.signal);if(id!==serial)return;
  for(const t of data.items)cards.append(card(t));
  next=data.nextOffset;more.hidden=next===null;
  status.textContent=cards.children.length?cards.children.length+" topics shown":current?"No matching topics.":"No reviewed catalog edition is available yet.";
 }catch(err){if(id!==serial||err.name==="AbortError")return;status.textContent="The catalog is temporarily unavailable. The existing site is still accessible.";}
}
async function open(slug){
 const id=++detailSerial;detailController?.abort();detailController=new AbortController();
 reading.replaceChildren(Object.assign(el("h2","Loading…"),{id:"reader-title"}));
 if(!panel.open)panel.showModal();
 try{
  const t=await get("/api/v1/topics/"+encodeURIComponent(slug),detailController.signal);if(id!==detailSerial||!panel.open)return;
  const heading=el("h2",t.title);heading.id="reader-title";reading.replaceChildren(heading,el("p",t.description),el("h3","Overview"),el("p",t.overview));
  if(t.subtopics?.length){const ul=el("ul");for(const s of t.subtopics)ul.append(el("li",s));reading.append(el("h3","Explore within this topic"),ul);}
  if(t.related?.length){const related=el("div",undefined,"related");for(const r of t.related){const b=el("button",r.title,"secondary");b.type="button";b.addEventListener("click",()=>open(r.slug));related.append(b);}reading.append(el("h3","Related topics"),related);}
  const p=t.provenance;
  if(p){
   reading.append(el("h3","Where this comes from"),el("p","Educational catalog dated "+p.asOf+". This is an overview, not independent verification or a live update."));
   if(/^[0-9a-f]{40}$/.test(p.commit)&&p.path==="public/v2/subjects.v1.json"){const a=el("a","View the original source catalog");a.href="https://github.com/Q10ai/q-pueblo-/blob/"+p.commit+"/"+p.path;a.target="_blank";a.rel="noopener noreferrer";reading.append(a);}
  }
  panel.scrollTop=0;heading.tabIndex=-1;heading.focus({preventScroll:true});
 }catch(err){if(id!==detailSerial||err.name==="AbortError")return;reading.replaceChildren(Object.assign(el("h2","Topic unavailable"),{id:"reader-title"}),el("p","Please try again or browse the existing site."));}
}
$("search").addEventListener("submit",e=>{e.preventDefault();list($("q").value.trim());});
more.addEventListener("click",()=>list(current,true));
$("close").addEventListener("click",()=>panel.close());
panel.addEventListener("close",()=>{detailSerial++;detailController?.abort();});
list("");
