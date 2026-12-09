// Ask Q Pueblo: one natural question, full public library search, plain-English answers.
// No implied live AI, unsourced claims, or instruction lists for visitors.
'use strict';
(()=>{
 const form=document.getElementById('library-form'),input=document.getElementById('library-query');
 const collection=document.getElementById('library-collection'),status=document.getElementById('library-status');
 const root=document.getElementById('library-results');
 if(!form||!input||!collection||!root||!window.QPLibrarySearch)return;
 const el=(tag,text)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=String(text);return node;};
 const localLink=(url,title)=>{
  if(!/^\/(?!\/)[a-zA-Z0-9/_.,?=&#%+-]+$/.test(url)||url.includes('..'))return el('span',title);
  const a=el('a',title);a.href=url;if(/\.(?:txt|md|json|csv)(?:[?#]|$)/i.test(url)){a.download='';if(!/\bdownload\b/i.test(title))a.textContent='Download '+title;}return a;
 };
 const details=(name,contents)=>{
  const d=el('details'),s=el('summary',name);d.append(s);
  if(typeof contents==='string')d.append(el('p',contents));else d.append(contents);
  return d;
 };
 const params=new URLSearchParams(location.search);
 input.value=(params.get('q')||'').slice(0,180);
 if([...collection.options].some(x=>x.value===params.get('collection')))collection.value=params.get('collection');
 let documents=null,featured=[],papers=[],timer;
 function render(){
  if(!documents)return;
  root.replaceChildren();
  const query=input.value.trim(),result=QPLibrarySearch.search(documents,query,collection.value,14);
  if(result.needsQuery){status.textContent='Ask about a local issue, person, organization, contract, or service.';return;}
  status.textContent=result.total?'Related dated research — relevance matches, not a live answer or current verification':'No close match in the published research library. Q Pueblo has not established an answer to this question yet.';
  if(!result.hits.length){
   const gap=el('section');gap.className='qp-no-match-navigation';gap.append(el('h2','Other ways to find what you need'),el('p','No exact answer is established here. Try another starting point or send a voluntary research request.'));
   const links=el('ul');for(const [url,label] of [['/v2/kos/ask.html?q='+encodeURIComponent(query),'Ask Q this question'],['/v2/everyday-resources.html','Community resources'],['/v2/kos/index.html','All topics'],['/#q10-prompt-builder','Prompt Builder'],['/#contact-pueblo','Request more information']]){const li=el('li');li.append(localLink(url,label));links.append(li);}gap.append(links);root.append(gap);return;
  }
  const best=result.hits[0];
  // Respect the selected collection and ranked evidence set. Never promote a paper outside the returned matches.
  const first=best.doc;const paper=papers.find(p=>p.id===first.id);
  const featuredMatch=featured.find(x=>x.id===first.id);
  const panel=el('section');panel.className='direct-answer';
  panel.append(el('h2','Closest dated research'),el('p','This is a match to existing material, not a newly verified answer. A proposed or scheduled decision is not proof it occurred. For current status, check the original authority and latest dated records.'));
  if(paper&&best.matchClass==='TITLE_RELATED'){
   panel.append(el('p',paper.abstract),el('p','Research date: '+paper.edition+' · '+(paper.status||'Dated research; current status may differ.')));
   const b=el('div',paper.text);b.className='qp-authored-body';panel.append(b);
   panel.append(localLink(paper.url,'Read the complete research paper'),el('p',''),localLink(paper.download,'Download the complete paper'));
  }else if(featuredMatch?.publicAnswer&&best.matchClass==='TITLE_RELATED'){
   panel.append(el('p',featuredMatch.publicAnswer.answer));
   const why=el('p');why.append(el('strong','Why it matters: '),el('span',featuredMatch.publicAnswer.impact));panel.append(why);
   const date=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Denver',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
   const day=date.year+'-'+date.month+'-'+date.day;
   const expired=typeof featuredMatch.reviewDue==='string'&&day>featuredMatch.reviewDue;
   panel.append(el('p',(expired?'Last known: ':'Information date: ')+featuredMatch.asOf+' · '+featuredMatch.stateLabel+(expired?' · Review date passed; later status unknown.':'')));
   const evidence=el('div');
   evidence.append(el('h3','What the records establish'));
   const facts=el('ul');for(const fact of featuredMatch.publicAnswer.facts)facts.append(el('li',fact));evidence.append(facts);
   evidence.append(el('h3','What remains unresolved'),el('p',featuredMatch.publicAnswer.unknown));
   const sources=el('ul');
   for(const source of featuredMatch.sources){const li=el('li'),a=el('a',source.title+' — '+source.publisher);a.href=source.url;a.rel='noopener noreferrer';li.append(a);sources.append(li);}
   evidence.append(el('h3','Original sources'),sources);
   panel.append(evidence);
  }else{
   panel.append(el('p','The search found related material, but this match alone does not establish a verified answer. Open the research and original sources to check the specific question.'));
  }
  panel.append(localLink('/v2/kos/ask.html?q='+encodeURIComponent(query)+'&topic='+encodeURIComponent(first.title),'Ask a follow-up or get a research product'));panel.append(el('p',''));panel.append(localLink(first.url,'Supporting research'));
  root.append(panel);
  if(result.hits.length>1){
   const section=el('section'),heading=el('h2','More related information'),list=el('ul');
   section.append(heading);
   for(const {doc} of result.hits.filter(x=>x.doc.id!==first.id).slice(0,8)){
    const li=el('li');li.append(localLink(doc.url,doc.title));list.append(li);
   }
   section.append(list);
   root.append(section);
  }
 }
 form.addEventListener('submit',e=>{e.preventDefault();clearTimeout(timer);render();});
 input.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(render,200);});
 collection.addEventListener('change',render);
 Promise.all([
  fetch('/v2/library-index.v1.json',{credentials:'omit'}).then(r=>{if(!r.ok)throw Error('Index unavailable');return r.json();}),
  fetch('/v2/now-2027.json',{credentials:'omit'}).then(r=>{if(!r.ok)throw Error('Public edition unavailable');return r.json();}),
  // Editorial supplemental record: independent of the deterministic historical source index.
  // Only add publicly packaged evidence; failed fetch must not disable Ask Q search.
  fetch('/v2/rye-mountain-park.v1.json',{credentials:'omit'}).then(r=>r.ok?r.json():null).catch(()=>null)
 ]).then(async ([index,watch,rye])=>{
  if(index.schema!=='qp.public-library-search.v1'||!Array.isArray(index.documents)||!Array.isArray(watch.items))throw Error('Index invalid');
  const supplement=rye?.schema==='qp.pueblo.living-investigation.v1'&&rye.id==='QP-ENV-RYE-2026-001'?[{
   id:'living:'+rye.id,title:rye.displayTitle,url:'/v2/rye-mountain-park.html',
   collections:['living','pages'],edition:rye.asOf,editionMeaning:'Dated living research edition',
   status:rye.status,recordIds:[rye.id],input:'v2/rye-mountain-park.v1.json',
   text:[rye.displayTitle,rye.scope?.forestType,rye.scope?.methods,
    rye.chronology?.map(e=>e.description),rye.evidence?.map(e=>e.claim),
    rye.openItems,rye.entities?.map(e=>e.name),rye.sources?.map(s=>s.title)].flat(2).filter(Boolean).join(' ')
  }]:[];
  const authored=await fetch('/v2/research-papers.v1.json',{credentials:'omit'}).then(r=>r.ok?r.json():null).catch(()=>null);
  papers=authored?.schema==='qp.kos.authored-papers.v1'&&Array.isArray(authored.papers)?authored.papers.filter(p=>/^paper:[a-z0-9-]+$/.test(p.id)&&(/^\/v2\/research\/[a-z0-9-]+\.html$/.test(p.url)||['/v2/economic-heritage.html','/v2/records-access.html'].includes(p.url))&&/^\/v2\/research\/[a-z0-9-]+\.txt$/.test(p.download)&&typeof p.abstract==='string'&&typeof p.text==='string'):[];
   const packetIndex=await fetch("/v2/research/aspen-acres-packets.v1.json",{credentials:"omit"}).then(r=>r.ok?r.json():null).catch(()=>null);
   if(packetIndex?.schema==="qp.aspen.public-packets.v1"&&Array.isArray(packetIndex.papers))papers.push(...packetIndex.papers.filter(p=>/^paper:aspen-[a-z0-9-]+$/.test(p.id)&&/^\/v2\/research\/aspen-acres\.html#packet-[a-z0-9-]+$/.test(p.url)&&/^\/v2\/research\/aspen-packets\/[a-z0-9-]+\.txt$/.test(p.download)&&typeof p.abstract==="string"&&typeof p.text==="string"));

   const recovered=await fetch('/v2/research/knowledge-editions.v1.json',{credentials:'omit'}).then(r=>r.ok?r.json():null).catch(()=>null);
   if(recovered?.schema==='qp.public-knowledge-editions.v1'&&Array.isArray(recovered.papers))papers.push(...recovered.papers.filter(p=>/^paper:(?:canonical|living)-[a-z0-9-]+$/.test(p.id)&&/^\/v2\/kos\/[a-z0-9-]+\.html#knowledge-(?:canonical|living)-[a-z0-9-]+$/.test(p.url)&&/^\/v2\/research\/knowledge-editions\/(?:canonical|living)-[a-z0-9-]+\.txt$/.test(p.download)&&typeof p.abstract==='string'&&typeof p.text==='string'));
  documents=QPLibrarySearch.prepare([...index.documents,...supplement,...papers.map(p=>({...p,text:p.keywords+' '+p.abstract+' '+p.text}))]);featured=watch.items;
  if(supplement.length)for(const opt of collection.options){
   if(['living','pages'].includes(opt.value)){
    const count=index.collections.find(x=>x.id===opt.value)?.count;
    if(Number.isSafeInteger(count))opt.textContent=(opt.value==='living'?'Living research':'Public reading pages');
   }
  }
  render();
 }).catch(()=>{status.textContent='The published information could not be loaded. The topic links below remain available.';});
})();
// Optional context guidance reuses the same public index.
(()=>{const script=document.createElement('script');script.src='/v2/search-guide-ui.js';script.defer=true;document.head.append(script);})();
(()=>{const script=document.createElement('script');script.src='/v2/public-resource-search.js';script.defer=true;document.head.append(script);})();
