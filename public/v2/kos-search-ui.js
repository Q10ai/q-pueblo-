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
 function renderCrosswalk(){
  if(!window.QPCrosswalk||!research)return;
  const result=window.QPCrosswalk.retrieve({question:input.value,documents:research.map(r=>r.doc),indexEdition:crosswalkEdition,limit:1000});
  if(!result.pilotApplicable)return;
  const outer=section('Connected research across subjects');
  outer.append(el('p','Q searches its existing public index for related questions, dates and records. Connections are discovery leads, not proof of a causal relationship or a new fact-check.','micro'));
  if(result.lanes.some(l=>l.id==='assets'))outer.append(link('/v2/research/public-asset-intelligence-2026-12-04.html','Read the public buildings, taxes and asset lifecycle investigation'));
  outer.append(el('p','Index edition: '+(result.indexEdition||'unknown')+' · '+result.distinctEligibleRoutes+' distinct eligible routes. Private research, unindexed files and external source contents are not searched.','micro'));
  for(const lane of result.lanes){
   if(!lane.candidateCount)continue;
   const d=el('details');d.append(el('summary',lane.label+' ('+lane.candidateCount+')'));
   const ul=el('ul');for(const row of lane.records){const li=el('li');li.append(link(row.url,row.title),el('p',(row.edition||'Edition unknown')+' · '+row.status,'micro'));ul.append(li);}d.append(ul);
   if(lane.omittedCount)d.append(el('p',lane.omittedCount+' additional matches omitted from this bounded display.','micro'));
   outer.append(d);
  }
 }
 function renderNextSteps(title='Still looking for an answer?'){
  const next=section(title);
  next.append(el('p','Browse another topic, find local resources, build a research prompt, or request more information. A missing record is not a finding.'));
  const choices=[['/v2/kos/index.html','Browse all topics'],['/v2/everyday-resources.html','Find community resources'],['/v2/library.html','Search the research library'],['/#q10-prompt-builder','Build a reusable research prompt'],['/#contact-pueblo','Request more information or suggest a correction']];
  const list=el('ul');for(const [url,label] of choices){const li=el('li');li.append(link(url,label));list.append(li);}
  next.append(list,el('p','No request is sent or stored by these links. Choose what to share; use public information only.','micro'));
 }
 const params=new URLSearchParams(location.search);
 input.value=(params.get('q')||'').slice(0,180);
 let research=null,resources=null,categories=null,featured=[],papers=[],ready=false,timer=0,crosswalkEdition=null;
 let productContext=null,recordData={},utm=null,utmSearch=[],answerExtensions={},semanticTopics=[],publicExplanations={};
 const output=$('qified-output'),productStatus=$('qified-status'),copy=$('qified-copy'),save=$('qified-save');
 const nowDay=()=>{
  const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 };
 const shownCategories=new Set();
 function run(){
  if(!ready)return;
  const q=input.value.trim().slice(0,180);const originalQuery=q===(params.get('q')||'').trim();const topic=originalQuery?(params.get('topic')||'').slice(0,180):'';
  local.replaceChildren();wide.replaceChildren();
  if(!q){productContext=null;if(output){output.value='';const readable=$('qified-readable');if(readable)readable.textContent='';copy.disabled=true;save.disabled=true;}status.textContent='Ask about any Pueblo issue, person, organization, service, or contract.';return;}
  const exactTopics=(!params.get('record')||!originalQuery)?(window.QPAnswerDelivery?.exactTopicMatches(semanticTopics,q,topic)||[]):[];
  if(exactTopics.length>1){
   productContext=null;if(output){output.value='';const readable=$('qified-readable');if(readable)readable.textContent='';copy.disabled=true;save.disabled=true;}
   status.textContent='More than one exact topic matches; choose the subject.';
   const answer=section('Choose the relevant subject');
   const list=el('ul');for(const row of exactTopics){const item=el('li');item.append(link(row.url,row.title+' — '+row.subject.replace(/-/g,' ')));list.append(item);}answer.append(list);
   return;
  }
  const exactTopic=exactTopics[0];
  if(exactTopic){
   productContext=null;
   if(output){output.value='';const readable=$('qified-readable');if(readable)readable.textContent='';copy.disabled=true;save.disabled=true;}
   status.textContent='Exact published subject · dated research and guidance.';
   const answer=section(exactTopic.title);
   if(exactTopic.relatedReading?.excerpt){answer.append(el('h3','Related published research: '+exactTopic.relatedReading.title),el('p',exactTopic.relatedReading.excerpt),el('p','This is a related dated reading, not a new finding or proof that it answers every aspect of the question.','micro'));}
   answer.append(el('p',exactTopic.answer),link(exactTopic.url,'Read the matching topic and its source-linked research'));
   if(exactTopic.practicalRoute)answer.append(el('p','Local services and information:'),link(exactTopic.practicalRoute,'Open the related directory or service guide'));
   answer.append(el('p','This is topic-specific guidance, not a new verified finding. The linked readings retain their own dates and limitations.'));
   return;
  }
  // A practical directory is a direct answer path; do not rank unrelated civic papers.
  const direct=(!params.get('record')||!originalQuery)&&window.QPAnswerDelivery?.communityDestination(q,topic);
  if(direct){
   productContext=null;
   if(output){output.value='';const readable=$('qified-readable');if(readable)readable.textContent='';copy.disabled=true;save.disabled=true;}
   status.textContent='Matching local directory · organizer dates and availability may change.';
   const answer=section(direct.label);
   answer.append(el('p','Open the relevant Pueblo directory section for local providers, venues and organizer calendars. It is a dated source guide, not a live schedule.'),link(direct.url,'Open '+direct.label),el('p','If your question is about a particular event, check the organizer’s current listing. Q Pueblo does not invent dates or availability.'));
   return;
  }
  // Broad news questions are a dated briefing, not a search for an architecture paper.
  if((!params.get('record')||!originalQuery)&&window.QPAnswerDelivery?.isCurrentOverview(q)){
   productContext={question:q,doc:null,related:[],relatedPapers:[],asOf:nowDay(),comparisonPlace:compare.value,sourceLeads:[]};
   if(output){output.value='';const readable=$('qified-readable');if(readable)readable.textContent='';copy.disabled=true;save.disabled=true;}
   const overview=section('What’s happening in Pueblo');
   overview.append(el('p','Here are the latest available issue summaries in our published register. Each has its own source date; this is not a live news feed. Pictures are illustrations.'));
   const issueArt={'public-trust-transition-2027':'legal-accountability','regional-jobs-coordination-2027':'economy','county-budget-2027':'budgets','city-budget-2027':'government','energy-rate-2027':'utility-rates','medicaid-2027':'healthcare','sheriff-staffing-2027':'safety','csac-2027':'community-action','pueblo-west-infrastructure-2027':'water-energy','ai-records-transition-2027':'future'};
   const list=el('div',undefined,'qp-current-briefs');const usedArt=new Set();
   for(const [i,item] of featured.entries()){
    if(!item.publicAnswer?.answer)continue;
    const card=el('article',undefined,'qp-current-brief');const image=issueArt[item.id.split(':').at(-1)];if(image&&!usedArt.has(image)){usedArt.add(image);const pic=el('img',undefined,'qp-editorial-thumb');pic.src='/assets/subject-icons/'+image+'.webp';pic.alt='';pic.width=192;pic.height=192;pic.loading='lazy';pic.decoding='async';card.append(pic);}card.append(el('h3',item.title),el('p',item.publicAnswer.answer),el('p','Research date: '+item.asOf+' · '+item.stateLabel,'micro'));
    const detail=el('details');detail.append(el('summary','Evidence and what is still unknown'),el('p',item.publicAnswer.unknown||'See the dated issue research.'));
    const sources=el('ul');for(const src of item.sources||[]){if(window.QPKOSResearch.safeUri(src.url)){const li=el('li');li.append(link(src.url,src.title,true));sources.append(li);}}
    detail.append(sources);card.append(detail);list.append(card);
   }
   overview.append(list,link('/v2/now.html','Explore the full current-issues collection'),el('p','More dated reporting:'));
   overview.append(link('/v2/research/pueblo-airport-hangar-2026-11-26.html','November 30 airport hangar veto research'),el('p','Regional news and perspectives:'),link('/v2/regional-pulse-2026-11-27.html','Regional news and Pulse of the People'));
   status.textContent='Published Pueblo briefing · not a live search';return;
  }
  const hits=window.QPLibrarySearch.search(research,q,'',18);
  const exact=params.get('record');
  const exactRequested=Boolean(exact&&input.value.trim()===(params.get('q')||'').trim());
  const selected=exactRequested?research.find(r=>r.doc.id===exact)?.doc:null;
  const selectedCategory=categories.find(c=>c.id===category.value);
  const slugs=new Set(selectedCategory?.relatedTileSlugs||[]);
  const relevant=d=>slugs.has(String(d.id).replace(/^subject:/,''))||featured.some(i=>i.id===d.id&&i.subjects.some(s=>slugs.has(s)));
  const ranked=hits.hits.slice().sort((a,b)=>(b.score+(relevant(b.doc)?5:0))-(a.score+(relevant(a.doc)?5:0)));
  // Prefer an authored paper only if it matched the search and is close to the best relevance score.
  const top=ranked[0],authoredHit=ranked.find(x=>papers.some(p=>p.id===x.doc.id)&&top&&x.score>=top.score-5);
  const original=exactRequested?selected:(authoredHit||top)?.doc;const matched=window.QPAnswerDelivery?.rank(papers,q,topic,exactRequested?exact:'')||[];const first=exactRequested?(selected?(matched[0]||selected):null):(matched[0]||original);
  const seen=new Set([first?.url].filter(Boolean));const unique=rows=>rows.filter(d=>{if(!d?.url||seen.has(d.url))return false;seen.add(d.url);return true;});const relatedPapers=unique(matched.filter(p=>p.id!==first?.id));const related=unique(ranked.map(x=>x.doc).filter(d=>d.id!==first?.id));
  productContext={question:q,doc:first||null,featured:featured.find(x=>x.id===first?.id),record:window.QPQifiedProduct?.recordContext(first,recordData),related,paper:papers.find(p=>p.id===first?.id)||null,relatedPapers,asOf:nowDay(),comparisonPlace:compare.value,sourceLeads:window.QPKOSResearch.rankSources(q,resources,{today:nowDay(),max:7})};
  if(output){output.value='';const readable=$('qified-readable');if(readable)readable.textContent='';copy.disabled=true;save.disabled=true;productStatus.textContent='Assembling the available research…';}
  status.textContent=hits.total?'Found '+hits.total+' related public records. Here are the closest published matches; they may not answer the exact question.':'No close match in our published records. Q Pueblo does not have an established answer yet.';
  if(exactRequested&&!first){status.textContent='This exact public record is unavailable in this edition. No different record was substituted.';renderNextSteps();return;}
  if(exactRequested)status.textContent=first.id===exact?'Opened the exact published record.':'Opened the exact published record with related published research; index metadata remains distinct.';
  if(!first){const gap=section('What Q Pueblo can establish');gap.append(el('p','No exact answer is established in the available research. Q Pueblo retains responsibility for researching the gap; the reader does not need to perform the investigation. Live research is not currently enabled.'));const p=el('p');p.append(link('mailto:Q10pueblo@gmail.com?subject=Q%20Pueblo%20research%20request','Request further research by email'));gap.append(p,el('p','This opens your email app. Nothing is sent automatically, and your question is not included unless you choose to add it. Share only public information.','micro'));renderMoment(q,null);renderCrosswalk();refreshProduct();renderNextSteps();return;}
  const featuredAnswer=featured.find(x=>x.id===first.id);
  const paper=papers.find(x=>x.id===first.id);
  const answer=section('The available answer');
  answer.append(el('p','Your question: '+q,'micro'));
  if(paper){
   const excerpts=window.QPAnswerDelivery?.passages(paper,q)||[];
   const plain=publicExplanations[paper.id];
   if(paper.sourceReviewDate&&paper.readerOptions&&paper.sourceReviewLimits){
    // A dated, authored review takes precedence over an older general explanation.
    // Preserve the original edition and all source records; never imply a new live check.
    const current=el('div',undefined,'qp-plain-answer qp-reviewed-journey');
    current.append(el('h3',paper.title),el('p','Source review: '+paper.sourceReviewDate+' · Original research: '+paper.edition,'micro'),
      el('h4','What we found'),el('p',paper.abstract,'qp-story-summary'));
    const reviewedText=paper.text.split('DATED SOURCE REVIEW — '+paper.sourceReviewDate).at(-1);
    const context=reviewedText.match(/Why it matters and how it works\s*\n([\s\S]*?)\n\s*What you can do and alternatives/);
    if(context?.[1])current.append(el('h4','Why it matters and how it works'),el('p',context[1].trim()));
    current.append(el('h4','What you can do — and alternatives'),el('p',paper.readerOptions),
      el('h4','What is still unknown'),el('p',paper.sourceReviewLimits));
    const direct=el('ul',undefined,'qp-direct-source-links');
    for(const src of paper.sources||[]){
     if(!src?.title||!window.QPKOSResearch.safeUri(src.url))continue;
     const li=el('li');li.append(link(src.url,src.title,true));
     direct.append(li);
    }
    if(direct.children.length)current.append(el('h4','Sources for these findings'),el('p','Includes reviewed and retained historical references. See the evidence limits and full research for their status.','micro'),direct);
    const related=el('ul',undefined,'qp-direct-related');
    const directIds=new Set();
    for(const ref of paper.relatedResearch||[]){
     const target=papers.find(p=>p.id===ref.id);
     if(!target||target.id===paper.id||directIds.has(target.id))continue;
     directIds.add(target.id);
     const li=el('li');li.append(link(target.url,ref.title||target.title));related.append(li);
    }
    if(related.children.length)current.append(el('h4','Continue with related research'),related);
    answer.append(current);
   }else if(plain){
    const query=q.toLowerCase(),specific=paper.id==='paper:municipal-jail-2026-11-24'?
      (/\b(costs?|price|rates?|pay|payment|expensive|money|annual|budget|beds?)\b/.test(query)?plain.cost:
       /\b(approved?|signed|vote|status|when|decision|postponed)\b/.test(query)?plain.status:
       /\b(offenses?|booking|who|eligible|trespass|theft)\b/.test(query)?plain.booking:null):null;
    const plainAnswer=el('div',undefined,'qp-plain-answer');
    plainAnswer.append(el('h3',specific?.heading||plain.title));
    if(!specific)plainAnswer.append(el('p','Overview of the matching research. It may not answer every part of your question.','micro'));
    for(const paragraph of specific?.paragraphs||plain.summary)plainAnswer.append(el('p',paragraph));
    if(specific?.rows){
     const list=el('ul');
     const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2});
     for(const row of specific.rows)list.append(el('li',money(row.rate)+' per bed per day: '+money(row.annual)+' per year'));
     plainAnswer.append(list,el('p',specific.assumption,'micro'),el('h4','What we still need to know'),el('p',specific.unknown));
    }
    plainAnswer.append(el('p','Research through '+plain.edition+'; not a new source check.','micro'));answer.append(plainAnswer);
   }else{
    answer.append(el('h3',paper.title),el('p','We found related research. A plain-language answer to this question has not been prepared yet. Open the matching passages below to see the available information.'));
   }
   const technical=el('details',undefined,'qp-technical-answer');
   technical.append(el('summary','Read the matching research passages and detailed summary'));
   if(excerpts.length){for(const x of excerpts){if(x.heading)technical.append(el('h4',x.heading));technical.append(el('p',x.text,'qp-question-passage'));}}
   else technical.append(el('p','No question-specific passage was located.'));
   technical.append(el('h4','Original research summary'),el('p',paper.originalAbstract||paper.abstract,'qp-story-summary'),el('p','Original dated research; see the newer reviewed findings separately where available.','micro'));
   answer.append(technical);
   const body=el('div',paper.text,'qp-authored-body'),full=el('details',undefined,'qp-full-research');full.open=false;full.append(el('summary','Read the complete research'),body,el('p','Research date and status: '+paper.edition+' · '+paper.status,'micro'));answer.append(full);
   const p=el('p');p.append(link(paper.url,'Read the full research paper'));p.append(document.createTextNode(' · '));p.append(link(paper.download,'Download the complete paper'));answer.append(p);
  }else if(featuredAnswer?.publicAnswer){
   answer.append(el('h3','What we know'),el('p',featuredAnswer.publicAnswer.answer,'qp-story-summary'));
   answer.append(el('h3','Why it matters'),el('p',featuredAnswer.publicAnswer.impact));
   const evidence=el('div');
   evidence.append(el('h3','What the records establish'));
   const ul=el('ul');for(const f of featuredAnswer.publicAnswer.facts)ul.append(el('li',f));evidence.append(ul);
   evidence.append(el('h3','What is not yet known'),el('p',featuredAnswer.publicAnswer.unknown));
   const sources=el('ul');for(const src of featuredAnswer.sources){
    if(!window.QPKOSResearch.safeUri(src.url))continue;
    const li=el('li');li.append(link(src.url,src.title+' — '+src.publisher,true));sources.append(li);
   }
   evidence.append(el('h3','Original sources'),sources);
   answer.append(evidence);
   answer.append(el('p','Published research edition: '+featuredAnswer.asOf+' · '+featuredAnswer.stateLabel,'micro'));
  }else if(productContext.record){
   const r=productContext.record;
   answer.append(el('h3','What the earlier record tells us'),el('p',r.summary,'qp-story-summary'));
   const detail=el('details');detail.append(el('summary','Record context and original source leads'));
   for(const [label,value] of r.details)if(value)detail.append(el('p',label+': '+value));
   if(r.sources.length){const ul=el('ul');for(const s of r.sources){const li=el('li');li.append(link(s.url,s.title,true));ul.append(li);}detail.append(ul);}
   detail.append(el('p','Verification gap: '+r.gap));answer.append(detail);
   answer.append(el('p','Earlier published record or guide, not a new fact-check.','micro'));
  }else{
   answer.append(el('p','Q Pueblo found existing public research relevant to your question. It does not yet establish a verified answer to the exact question.'));
   answer.append(el('p','This result is an indexed reading, not an authored answer. Open the original publication to read its available substantive findings.'));
   answer.append(el('p','Earlier record, not a new live fact-check.','micro'));
  }
  const full=answer.querySelector('.qp-full-research');
  if(paper?.id==='paper:municipal-jail-2026-11-24'){const supplement=el('p','November 28 supplement: dated crime indicators, historical jail populations and illustrative costs are available; actual municipal agreement outcomes remain unverified.');supplement.append(document.createTextNode(' '),link('/v2/research/municipal-jail-2026-11-24.html#qp-jail-baseline','Read the evidence and worked costs'));answer.insertBefore(supplement,full||null);}
  if(/\b(?:city|county)\b.*\b(?:budget|fiscal)\b|\bsheriff staffing\b/i.test(q+' '+topic)){const financial=el('p','November 28 budget evidence: the county presentation shows the full department and fund tables. City and County are separate budgets.');financial.append(document.createTextNode(' '),link('/v2/research/county-budget-recovery-2026.html#qp-finance-story','Read the county figures and explanations'),document.createTextNode(' · '),link('/year-end-06-city-budget.html#qp-city-budget-story','Read the city figures and reported amendments'));answer.insertBefore(financial,full||null);}
  if(relatedPapers.length){const more=section('Related research');const moreDetails=el('details');moreDetails.append(el('summary','Explore related research'));more.append(moreDetails);for(const p of relatedPapers){const article=el('article',undefined,'qp-knowledge-reading');article.append(el('h3',p.title));const overview=publicExplanations[p.id];if(overview){for(const paragraph of overview.summary)article.append(el('p',paragraph,'qp-story-summary'));}const d=el('details');d.append(el('summary','Read the complete related research'),el('p',p.abstract,'qp-story-summary'),el('div',p.text,'qp-authored-body'));article.append(d);article.append(link(p.url,'Supporting research'));moreDetails.append(article);}}
  if(!paper){const record=el('p');record.append(link(first.url,'Read the matching information'));answer.append(record);}
  if(exactRequested&&original&&original.id!==first.id)answer.append(link(original.url,'Earlier index record and source leads'));
  if(productContext.related.length){
   const related=section('Other related information'),ul=el('ul');
   for(const doc of productContext.related.slice(0,7)){const li=el('li');li.append(link(doc.url,doc.title));ul.append(li);}
   related.append(ul);
  }
  const sourceLeads=window.QPKOSResearch.rankSources(q,resources,{today:nowDay(),max:7});
  if(sourceLeads.length){
   const sec=section('Further source links'),d=el('details'),summary=el('summary','Show additional public source links'),ul=el('ul');d.append(summary);
   for(const row of sourceLeads){const li=el('li');li.append(link(row.url,row.title+' — '+row.publisher,true));ul.append(li);}
   d.append(ul);sec.append(d);
  }
  // Keep the useful answer and report entrance together; deeper discovery is optional.
  if(output){const report=link('#qified','Read or download the Qified report for this answer');report.addEventListener('click',()=>{const products=$('qp-optional-products');if(products)products.open=true;});answer.append(el('h3','Your Qified report'),el('p','Read the saved findings, supporting research and available options in one report. No new verification or private Q10 execution.'),report);}
  renderExtensions(first,seen);renderMoment(q,first);renderCrosswalk();
  const supplemental=[...local.children].filter(n=>['Related research','Other related information','Further source links','Sources, people and related research','Connected research across subjects'].includes(n.querySelector('h2')?.textContent));
  if(supplemental.length){const more=el('details',undefined,'qp-more-search-matches');more.append(el('summary','Explore more search matches and connections (optional)'));for(const n of supplemental)more.append(n);local.append(more);}
  refreshProduct();renderNextSteps();
 }
 function renderExtensions(first,seen=new Set()){
  const route=String(first?.url||'').split('#')[0],x=answerExtensions[route];if(!x)return;
  if(productContext)productContext.extension=x;
  const sec=section('Sources, people and related research');
  if(x.product&&/^\/v2\/research\/answer-products\/[a-z0-9-]+\.txt$/.test(x.product)){const p=el('p');p.append(link(x.product,'Download the available answer brief'));sec.append(p);}
  for(const [heading,items] of [['Original sources',x.refs],['People and organizations (dated links)',x.entities],['Connected issues',x.crosswalk],['Related stories',x.related],['Helpful resources',x.resources]]){
   if(!Array.isArray(items)||!items.length)continue;
   const d=el('details');d.append(el('summary',heading));const ul=el('ul');
   for(const item of items){if(!item?.url||(!item.url.startsWith('/')&&!window.QPKOSResearch.safeUri(item.url))||item.url.startsWith('//'))continue;if(heading==='Related stories'){if(seen.has(item.url))continue;seen.add(item.url);}const li=el('li');li.append(link(item.url,item.title||item.name||'Related reading',item.url.startsWith('https:')));if(item.role||item.state||item.publisher)li.append(el('p',item.role||item.state||item.publisher));ul.append(li);}
   if(ul.children.length){d.append(ul);sec.append(d);}
  }
  if(sec.children.length===1)sec.remove();
 }
 function renderMoment(q,first){
  if(!utm)return;
  const rows=window.QPAnswerDelivery?.updates(utm,q,q===(params.get('q')||'').trim()?(params.get('topic')||''):'',[first,...(productContext?.relatedPapers||[])].filter(Boolean))||[];
  if(productContext)productContext.moment={...utm,updates:rows};
  if(!rows.length){const sec=section('Dated updates');sec.append(el('p','No newer finding on this topic is recorded in the '+utm.edition+' update. This does not establish that nothing has changed.'));return;}
  const sec=section('Dated updates');
  sec.append(el('p','Dated findings as of '+utm.edition+'; not live verification.'));
  const archive=el('details');archive.append(el('summary','Last known — archived updates'));
  const day=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Denver',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  const date=Object.fromEntries(day.map(p=>[p.type,p.value]));
  const today=date.year+'-'+date.month+'-'+date.day;
  for(const row of rows){
   const expired=typeof row.reviewDue==='string'&&today>row.reviewDue;
   const detail=el('details');detail.open=!expired;detail.append(el('summary',row.title+' — '+(expired?'Last known: ':'')+row.state.toLowerCase().replaceAll('_',' ')));
   detail.append(el('p',row.change),el('p','Still unknown: '+row.unknown),el('p','Possible next step: '+row.leap));
   detail.append(el('p',expired?'Last known as of '+(row.sourceCheck||utm.edition)+'; review date passed '+row.reviewDue:today===row.reviewDue?'Review due today: '+row.reviewDue:'Recheck due: '+row.reviewDue,'micro'));
   const p=el('p');p.append(link('/v2/kos/kos.html#'+(/^delta-[a-z0-9-]+$/.test(row.anchor||'')?row.anchor:'delta-'+row.id),'Read dated evidence and source links'));detail.append(p);(expired?archive:sec).append(detail);
  }
  if(archive.children.length>1)sec.append(archive);
  const p=el('p');p.append(link('/v2/kos/kos.html#update-to-the-moment','See all dated updates'));sec.append(p);
 }
 async function load(){
  try{
   const endpoints=[
    '/v2/library-index.v1.json',
    '/v2/public-resources.v1.json',
    '/v2/kos/public-search-categories.v1.json',
    '/v2/now-2027.json'
   ];
   const data=await Promise.all(endpoints.map(url=>fetch(url,{credentials:'omit',cache:'no-store'})
    .then(r=>{if(!r.ok)throw Error('Source unavailable');return r.json();})));
   if(data[0].schema!=='qp.public-library-search.v1'||!Array.isArray(data[0].documents)||
      data[1].schema!=='qp.v2.public-resources-projection.v1'||
      data[2].schema!=='qp.kos.public-search-categories.v1'||!Array.isArray(data[3]?.items))throw Error('Source manifest mismatch');
   const authored=await fetch('/v2/research-papers.v1.json',{credentials:'omit'}).then(r=>r.ok?r.json():null).catch(()=>null);
   papers=authored?.schema==='qp.kos.authored-papers.v1'&&Array.isArray(authored.papers)?authored.papers.filter(p=>/^paper:[a-z0-9-]+$/.test(p.id)&&(/^\/v2\/research\/[a-z0-9-]+\.html$/.test(p.url)||(p.id==='paper:pueblo-economic-heritage-2026-11-30'&&p.url==='/v2/economic-heritage.html')||(p.id==='paper:public-records-access-2026-11-30'&&p.url==='/v2/records-access.html'))&&/^\/v2\/research\/[a-z0-9-]+\.txt$/.test(p.download)&&typeof p.abstract==='string'&&typeof p.text==='string'):[];
   const packetIndex=await fetch("/v2/research/aspen-acres-packets.v1.json",{credentials:"omit"}).then(r=>r.ok?r.json():null).catch(()=>null);
   if(packetIndex?.schema==="qp.aspen.public-packets.v1"&&Array.isArray(packetIndex.papers))papers.push(...packetIndex.papers.filter(p=>/^paper:aspen-[a-z0-9-]+$/.test(p.id)&&/^\/v2\/research\/aspen-acres\.html#packet-[a-z0-9-]+$/.test(p.url)&&/^\/v2\/research\/aspen-packets\/[a-z0-9-]+\.txt$/.test(p.download)&&typeof p.abstract==="string"&&typeof p.text==="string"));

   const recovered=await fetch('/v2/research/knowledge-editions.v1.json',{credentials:'omit'}).then(r=>r.ok?r.json():null).catch(()=>null);
   if(recovered?.schema==='qp.public-knowledge-editions.v1'&&Array.isArray(recovered.papers))papers.push(...recovered.papers.filter(p=>/^paper:(?:canonical|living)-[a-z0-9-]+$/.test(p.id)&&/^\/v2\/kos\/[a-z0-9-]+\.html#knowledge-(?:canonical|living)-[a-z0-9-]+$/.test(p.url)&&/^\/v2\/research\/knowledge-editions\/(?:canonical|living)-[a-z0-9-]+\.txt$/.test(p.download)&&typeof p.abstract==='string'&&typeof p.text==='string'));
   crosswalkEdition=data[0].asOf||null;
   research=window.QPLibrarySearch.prepare([...data[0].documents,...papers.map(p=>({...p,text:p.keywords+' '+p.abstract+' '+p.text}))]);
   resources=data[1].resources.filter(r=>window.QPKOSResearch.safeUri(r.url));
   categories=data[2].categories;featured=data[3].items;
   for(const c of categories){
    if(shownCategories.has(c.id))continue;
    shownCategories.add(c.id);
    const option=el('option',c.label);option.value=c.id;category.append(option);
   }
   // Optional, locally published, revisioned update ledger. Never blocks ordinary search.
   try{
    const index=await fetch('/v2/data/qp-update-to-moment-index.v1.json',{credentials:'omit',cache:'no-store'}).then(r=>r.ok?r.json():null);
    if(index?.schema==='qp.kos.update-to-moment-index.v1'&&/^\/v2\/data\/qp-update-to-moment-\d{4}-\d{2}-\d{2}\.json$/.test(index.latest)){
     const candidate=await fetch(index.latest,{credentials:'omit',cache:'no-store'}).then(r=>r.ok?r.json():null);
     if(candidate?.schema==='qp.kos.update-to-moment.v1'&&Array.isArray(candidate.updates)&&candidate.updates.every(r=>/^[a-z0-9-]+$/.test(r.id)&&['title','state','change','unknown','leap','reviewDue'].every(k=>typeof r[k]==='string')&&Array.isArray(r.routes))){
      utm=candidate;utmSearch=window.QPLibrarySearch.prepare(utm.updates.map(r=>({id:r.id,title:r.title,text:r.change+' '+r.unknown+' '+r.authority,collections:['current']})));
     }
    }
   }catch{/* Optional update layer unavailable; retain dated baseline. */}
   // Reuse public registers; missing enrichment must not break ordinary search.
   const optional=[['historical','/data/q-pueblo-issue-index-2026-11-09.json'],['graph','/data/qp-three-hop-2026-11-13.json'],['subjects','/v2/subjects.v1.json']];
   await Promise.allSettled(optional.map(async ([key,url])=>{const res=await fetch(url,{credentials:'omit'});if(res.ok)recordData[key]=await res.json();}));
   try{const r=await fetch('/v2/research/answer-extensions.v1.json',{credentials:'omit'});if(r.ok){const j=await r.json();if(j.schema==='qp.answer-extensions.v1')answerExtensions=j.routes||{};}}catch{/* optional related information */}
   try{const r=await fetch('/v2/semantic-topic-index.v1.json',{credentials:'omit'});if(r.ok){const j=await r.json();if(j.schema==='qp.semantic-topic-index.v1'&&Array.isArray(j.topics))semanticTopics=j.topics;}}catch{/* optional exact-topic registry */}
   try{const r=await fetch('/v2/data/public-explanations.v1.json',{credentials:'omit'});if(r.ok){const j=await r.json();if(j.schema==='qp.public-explanations.v1')publicExplanations=j.papers||{};}}catch{/* No invented public summary. */}
   ready=true;run();
  }catch{status.textContent='Published research is temporarily unavailable. Q Pueblo will not invent an answer.';}
 }
 form.addEventListener('submit',e=>{e.preventDefault();clearTimeout(timer);run();});
 category.addEventListener('change',run);
 compare.addEventListener('change',run);
 // Search on submission, rather than rebuilding the entire answer for every keystroke.
 input.addEventListener('input',()=>{clearTimeout(timer);productContext=null;local.replaceChildren();wide.replaceChildren();if(output){output.value='';const readable=$('qified-readable');if(readable)readable.textContent='';copy.disabled=true;save.disabled=true;}status.textContent='Select Find an answer to search your new question.';});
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
 function refreshProduct(){if(!output||!window.QPQifiedProduct||!productContext)return;const p=window.QPQifiedProduct.build({...productContext,question:input.value,kind:$('qified-kind').value});output.value=p.text;copy.disabled=save.disabled=!p.text;const readable=$('qified-readable');if(readable)readable.textContent=p.text;productStatus.textContent=p.state==='DATED_BASELINE_ONLY'?'Latest available research baseline; no topic-specific update recorded.':p.state==='EVIDENCE_GAP'?'Evidence gap; no factual report invented.':p.text?'Ready to read, copy or download.':'Enter a question first.';}
 if(output&&window.QPQifiedProduct){
  $('qified-build').addEventListener('click',()=>{if(!ready){productStatus.textContent='Published research is loading.';return;}clearTimeout(timer);run();});
  $('qified-kind').addEventListener('change',refreshProduct);
  copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(output.value);productStatus.textContent='Product copied.';}catch{output.hidden=false;output.focus();output.select();productStatus.textContent='Use your browser’s Copy command.';}});
  save.addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([output.value],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='qified-pueblo-product.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 }
 load();
})();
