// Public v2 local story finder. No backend, tracking, account state, remote AI or external dependencies.
"use strict";
(() => {
 const input=document.getElementById("subject-search");
 if(!input)return;
 const message=document.getElementById("subject-search-message");
 const directResults=document.createElement("div");directResults.id="subject-search-results";if(message&&(document.getElementById("resident-needs")||input.closest(".ke-home-group")))message.after(directResults);
 const cards=[...document.querySelectorAll("[data-entry-card]")];
 const clean=s=>String(s||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase().replace(/[^a-z0-9]+/g," ").trim();
 const filler=new Set(["a","an","are","be","can","could","do","does","for","from","how","i","in","is","it","my","of","on","our","the","their","there","to","we","what","when","where","which","who","why","will","with","you"]);
 const alternatives=[
  ["jobs","job","work","employers","employment","hiring","business","economy","industry"],
  ["light","lights","electric","electricity","power","utility","utilities","energy","black hills"],
  ["chiles","chile","peppers","farming","agriculture","food","farm"],
  ["water","river","reservoir","drought","irrigation","pueblo reservoir"],
  ["school","schools","college","university","classes","education","training"],
  ["medical","medicare","medicaid","doctors","hospital","health","healthcare"],
  ["rent","rents","homes","housing","apartment","shelter"],
  ["deputies","sheriff","police","jail","safety","crime"],
  ["government","city hall","council","officials","commissioners","accountability"],
  ["money","budget","tax","taxes","cost","spending","funding"],
  ["history","historic","heritage","archives","museum","museums"],
  ["lawsuit","court","law","legal","rights","laws"],
  ["ai","artificial intelligence","technology","automation","digital"]
 ];
 const synonyms=new Map();
 for(const group of alternatives)for(const term of group)synonyms.set(clean(term),group.map(clean));
 const records=cards.map(card=>{
  const title=clean(card.querySelector(".tile-title")?.textContent);
  const question=clean(card.querySelector(".tile-question")?.textContent);
  const story=clean(card.querySelector(".tile-description")?.textContent);
  const all=clean(card.getAttribute("data-search")||[title,question,story].join(" "));
  const words=new Set(all.split(" ").filter(x=>x.length>=3).slice(0,440));
  return {card,title,question,story,all,words};
 });
 const nearby=(a,b,max)=>{
  if(Math.abs(a.length-b.length)>max)return false;
  const row=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
   let previous=row[0];row[0]=i;let best=row[0];
   for(let j=1;j<=b.length;j++){
    const previousRow=row[j];
    row[j]=Math.min(row[j]+1,row[j-1]+1,previous+(a[i-1]===b[j-1]?0:1));
    previous=previousRow;best=Math.min(best,row[j]);
   }
   if(best>max)return false;
  }
  return row[b.length]<=max;
 };
 const rank=(record,term)=>{
  const candidates=synonyms.get(term)||[term];
  let best=0;
  for(const q of candidates){
   if(record.title.includes(q))best=Math.max(best,7);
   else if(record.question.includes(q))best=Math.max(best,5);
   else if(record.story.includes(q))best=Math.max(best,4);
   else if(record.all.includes(q))best=Math.max(best,2);
  }
  if(best)return best;
  if(term.length<4)return 0;
  const limit=term.length>=5?2:1;
  for(const word of record.words){
   if(Math.abs(word.length-term.length)<=limit&&nearby(term,word,limit))return 1;
  }
  return 0;
 };
 const filter=()=>{
  const raw=clean(input.value.slice(0,180));
  const terms=[...new Set(raw.split(" ").filter(x=>x&&!filler.has(x)))].slice(0,8);
  if(!terms.length){
   directResults.replaceChildren();
   for(const record of records)record.card.hidden=false;
   if(message)message.textContent="Browse all subjects.";
   return;
  }
  const scored=records.map(record=>{
   const values=terms.map(term=>rank(record,term));
   return {...record,score:values.reduce((sum,n)=>sum+n,0),matched:values.filter(Boolean).length};
  });
  const minimum=Math.max(1,Math.ceil(terms.length*.55));
  const matches=scored.filter(r=>r.matched>=minimum).sort((a,b)=>b.score-a.score);
  const cutoff=new Set(matches.slice(0,12).map(r=>r.card));
  directResults.replaceChildren();if(directResults.isConnected)for(const r of matches.slice(0,12)){const a=document.createElement("a");a.href=r.card.getAttribute("href");a.textContent=r.card.querySelector(".tile-title").textContent;directResults.append(a);}
  for(const r of records)r.card.hidden=!cutoff.has(r.card);
  if(message)message.textContent=matches.length
    ?(matches.length>12?"Showing 12 of "+matches.length+" matching stories. Try a more specific word.":matches.length+" matching Pueblo "+(matches.length===1?"story":"stories")+". Select a topic or use the guided choices.")
    :"No clear match yet. Try a shorter word, another name, or browse the guided choices.";
  if(!matches.length&&directResults.isConnected){
   const options=[["/v2/kos/ask.html?q="+encodeURIComponent(input.value.trim().slice(0,180)),"Ask Q"],["/v2/library.html?q="+encodeURIComponent(input.value.trim().slice(0,180)),"Search all research"],["/v2/everyday-resources.html","Community resources"],["#contact-pueblo","Request more information"]];
   for(const [href,label] of options){const a=document.createElement("a");a.href=href;a.textContent=label;directResults.append(a);}
  }
 };
 // The release projection moves long keyword strings out of the first HTML response.
 // The existing source/dev build still works with inline keywords. No duplicate fetch.
 let loading=false,loaded=cards.every(c=>c.hasAttribute('data-search'));
 function hydrate(){
  if(loaded||loading)return;
  loading=true;
  fetch('/v2/tile-keywords.v1.json',{credentials:'omit'}).then(r=>{if(!r.ok)throw Error('Keyword index unavailable');return r.json();}).then(data=>{
   if(data.schema!=='qp.v2.tile-keywords.v1'||!data.entries||records.some(r=>typeof data.entries[r.card.dataset.topic]!=='string'))throw Error('Keyword index mismatch');
   for(const r of records){r.all=clean(data.entries[r.card.dataset.topic]);r.words=new Set(r.all.split(' ').filter(x=>x.length>=3).slice(0,440));}
   loaded=true;filter();
  }).catch(()=>{if(message&&input.value.trim())message.textContent+=' Extended keyword search is unavailable; title and description search still works.';}).finally(()=>{loading=false;});
 }
 input.addEventListener("focus",hydrate,{once:true});
 input.addEventListener("input",()=>{filter();hydrate();});
 input.addEventListener("search",()=>{filter();hydrate();});
 filter();
})();

// Optional local suggestion layer; native 26-tile search still works if it cannot load.
(()=>{const script=document.createElement('script');script.src='/v2/search-guide-ui.js';script.defer=true;document.head.append(script);})();


// The primary navigation is authored in HTML. Do not append duplicate search links.

(()=>{const form=document.getElementById("subject-jump-form"),select=document.getElementById("subject-jump");if(!form||!select)return;form.addEventListener("submit",event=>{const route=select.selectedOptions[0]?.dataset.route;if(!route||!/^\/v2\/kos\/[a-z0-9-]+\.html$/.test(route))return;event.preventDefault();location.assign(route);});})();

// Preserve informative artwork fallbacks after dedicated image replacement. Error events do not bubble.
(()=>{const selector='img.qp-visual-picture,img.qp-news-picture';const failed=img=>{if(img.matches(selector))img.classList.add('qp-art-failed');};document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement)failed(e.target);},true);document.addEventListener('load',e=>{if(e.target instanceof HTMLImageElement&&e.target.matches(selector))e.target.classList.remove('qp-art-failed');},true);for(const img of document.querySelectorAll(selector))if(img.complete&&img.naturalWidth===0&&img.getAttribute('src'))failed(img);})();
