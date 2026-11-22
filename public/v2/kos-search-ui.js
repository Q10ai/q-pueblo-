// Q Pueblo Ask KOS: an answer-first user journey, reusing earlier static Q
// research index + authored subject categories + curated source registry.
// Optional wider public discovery requires explicit user action and a
// separately enabled, rate-limited government/scholarly metadata endpoint.
'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const form=$('ask-kos-form'),input=$('ask-kos-query'),category=$('ask-kos-category');
 const compare=$('ask-kos-compare'),local=$('ask-kos-results'),status=$('ask-kos-status');
 const discover=$('ask-kos-discover'),consent=$('ask-kos-consent'),wide=$('ask-kos-public-discovery');
 if(!form||!input||!local||!window.QPKOSResearch||!window.QPLibrarySearch)return;
 const el=(type,text,cls)=>{const n=document.createElement(type);if(text!==undefined)n.textContent=String(text);if(cls)n.className=cls;return n;};
 const link=(url,title,external=false)=>{
  const a=el('a',title);a.href=url;
  if(external)a.rel='noopener noreferrer external';
  return a;
 };
 const section=(title)=>{const s=el('section'),h=el('h2',title);s.append(h);local.append(s);return s;};
 const params=new URLSearchParams(location.search);
 input.value=(params.get('q')||'').slice(0,180);
 let research=null,resources=null,categories=null,ready=false,timer=0;
 const nowDay=()=>{
  const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 };
 const shownCategories=new Set();
 function run(){
  if(!ready)return;
  const q=input.value.trim().slice(0,180);
  local.replaceChildren();
  wide.replaceChildren();
  if(!q){
   status.textContent='Enter a question or topic to search published research and source leads.';
   return;
  }
  const hits=window.QPLibrarySearch.search(research,q,'',18);
  const answer=window.QPKOSResearch.summarize({
   question:q,localSearch:hits,publicSources:resources,asOfDay:nowDay(),
   categories,category:category.value,comparisonPlace:compare.value,
  });
  status.textContent='Found '+hits.total+' matching indexed research entries and '+answer.originalSourceLeads.length+
   ' relevant curated public-source links. These results are not independent fact checks.';
  const overview=section('The closest existing answer');
  overview.append(el('p',answer.summary));
  if(answer.priorReading){
   const art=el('article');
   const h=el('h3');h.append(link(answer.priorReading.url,answer.priorReading.title));
   art.append(h,el('p',answer.priorReading.excerpt),
     el('p',answer.priorReading.status+' · '+answer.priorReading.editionMeaning+': '+(answer.priorReading.edition||'Unknown'),'micro'));
   overview.append(art);
  }else overview.append(el('p','No qualified local answer was found; KOS will not invent one.','micro'));
  if(answer.relatedReadings.length){
   const more=section('Related earlier research');const list=el('ul');
   for(const r of answer.relatedReadings){
    const li=el('li');li.append(link(r.url,r.title),el('span',' · '+r.collection));list.append(li);
   }more.append(list);
  }
  const original=section('Original public-source leads');
  original.append(el('p','These are source collections already cataloged in Q Pueblo. Each must be checked against the actual question before a factual conclusion.'));
  const leads=el('ol');
  for(const r of answer.originalSourceLeads){
   const li=el('li');li.append(link(r.url,r.title+' — '+r.publisher,true),
     el('p',r.description));
   li.append(el('p',(r.checked?'Catalog checked '+r.checked:'Check date unknown')+
     ' · '+(r.freshness==='REVIEW_OVERDUE'?'Review overdue':r.freshness==='CATALOG_REVIEW_NOT_CLAIM_VERIFICATION'?'Catalog review date within window':'Freshness unknown')+
     ' · '+(r.rights||'Link rights unverified'),'micro'));
   leads.append(li);
  }
  if(!answer.originalSourceLeads.length)original.append(el('p','No matching source leads in the curated registry. This does not mean the wider public web has none.'));
  else original.append(leads);
  if(answer.knowledgeFamilies.length){
   const fam=section('Connected public-source families');
   const ul=el('ul');
   for(const x of answer.knowledgeFamilies){
    const li=el('li',x.label+' · '+x.sourceFamilyIds.length+
     ' existing candidate source families. Coverage and live connections are not certified.');
    ul.append(li);
   }fam.append(ul);
  }
  const branches=section('Research pathways and other possible explanations');
  branches.append(el('p','KOS can investigate several disciplines and explanations. These are planned avenues, not completed searches or verified findings.'));
  const ol=el('ol');
  for(const p of answer.researchPlan.paths)ol.append(el('li',p.title+' · '+p.status.replaceAll('_',' ').toLowerCase()));
  branches.append(ol);
  if(compare.value.trim())branches.append(el('p','Requested comparison: '+compare.value.trim().slice(0,100)+
   '. This is a geographic candidate; no other-city results have been checked.'));
  const limits=section('Sources, dates and limitations');
  limits.append(el('p','Local search as of '+answer.asOfDay+
   ' · Source-specific TTLs apply · No new claims independently verified · No public publication authorized.'));
  const ul=el('ul');for(const line of answer.limitations)ul.append(el('li',line));limits.append(ul);
 }
 async function load(){
  try{
   const endpoints=[
    '/v2/library-index.v1.json',
    '/v2/public-resources.v1.json',
    '/v2/kos/public-search-categories.v1.json'
   ];
   const data=await Promise.all(endpoints.map(url=>fetch(url,{credentials:'omit',cache:'no-store'})
    .then(r=>{if(!r.ok)throw Error('Source unavailable');return r.json();})));
   if(data[0].schema!=='qp.public-library-search.v1'||!Array.isArray(data[0].documents)||
      data[1].schema!=='qp.v2.public-resources-projection.v1'||
      data[2].schema!=='qp.kos.public-search-categories.v1')throw Error('Source manifest mismatch');
   research=window.QPLibrarySearch.prepare(data[0].documents);
   resources=data[1].resources.filter(r=>window.QPKOSResearch.safeUri(r.url));
   categories=data[2].categories;
   for(const c of categories){
    if(shownCategories.has(c.id))continue;
    shownCategories.add(c.id);
    const option=el('option',c.label);option.value=c.id;category.append(option);
   }
   ready=true;run();
  }catch{status.textContent='KOS public research indexes are unavailable. No synthetic answer was generated; use the static reports linked below.';}
 }
 form.addEventListener('submit',e=>{e.preventDefault();clearTimeout(timer);run();});
 category.addEventListener('change',run);
 compare.addEventListener('change',run);
 input.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(run,220);});
 discover.addEventListener('click',async()=>{
  wide.replaceChildren();
  const q=input.value.trim().slice(0,180);
  if(q.length<3){wide.append(el('p','Enter a question before requesting wider discovery.'));return;}
  if(!consent.checked){wide.append(el('p','Tick the consent box before sending a query to the external metadata providers.'));return;}
  discover.disabled=true;wide.append(el('p','Requesting bounded public bibliographic and dataset metadata…'));
  try{
   const response=await fetch('/api/kos/discover',{method:'POST',credentials:'omit',
    headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q,consent:true,mode:'broad'})});
   if(!response.ok){
    wide.replaceChildren();
    wide.append(el('p','Live public-source discovery is unavailable or not authorized for this deployment (HTTP '+response.status+'). Local search remains available.'));
    return;
   }
   const result=await response.json();
   if(result.schema!=='qp.kos.public-discovery.v1'||!Array.isArray(result.sources))
    throw Error('Unexpected response');
   wide.replaceChildren();
   const h=el('h3','Wider public research leads');wide.append(h);
   wide.append(el('p','Metadata source leads only; no complete paper or factual verification performed. Provider checks may be incomplete.'));
   const ul=el('ul');
   for(const r of result.sources.slice(0,20)){
    if(!window.QPKOSResearch.safeUri(r.url))continue;
    const li=el('li');li.append(link(r.url,r.title+' — '+r.provider,true),
      el('p','Published '+(r.published||'date unknown')+' · Retrieved '+(r.observedDate||'now')+
       ' · '+r.evidenceStatus,'micro'));
    ul.append(li);
   }
   wide.append(ul);
   if(result.providerErrors?.length)wide.append(el('p','Unavailable providers: '+result.providerErrors.join(', '),'micro'));
  }catch{
   wide.replaceChildren();wide.append(el('p','External source metadata could not be retrieved. No findings were generated.'));
  }finally{discover.disabled=false;}
 });
 load();
})();
