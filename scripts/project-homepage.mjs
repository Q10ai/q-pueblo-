// Release projection only; preserves the source catalog and historical research.
const HOME='https://qpueblo.pages.dev/';
const decode=s=>String(s||'').replace(/&(amp|quot|apos|lt|gt|#39|#\d+|#x[0-9a-f]+);/gi,(m,k)=>{
 const v={amp:'&',quot:'"',apos:"'",lt:'<',gt:'>','#39':"'"}[k.toLowerCase()];if(v!==undefined)return v;
 const n=k[1]?.toLowerCase()==='x'?parseInt(k.slice(2),16):parseInt(k.slice(1),10);
 return n>0&&n<=0x10ffff?String.fromCodePoint(n):m;
});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Stable, independent artwork identities. Replace these assets, never the shared sheets.
export const financeTileArt={
 'budget-county':'qp-dimensional-budget-county',
 'budget-city':'qp-dimensional-budget-city',
 'budget-public-voices':'qp-dimensional-budget-public-voices',
 'county-recovery':'qp-dimensional-county-recovery'
};
function replaceFinanceArtwork(html){
 const scenes={'budget-county':'report-0','budget-city':'report-7','budget-public-voices':'report-9','county-recovery':'report-1'};
 for(const [id,asset] of Object.entries(financeTileArt)){
  const pattern=new RegExp('<span class="([^"]*qp-research-picture[^\"]*)" data-qp-scene="'+scenes[id]+'" aria-hidden="true"></span>','g');
  let count=0;
  html=html.replace(pattern,(_,classes)=>{count++;return '<img class="'+classes.replace(' qp-original-scene','').replace(' qp-community-civic-scene','')+' qp-dedicated-art" src="/assets/story-tiles/'+asset+'.webp" width="1024" height="1024" alt="" loading="lazy" decoding="async" title="Conceptual Pueblo illustration; not a documentary photograph.">';});
  if(count!==1)throw Error('Expected exactly one dedicated finance artwork slot: '+id);
 }
 return html;
}

/* Reuse the site's approved illustrated assets and semantic vector diagrams. */
const diagrams={
 money:'<path d="M34 40H166" stroke="#b0f0e8" stroke-width="3"/><path d="M63 34l9 6-9 6m44-12 9 6-9 6m44-12 9 6-9 6" fill="none" stroke="#b0f0e8" stroke-width="2"/>'+[25,75,125,175].map((x,i)=>'<rect x="'+(x-14)+'" y="26" width="28" height="28" rx="5" fill="#233b5e" stroke="#f4ce82" stroke-width="2"/><text x="'+x+'" y="75" text-anchor="middle" font-size="9" fill="#e9f4ff">'+['Plan','Approve','Pay','Deliver'][i]+'</text>').join(''),
 decisions:'<path d="M100 33V50M38 50H162M38 50V63M100 50V63M162 50V63" fill="none" stroke="#b0f0e8" stroke-width="2"/><rect x="66" y="12" width="68" height="22" rx="5" fill="#294768" stroke="#f4ce82"/><text x="100" y="26" text-anchor="middle" font-size="10" fill="#fff0cc">Authority</text>'+[38,100,162].map((x,i)=>'<rect x="'+(x-25)+'" y="63" width="50" height="19" rx="4" fill="#233b5e" stroke="#f4ce82"/><text x="'+x+'" y="76" text-anchor="middle" font-size="9" fill="#fff0cc">'+['City','County','State'][i]+'</text>').join(''),
 connected:'<path d="M100 48L32 23M100 48L168 23M100 48L32 76M100 48L168 76M32 23L168 23M32 76L168 76" stroke="#b0f0e8" stroke-width="1.6" opacity=".85"/>'+[[32,23],[168,23],[32,76],[168,76],[100,48]].map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i===4?16:10)+'" fill="'+(i===4?'#b5813e':'#2e5976')+'" stroke="#f4ce82" stroke-width="2"/>').join(''),
 sources:'<rect x="25" y="16" width="50" height="64" rx="5" fill="#2b4766" stroke="#f4ce82"/><path d="M35 30h30m-30 12h30m-30 12h20" stroke="#b0f0e8" stroke-width="2"/><rect x="88" y="22" width="50" height="58" rx="5" fill="#2b4766" stroke="#f4ce82"/><path d="M98 36h30m-30 12h30m-30 12h20" stroke="#b0f0e8" stroke-width="2"/><circle cx="156" cy="46" r="18" fill="#183149" stroke="#f4ce82" stroke-width="3"/><path d="M169 60l15 17" stroke="#f4ce82" stroke-width="4" stroke-linecap="round"/>'
};
function visualPolish(html){
 const previewArt={money:'budgets',decisions:'government',connected:'twin',sources:'research-tools'};
 html=html.replace(/(<a href="\/v2\/visuals\.html#visual-(money|decisions|connected|sources)">)(<strong>)/g,(_,a,key,b)=>a+'<span class="qp-visual-art-slot" aria-hidden="true"><svg aria-hidden="true" focusable="false" viewBox="0 0 200 96" xmlns="http://www.w3.org/2000/svg">'+diagrams[key]+'</svg><img class="qp-visual-picture" src="/assets/subject-icons/'+previewArt[key]+'.webp" width="192" height="192" alt="" loading="lazy" decoding="async"></span>'+b);
 const art=['learning','twin','government','community-action'];let i=0;
 html=html.replace(/<article class="support-card">/g,tag=>i<art.length?tag+'<img class="qp-support-art" src="/assets/subject-icons/'+art[i++]+'.webp" loading="lazy" decoding="async" width="192" height="192" alt="">':tag);
 html=html.replace(/<p>(<a href="(?:\.\.\/|\/)issues\.html">Historical issue records<\/a>[\s\S]*?<a href="\.\/legal\.html">Legal evidence standards<\/a>)<\/p>/,(_,links)=>'<div class="qp-evidence-links">'+links.replaceAll(' · ','')+'</div>');
 return html;
}

// Match the existing illustrated tile language without reordering content or changing links.
function polishResearchEntrances(html){
 const art=(name)=>'<img class="qp-research-picture" src="/assets/subject-icons/'+name+'.webp" alt="" loading="lazy" decoding="async" width="192" height="192">';
 const sections=[
  ['id="airport-veto-briefing-20261130"','transport','✈️','aqua'],
  ['aria-label="County financial recovery research"','budgets','📊','gold'],
  ['id="semantic-learning"','learning','🧩','violet'],
  ['id="economic-heritage"','heritage','🏭','gold'],
  ['id="contracts-public-assets"','legal-accountability','📑','aqua']
 ];
 for(const [key,name,icon,tone] of sections){
  const start=html.indexOf('<section class="section wrap" '+key);
  if(start<0)throw Error('Missing illustrated section '+key);
  const openEnd=html.indexOf('>',start),end=html.indexOf('</section>',openEnd);
  if(end<0)throw Error('Unclosed illustrated section '+key);
  const opening=html.slice(start,openEnd+1).replace('class="section wrap"','class="section wrap qp-research-feature qp-tone-'+tone+'"');
  const body=html.slice(openEnd+1,end);
  const decorated=body.replace(/(<h2(?:\s[^>]*)?>)/,'$1<span class="qp-research-symbol" aria-hidden="true">'+icon+'</span> ');
  html=html.slice(0,start)+opening+'<div class="qp-research-layout">'+art(name)+'<div class="qp-research-copy">'+decorated+'</div></div>'+html.slice(end);
 }
 const budgetArts=['budgets','government'];let n=0;
 html=html.replace(/(<a class="subject-tile story-entry qp-finance-feature"[^>]*>)(<span class="tile-body">)/g,(_,a,b)=>a+art(budgetArts[n++])+b);
 if(n!==2)throw Error('Expected two financial feature cards');
 // De-duplicate the already-present external destinations without altering destinations or order.
 html=html.replace(/(<div class="qp-prompt-destinations">)([\s\S]*?)(<\/div>)/g,(_,a,body,b)=>{
  const seen=new Set();return a+body.replace(/<a href="([^"]+)"[^>]*>[\s\S]*?<\/a>/g,(link,url)=>{if(seen.has(url))return '';seen.add(url);return link;})+b;
 });
 return html;
}

// Optional, native disclosures sit outside primary links. No JS, hover, or extra step required.
function addResearchSuggestions(html,watchItems=[]){
 const subjectsByGroup={'Airport research':['infrastructure','law'],'County budget':['money','governance'],'Compare information':['kos','media'],'Economic heritage':['economy','history'],'Public assets':['governance','money','law'],'Public money':['money'],'Regional news':['now'],'Information research':['media','kos']};
 const groups=[
 ['id="airport-veto-briefing-20261130"','Airport research',['What is the airport hangar veto dispute?','What is known about airport legal spending?','How do airport lease costs and FAA rules affect Pueblo?']],
 ['aria-label="County financial recovery research"','County budget',['What are the proposed county budget reductions?','What alternatives to staffing cuts have been modeled?','What is the difference between a budget proposal and adopted spending?']],
 ['id="semantic-learning"','Compare information',['What is the difference between proposed, approved and spent public money?','How can I verify a local claim or find original records?']],
 ['id="economic-heritage"','Economic heritage',['How do PEDCO and Advance Pueblo differ?','How does Pueblo track public economic development investments?','What is the history of Pueblo industry and employers?']],
 ['id="contracts-public-assets"','Public assets',['Who approves public contracts in Pueblo?','What is known about Desert Hawk finances?','Where can I find public contracts and payment records?']],
 ['id="budget-focus"','Public money',['What does the 2027 Pueblo County budget mean for residents?','What is known about the City of Pueblo budget?']],
 ['aria-label="Regional news and community perspectives"','Regional news',['What are the latest dated regional developments?','What questions and concerns are residents raising?']],
 ['id="news-media-information"','Information research',['How can I verify a local claim or find original records?','How can Pueblo improve access to public information?']]
 ];
 for(const [key,label,questions] of groups){
  const marker=html.indexOf(key);
  // The information hub is injected by projectInformationHub in production; raw-source unit fixtures need not contain it.
  if(marker<0&&key==='id="news-media-information"')continue;
  if(marker<0)throw Error('Missing suggestion group '+key);
  const end=html.indexOf('</section>',marker);if(end<0)throw Error('Missing suggestion section end');
  const links=questions.map(q=>'<a href="/v2/kos/ask.html?q='+encodeURIComponent(q)+'"><span aria-hidden="true">💬</span> '+esc(q)+'</a>').join('');
  const related=watchItems.filter(item=>item&&item.publicAnswer?.answer&&typeof item.title==='string'&&/^[a-z0-9-]+$/.test(item.slug||'')&&/^\d{4}-\d{2}-\d{2}$/.test(item.asOf||'')&&(label==='Regional news'||item.subjects?.some(s=>subjectsByGroup[label]?.includes(s)))).sort((a,b)=>b.asOf.localeCompare(a.asOf)||a.slug.localeCompare(b.slug)).slice(0,2).map(item=>'<a href="/v2/now.html#issue-'+esc(item.slug)+'">'+esc(item.title)+' <span class="micro">('+esc(item.asOf)+')</span></a>').join('');
  const panel='<details class="qp-tile-suggestions"><summary><span aria-hidden="true">✨</span> Explore more: '+esc(label)+'</summary><div class="qp-tile-suggestion-links">'+links+related+'<a href="/v2/records-access.html"><span aria-hidden="true">📂</span> Find original records and sources</a></div></details>';
  html=html.slice(0,end)+panel+html.slice(end);
 }
 return html;
}


// Resident-first layout; keep stable routes, research, and catalog identities.
export const top10TileArt={
  "public-trust-transition-2027": {
    "title": "Government & accountability",
    "question": "Can we trust local decisions?",
    "asset": "qp-top10-public-trust-transition-2027"
  },
  "regional-jobs-coordination-2027": {
    "title": "Data centers & jobs",
    "question": "What could development mean for Pueblo?",
    "asset": "qp-top10-regional-jobs-coordination-2027"
  },
  "county-budget-2027": {
    "title": "2027 County budget",
    "question": "What will actually be funded?",
    "asset": "qp-top10-county-budget-2027"
  },
  "city-budget-2027": {
    "title": "2027 City budget",
    "question": "What services will the City pay for?",
    "asset": "qp-top10-city-budget-2027"
  },
  "energy-rate-2027": {
    "title": "Black Hills electric rates",
    "question": "Could power bills go up?",
    "asset": "qp-top10-energy-rate-2027"
  },
  "medicaid-2027": {
    "title": "Medicaid changes",
    "question": "Could new rules affect my family?",
    "asset": "qp-top10-medicaid-2027"
  },
  "sheriff-staffing-2027": {
    "title": "County debt, layoffs & public safety",
    "question": "Can Pueblo protect jobs and essential services?",
    "asset": "qp-top10-sheriff-staffing-2027"
  },
  "csac-2027": {
    "title": "Nonprofit funding",
    "question": "Which community services receive support?",
    "asset": "qp-top10-csac-2027"
  },
  "pueblo-west-infrastructure-2027": {
    "title": "Pueblo West infrastructure",
    "question": "What about water, roads and sewer?",
    "asset": "qp-top10-pueblo-west-infrastructure-2027"
  },
  "ai-records-transition-2027": {
    "title": "AI & public information",
    "question": "How do records remain trustworthy?",
    "asset": "qp-top10-ai-records-transition-2027"
  }
};
// Illustrated supplemental destinations use distinct cells of the original logo-style art.
const extraTile=(href,title,question,cell)=>'<a class="subject-tile story-entry qp-extra-entrance" href="'+esc(href)+'"><span class="art qp-original-scene" data-qp-scene="'+cell+'" aria-hidden="true"></span><span class="tile-body"><strong class="tile-title">'+esc(title)+'</strong><span class="tile-question">'+esc(question)+'</span></span></a>';
export function organizeHomepage(html,watchItems){
 // The approved featured array is the editorial publication order, not a popularity ranking.
 if(!Array.isArray(watchItems)||watchItems.length!==10||new Set(watchItems.map(x=>x.id)).size!==10)throw Error('Expected ten unique featured developments');
 const regionalCards=watchItems.map((item,i)=>{
  if(!/^[a-z0-9-]+$/.test(item.slug)||!/^\d{4}-\d{2}-\d{2}$/.test(item.asOf)||!item.title||!item.lead)throw Error('Invalid featured record');
  const route='/v2/now.html#issue-'+item.slug;
  const research=item.researchRoute;
  if(research&&!/^\/v2\/research\/[a-z0-9-]+\.html$/.test(research))throw Error('Invalid featured research route');
  const tile=top10TileArt[item.slug];if(!tile)throw Error('Missing dedicated priority art: '+item.slug);
  const sources=Array.isArray(item.sources)?item.sources:[];
  const listedSource=sources.find(s=>{try{return new URL(s.url).protocol==='https:';}catch{return false;}});
  const evidence='<div class="qp-top10-evidence"><span>'+sources.length+' listed source'+(sources.length===1?'':'s')+'</span> · <a href="'+esc(route)+'">Evidence record</a>'+(listedSource?' · <a href="'+esc(listedSource.url)+'" aria-label="'+esc('Listed source for '+tile.title+': '+listedSource.publisher)+'">Source</a>':'')+'</div>';
  return '<li class="qp-top10-card" data-watch-id="'+esc(item.id)+'"'+(item.slug==='regional-jobs-coordination-2027'?' aria-label="Pueblo at the Crossroads"':'')+'><a class="qp-top10-tile" href="'+esc(research||route)+'" data-record-href="'+esc(route)+'" aria-label="'+esc('Priority '+(i+1)+': '+item.title)+'"><img class="qp-top10-art" src="/assets/story-tiles/'+esc(tile.asset)+'.webp" alt="" width="384" height="384" loading="lazy" decoding="async"><span class="qp-top10-copy"><span class="qp-top10-rank">'+String(i+1).padStart(2,'0')+' · Research updated '+esc(item.asOf)+'</span><strong>'+esc(tile.title)+'</strong><span class="qp-top10-question">'+esc(tile.question)+'</span></span></a>'+evidence+'</li>';
 }).join('');

 const take=(needle,optional=false)=>{
  const pos=html.indexOf(needle);
  if(pos<0){if(optional)return '';throw Error('Missing homepage section '+needle);}
  const start=html.lastIndexOf('<section ',pos);
  if(start<0)throw Error('Missing section start '+needle);
  const tokens=/<section\b[^>]*>|<\/section>/g;tokens.lastIndex=start;
  let depth=0,end=-1;
  for(let m;(m=tokens.exec(html));){if(m[0].startsWith('</'))depth--;else depth++;if(depth===0){end=tokens.lastIndex;break;}}
  if(end<0)throw Error('Unclosed homepage section '+needle);
  const block=html.slice(start,end);html=html.slice(0,start)+html.slice(end);return block;
 };
 const before=(needle,block)=>{const pos=html.indexOf(needle);if(pos<0)throw Error('Missing placement '+needle);html=html.slice(0,pos)+block+html.slice(pos);};
 const feature=label=>{
  const re=new RegExp('<div class="featured-entry" aria-label="'+label+'">[\\s\\S]*?<\\/a><\\/div>');
  const m=html.match(re);if(!m)throw Error('Missing feature '+label);
  html=html.replace(m[0],'');return m[0];
 };
 feature('Pueblo at the Crossroads'); // replaced by its canonical ranked record below
 const aspen=feature('Aspen Acres regional resilience').replace('Major historical event · living investigation','Disaster recovery &amp; preparedness').replace('Read the historical investigation, findings, financial analysis, regional consequences, preparedness and independent research products.','Explore recovery costs, regional impacts and practical preparedness.').replace('Read the findings and products','Read the findings');
 const finance=take('id="budget-focus"').replace('Follow Pueblo’s public money','💵 Pueblo’s public money &amp; budgets').replace('Two governments, two different budgets. Read the financial stories, complete department tables, sources, spending choices and consequences for residents.','How will City and County budgets affect roads, public safety, taxes and services? Proposed amounts are not final decisions.');
 const financeLinks='<div class="qp-home-linkband" aria-label="More public finance research"><a href="/v2/kos/money.html">Public money &amp; finance</a><a href="/v2/research/regional-fiscal-2026-11-30.html">Regional finances</a><a href="/v2/research/pueblo-west-finance-october-2026.html">Pueblo West</a><a href="/v2/research/pura-finance-2026-11-30.html">PURA &amp; public debt</a></div>';
 const death=take('id="death-care-accountability-20261204"',true);
 const county=take('aria-label="County financial recovery research"');
 const contracts=take('id="contracts-public-assets"').replace('<p class="eyebrow">Dedicated research section</p>','').replace('</section>','<p><a href="#airport-veto-briefing-20261130">Related public contract: Pueblo airport hangar leases</a></p></section>');
 const airport=take('id="airport-veto-briefing-20261130"').replace('<p class="eyebrow">November 30, 2026 · Developing research</p>','<p class="eyebrow">November 30 · Airport</p>').replace('November 30: both positions on the R11 veto, the $4.37 million projected gross rental difference, the reported $700,000 General Fund authorization, private capital, FAA rules and unresolved evidence. Neither projection nor authorization is an audited taxpayer loss.','Examine both positions on the hangar lease veto, projected rents, public costs, private investment and FAA rules. Projections and authorizations are not audited losses.').replace(' · <a href="/v2/kos/ask.html?q=What%20happened%20with%20the%20Pueblo%20airport%20hangar%20veto%20and%20legal%20costs%3F">Ask Q about airport finances</a>','').replace('November 30 · Airport','Transportation &amp; infrastructure · November 30').replace('</section>','<p><a href="/v2/kos/infrastructure.html#pueblo-airport-aviation">Transportation &amp; aviation</a> · <a href="#contracts-public-assets">Public contracts &amp; accountability</a></p></section>');
 const livingHeritage=take('id="living-heritage"');
 const heritage=take('id="economic-heritage"').replace('December 2026 dated research baseline; no institutional rankings.','');
 const pulse=take('aria-label="Regional news and community perspectives"');
 const information=take('id="news-media-information"',true);
 const learning=take('id="semantic-learning"');
 const search=take('id="ask-and-search"')
  .replace('<h2>Find a story</h2><p>Filter the illustrated subjects or browse the complete library.</p>','')
  .replace('Search Pueblo stories','Find a Pueblo subject')
  .replace('Try jobs, water, families, history, or a question','Jobs, water, families, history…')
  .replace('Search the 26 tiles above, or browse by level.','Browse all subjects.')
  .replace(/<p class="search-message"><a href="\/v2\/library.html">[\s\S]*?<\/p>/,'')
  .replace(/<p class="search-message"><strong>More answers:[\s\S]*?<\/p>/,'')
  .replace('aria-label="Ask Q Pueblo and search subjects"','aria-label="Filter Pueblo subjects"');
 const rrr=take('id="rrr"');
 const prompt=take('id="q10-prompt-builder"');
 const major='<section class="section wrap" id="regional-priorities" aria-labelledby="regional-priorities-title"><h2 id="regional-priorities-title">🏙️ What’s happening now</h2><p>Follow significant decisions and developments shaping the Pueblo region, and see how they connect to everyday life.</p><p><a class="qp-priority-top10" href="/v2/now.html">Explore the Top 10 regional developments →</a></p><p class="micro">Selected for public impact, urgency and regional reach. Dates show when the research was updated, not live verification. These are continuing investigations, not a popularity ranking.</p><ol class="qp-top10-list" aria-label="Ten regional research priorities">'+regionalCards+'</ol><div class="qp-priority-subjects" aria-label="Related regional development research">'+extraTile('/v2/research/ecoasis-2026-11-30.html','Ecoasis','How could industry, land and water work together?','report-2')+extraTile('/v2/research/regional-resource-economy-2026-11-30.html','Shared regional resources','What could neighboring communities share?','report-6')+extraTile('/nov18-sheriff-workforce.html','Sheriff staffing','Follow the workforce and labor agreement.','report-4')+'</div></section>';
 const quick='<nav class="qp-home-linkband qp-home-quick wrap" aria-label="Everyday needs"><a href="/v2/kos/safety.html">🛡️ Safety</a><a href="/v2/kos/infrastructure.html">🚧 Roads &amp; transport</a><a href="/v2/kos/energy.html">💡 Utility bills</a><a href="/v2/kos/help.html">🤝 Find help</a><a href="/v2/library.html">🔎 Research</a></nav>';
 const ongoing='<section class="section wrap" id="regional-resilience" aria-labelledby="ongoing-title"><h2 id="ongoing-title">Long-running regional issues</h2><p>Follow the changing conditions and long-term consequences beyond any one news cycle.</p><div class="qp-home-linkband" aria-label="Continuing regional issues">'+[['water','Water supply &amp; rights'],['energy','Energy &amp; affordability'],['environment','Land, air &amp; ecosystems'],['housing','Housing &amp; neighborhoods'],['infrastructure','Infrastructure &amp; transportation'],['agriculture','Food &amp; agriculture'],['economy','Jobs &amp; industry'],['healthcare','Health &amp; service continuity']].map(([slug,label])=>'<a href="/v2/kos/'+slug+'.html">'+label+'</a>').join('')+'</div>'+aspen+'</section>';
 before('<section class="section wrap" id="explore">',quick+finance.replace('</section>',financeLinks+'</section>')+county+contracts+major+ongoing+airport);
 before('<section class="section wrap" id="full-library">',heritage+'<section class="section wrap" id="public-trust-entry"><h2>Research, sources and accountability</h2><p>26 current topic entrances; 174 historical research records in the November 8 catalog. The earlier 150-record selection is not a current topic count.</p><p><a href="/sources.html">Historical source library</a> · <a href="/legacy-home.html">Preserved historical homepage</a> · <a href="/v2/public-trust.html">Public disclosures and corrections</a></p></section>');
 // A permanent investigation belongs to its subject, not a chronological lead.
 // Keep the original source and family-help links available in the research library.
 if(death){
  const href='/v2/research/dignity-after-death-2026-12-04.html';
  if(!death.includes(href)||!death.includes(href+'#family-help'))throw Error('Death-care research destinations lost');
  html=html.replace('<a href="'+href+'">Dignity After Death</a>','<a href="'+href+'">Dignity After Death: funeral industry accountability</a> · <a href="'+href+'#family-help">Family assistance and cremation records</a>');
 }
 // Keep living heritage with the historical subjects and preserve its direct Atlas route.
 if(!livingHeritage.includes('/v2/research/pueblo-living-heritage-2026-12-03.html')||!livingHeritage.includes('/v2/maps.html#atlas-historical-maps'))throw Error('Living heritage routes missing');
 before('<section class="section wrap" id="full-library">','<section class="section wrap" id="living-heritage" aria-labelledby="living-heritage-title"><h2 id="living-heritage-title">Explore Pueblo’s living heritage</h2><div class="qp-priority-subjects">'+extraTile('/v2/research/pueblo-living-heritage-2026-12-03.html','The stories beneath our city','Explore eleven stories, family history and public archives.','entry-0')+extraTile('/v2/maps.html#atlas-historical-maps','Historical Atlas maps','See Pueblo and Southern Colorado through time.','report-5')+'</div></section>');
 before('<h3 class="all-subjects-title">Featured subject: AI',search);
 before('<section class="section wrap" id="contact-pueblo"',pulse+information+learning+rrr+prompt);
 html=html
  .replace('These are the main entrances to information about the Pueblo region. Each tile opens related subtopics, answers, and supporting sources. <a href="/v2/now.html">See the ten featured regional developments</a>, a starting point for wider research.','Discover the people, places and issues that shape life here.')
  .replace('These are connected experiences and utilities, not additional homepage entry-point tiles. Follow whichever route helps you understand a subject or act on verified information.','Discover local history, interactive learning, services and ways to take part.')
  .replace('Choose a name or issue to open its record, see available sources, and follow related subjects. Some older research topics appear in more than one list; we show them separately rather than counting them twice.','Find people, organizations, public decisions and related history.')
  .replace('These catalogs have different source dates and overlapping records. Their counts should not be added as a total number of unique investigations. Additional earlier inventories remain subject to identity reconciliation.','Explore related records and sources.')
  .replace('The Top 10 highlights timely regional developments. Explore other subjects for more findings.','')
  .replace('All 26 topic categories','Choose a topic')
  .replace('You can also <a href="#explore">browse the 26 illustrated tiles</a> or <a href="/v2/read/subject-kos.html">learn how Q Pueblo handles research</a>. This guided menu does not run a live AI search.','<a href="/v2/kos/index.html">Browse all subjects</a> or <a href="/v2/library.html">search the library</a>.')
  .replace('Select any topic below to see its questions, answers and sources. You do not need to understand our filing system.','Every subject is a starting point into changing regional research. Browse all topics or choose a different starting point.')
  .replace('<h3>Not sure where to start?</h3>','<h3>Explore changing subjects</h3>')
  .replace('id="guide-level-1" open','id="guide-level-1"')
  .replace('RRR — Rapid Response, Research &amp; Rendering. Uses existing dated public research. New live source verification is not enabled. Do not enter private information.','Answers use dated public research, not a live search. Do not enter private information.')
  .replace('Help improve Q Pueblo or ask for more information. Choose a tile to see how to help and what to include. You decide whether to send an email.','Share a public source, suggest a correction or ask for information. Review your email before sending.');
 return html;
}


function arrangeResidentSubjects(html){
 const takeCard=slug=>{
  const cards=[...html.matchAll(/<a\b[^>]*\bdata-entry-card\b[^>]*>[\s\S]*?<\/a>/g)];
  const matches=cards.filter(m=>m[0].includes('href="/v2/kos/'+slug+'.html"'));
  if(matches.length!==1)throw Error('Expected unique subject '+slug);
  const card=matches[0][0];html=html.replace(card,'');return card;
 };
 const resident=['safety','infrastructure','energy','help','economy','healthcare'];
 const residentCards=resident.map(takeCard).join('');
 const fiscalCards=['money','governance'].map(takeCard).join('');
 const currentCard=takeCard('now');
 const aiRights=takeCard('ai-rights');
 const aiPattern=/<h3 class="all-subjects-title">Featured subject: AI &amp; Pueblo’s future<\/h3><div class="featured-entry" aria-label="AI and Pueblo’s future">[\s\S]*?<\/a><\/div>/;
 const ai=html.match(aiPattern)?.[0];if(!ai)throw Error('Missing AI featured subject');
 html=html.replace(ai,'');
 const everyday='<section class="section wrap qp-resident-needs" id="resident-needs" aria-labelledby="resident-needs-title"><h2 id="resident-needs-title">🏡 Everyday life in Pueblo</h2><p>What do you need or want to do?</p><div class="qp-priority-subjects"><a class="qp-resource-entrance subject-tile story-entry" href="/v2/everyday-resources.html" aria-label="Explore free and affordable community resources"><img class="art" src="/assets/story-tiles/qp-free-resources.webp" alt="" width="192" height="192" loading="lazy" decoding="async"><span class="tile-body"><strong class="tile-title">Free &amp; affordable resources</strong><span class="tile-question">Find fun, learning and everyday opportunities.</span></span></a>'+residentCards+'</div><div class="qp-home-linkband" aria-label="Direct links to community resources and everyday opportunities"><a href="/v2/everyday-resources.html#fun">Fun &amp; culture</a><a href="/v2/everyday-resources.html#library">Libraries &amp; learning</a><a href="/v2/community-resources.html">Find local help</a><a href="/v2/community-resources.html#food">Food</a><a href="/v2/community-resources.html#housing">Housing</a><a href="/v2/community-resources.html#jobs">Jobs</a><a href="/v2/community-resources.html#service-continuity">Changing services</a></div><p><a href="/v2/library.html">Find a specific topic or research report →</a></p></section>';
 html=html.replace(/<nav class="qp-home-linkband qp-home-quick wrap" aria-label="Everyday needs">[\s\S]*?<\/nav>/,everyday);
 html=html.replace('<div class="qp-home-linkband" aria-label="More public finance research">','<div class="qp-priority-subjects">'+fiscalCards+'</div><div class="qp-home-linkband" aria-label="More public finance research">').replace('<a href="/v2/kos/money.html">Public money &amp; finance</a>','');
 html=html.replace('<p><a class="qp-priority-top10"','<div class="qp-priority-subjects">'+currentCard+'</div><p><a class="qp-priority-top10"');
 const future='<section class="section wrap qp-future-section" id="ai-future" aria-labelledby="ai-future-title"><h2 id="ai-future-title">🌐 Preparing Pueblo for an AI world</h2><p>AI is already changing how people work, learn and receive services. Pueblo can prepare by improving information accuracy, digital skills, accountable governance and the ability to question or correct decisions. Evaluate benefits alongside costs, privacy, security, reliability and long-term dependence.</p><div class="qp-priority-subjects">'+"<a class=\"subject-tile story-entry qp-ai-safety-entrance\" href=\"/v2/research/universal-ai-safety-2026-12-03.html\"><img class=\"art\" src=\"/assets/story-tiles/qp-ai-safety.webp\" alt=\"\" width=\"384\" height=\"384\" loading=\"lazy\" decoding=\"async\"><span class=\"tile-body\"><strong class=\"tile-title\">AI Safety for Every Person</strong><span class=\"tile-question\">How do we stay safe in an AI world?</span></span></a>"+ai.match(/<a\b[^>]*>[\s\S]*?<\/a>/)[0]+aiRights+'</div><div class="qp-home-linkband"><a href="/v2/research/technology-independence-2026-11-30.html">Technology costs &amp; independence</a><a href="/v2/research/sap-pueblo-2026-11-30.html">Local enterprise systems</a><a href="/v2/records-access.html">Traceable information &amp; sources</a></div><p class="micro">AI can make mistakes. People must retain authority, review consequential decisions and have a way to challenge or reverse harmful outcomes.</p></section>';
 html=html.replace('<section class="section wrap" id="explore">',future+'<section class="section wrap" id="explore">');
 // Stable identity and evidence stay unchanged. Display remaining subjects in resident-use order.
 const order=['water','housing','social','education','law','environment','agriculture','state-federal','places','culture','history','recreation','media','solutions','kos'];
 const remaining=order.map(takeCard).join('');
 const grid='<div class="subject-grid" aria-label="Pueblo topics and 24 additional subject categories">';
 if(!html.includes(grid))throw Error('Missing subject grid');
 html=html.replace(grid,'<div class="subject-grid" aria-label="More Pueblo subjects">'+remaining);
 html=html.replace('Choose one of the 26 tiles below, open any subtopic, and read the answer. Or ask a question in your own words.','Start with what matters to your family.').replace('Start with a story that interests you. Ask a question whenever you need to.','Start with everyday needs, follow local decisions and explore the evidence.');
 html=html.replace('</p><p class="qp-how-to">','</p><p class="qp-home-mission">Preparing Pueblo for a changing world: reliable information, practical learning and responsible AI with people in control. <a href="#ai-future">Explore our future.</a></p><p class="qp-how-to">');
 return html;
}

export function projectHomepage(input,entries,watchItems=[]){
 const order=new Map(entries.map(e=>[e.slug,e.order]));
 if(order.size!==26)throw Error('Expected 26 stable catalog entries');
 let html=input.replace(/<body>/,'<body id="home">')
  .replace(/(<link rel="canonical" href=")[^"]+(")/,'$1'+HOME+'$2')
  .replace(/(<meta property="og:url" content=")[^"]+(")/,'$1'+HOME+'$2')
  .replaceAll(HOME+'v2/index.html#q10-prompt-builder',HOME+'#q10-prompt-builder')
  .replace(/<a class="brand" href="[^"]+"/,'<a class="brand" href="/" aria-label="Q Pueblo home"')
  .replace(/(<a class="qp-home-link" href=")[^"]+(")/,'$1/#home$2');
 html=html
  .replace(/(<meta name="description" content=")[^"]+(")/,'$1Explore Pueblo and Southern Colorado through source-linked civic research, regional issues, local history, connected learning and Qified knowledge tools.$2')
  .replace(/(<meta property="og:title" content=")[^"]+(")/,'$1Explore the Pueblo region | Q Pueblo$2')
  .replace(/(<meta property="og:description" content=")[^"]+(")/,'$1Source-linked Pueblo research, civic questions, regional developments, history and connected learning.$2')
  .replace('The Top 10 is only a featured example—not the limit of Q Pueblo research.','<a href="/v2/now.html">See the ten featured regional developments</a>, a starting point for wider research.')
  .replace('The editorial Top 10 is a starting point','The <a href="/v2/now.html">ten featured developments</a> are a starting point')
  .replace('<div class="featured-entry" aria-label="AI and Pueblo’s future">','<h3 class="all-subjects-title">Featured subject: AI &amp; Pueblo’s future</h3><div class="featured-entry" aria-label="AI and Pueblo’s future">')
  .replace('Search all 26 tiles below, or browse by level.','Search the 26 tiles above, or browse by level below.')
  .replace('action="/v2/library.html" method="get"','action="/v2/kos/ask.html" method="get"')
  .replace('Q Pueblo uses its published research to explain the evidence. You can ask about any local topic, not just the ten featured issues.','Ask Q currently retrieves and assembles dated published research in your browser, rather than generating a new live AI answer. Qified products and personalized research requests are available from the answer page.')
  .replace('<article class="qp-q10-service-card"','<article id="q10-contact" class="qp-q10-service-card"')
  .replace('Q10ASI tool · Free · Works with any AI website','From Q10ASI, the tools provider · Free browser tool')
  .replace('<h2 id="qp-prompt-title">Prompt Builder — ask better questions</h2>','<h2 id="qp-prompt-title">Prompt Builder — ask better questions</h2><p>Q10ASI provides these tools and offers optional custom services. Reading Q Pueblo civic research requires no purchase or service request. Q Pueblo is an AI-assisted research aid, not a government authority or a substitute for professional judgment. Formal operator, funding and conflicts disclosures remain incomplete; <a href="/v2/public-trust.html">read disclosures, corrections and research limitations</a>.</p>')
  .replace(/<a href="mailto:[^"]+">Email Q10 about custom builds<\/a>/,'<a href="#q10-contact">Contact Q10 about custom builds</a>')
  .replace('<div class="guide-choices" id="guide-areas"><p>Loading the available areas…</p></div>','<div class="guide-choices" id="guide-areas"><p>Loading the available areas…</p><noscript><p><a href="/v2/kos/index.html">Browse all subject guides</a> without the interactive menu.</p></noscript></div>')
  .replace('</section>\n<section class="section wrap qp-rumor-section"','<noscript><p>Browse the static directories: <a href="/v2/library.html">research library</a> · <a href="/issues.html">historical issues</a> · <a href="/connections.html">connected issues</a> · <a href="/governance-entities.html">organizations</a> · <a href="/v2/kos/index.html">all subject guides</a>.</p></noscript></section>\n<section class="section wrap qp-rumor-section"');
 // Source links are deduplicated in the provider projection.
 html=visualPolish(html);
 const rrrTile="<section id=\"rrr\" class=\"wrap qp-rrr\" aria-labelledby=\"rrr-title\"><div class=\"qp-rrr-intro\"><p class=\"eyebrow\">Ask Q · KOS · Prompt Builder</p><h2 id=\"rrr-title\">Ask anything about Pueblo</h2><p>Get the available research, findings, context, calculations and supporting sources in one answer. No need to browse the site first.</p></div><label for=\"rrr-suggestion\">Need help choosing a question?</label><select id=\"rrr-suggestion\" aria-describedby=\"rrr-guide-help\"><option value=\"\">Choose a suggested question…</option><optgroup label=\"Government and public money\"><option value=\"What does the 2027 Pueblo County budget mean for residents?\">What does the 2027 Pueblo County budget mean for residents?</option><option value=\"What is the difference between proposed, approved and spent public money?\">What is the difference between proposed, approved and spent public money?</option><option value=\"Who is responsible for a Pueblo City or County decision?\">Who is responsible for a Pueblo City or County decision?</option><option value=\"What is the status of the Pueblo airport hangar lease dispute?\">What is the status of the Pueblo airport hangar lease dispute?</option></optgroup><optgroup label=\"Safety, history and recovery\"><option value=\"What are the costs and alternatives to the municipal jail agreement?\">What are the costs and alternatives to the municipal jail agreement?</option><option value=\"What happened at Aspen Acres and what can we learn from recovery?\">What happened at Aspen Acres and what can we learn from recovery?</option><option value=\"What is being done about Pueblo Mountain Park recovery?\">What is being done about Pueblo Mountain Park recovery?</option></optgroup><optgroup label=\"Jobs, infrastructure and resources\"><option value=\"What is Project Falcon and what has actually been committed?\">What is Project Falcon and what has actually been committed?</option><option value=\"What are Pueblo's water and energy challenges?\">What are Pueblo's water and energy challenges?</option><option value=\"What is being done to improve regional food security?\">What is being done to improve regional food security?</option></optgroup><optgroup label=\"News and community\"><option value=\"What are the latest dated regional developments?\">What are the latest dated regional developments?</option><option value=\"What questions and concerns are residents raising?\">What questions and concerns are residents raising?</option><option value=\"How can I verify a local claim or find original records?\">How can I verify a local claim or find original records?</option><option value=\"What options and tradeoffs are in the available research?\">What options and tradeoffs are in the available research?</option></optgroup></select><p class=\"micro\" id=\"rrr-guide-help\">Choose a question to fill the box below, then edit it or get your answer.</p><form id=\"rrr-form\" class=\"qp-followup-form\" action=\"/v2/kos/ask.html\" method=\"get\" role=\"search\"><label for=\"rrr-query\">What would you like to know?<input type=\"search\" id=\"rrr-query\" name=\"q\" maxlength=\"180\" required autocomplete=\"off\" placeholder=\"Ask your question…\"></label><button type=\"submit\">Get my answer</button></form><div class=\"qp-rrr-examples\" aria-label=\"Example questions\"><a href=\"/v2/kos/ask.html?q=What%20happened%20at%20Aspen%20Acres%3F\">Aspen Acres</a><a href=\"/v2/kos/ask.html?q=What%20does%20the%20county%20budget%20mean%20for%20residents%3F\">County budget</a><a href=\"/v2/kos/ask.html?q=What%20are%20the%20costs%20of%20the%20municipal%20jail%20agreement%3F\">Jail agreement</a><a href=\"/v2/kos/ask.html?q=What%20is%20Project%20Falcon%3F\">Project Falcon</a></div><details><summary>Build a reusable prompt (optional)</summary><p>The same question can become an evidence-first prompt for another AI. You can use Ask Q directly without building or copying a prompt.</p><a href=\"#q10-prompt-builder\" id=\"rrr-prompt-link\">Open the Q10ASI Prompt Builder</a></details><p class=\"micro\">RRR — Rapid Response, Research &amp; Rendering. Uses existing dated public research. New live source verification is not enabled. Do not enter private information. <a href=\"/v2/research/rrr-answer-first-2026-11-28.html\">How this research system works</a></p></section>";
 if(!html.includes('<main id="main">'))throw Error('Missing homepage main');
 const promptAnchor='<section id="q10-prompt-builder"';
 if(!html.includes(promptAnchor))throw Error('Missing prompt anchor');
 // The welcome and stories lead; the question tool and Prompt Builder remain optional.
 // Keep the first-screen Ask action as a direct shortcut, not a duplicate form.
 const financeFeature='<section class="section wrap" id="budget-focus" aria-label="Public money and budget research"><h2>Follow Pueblo’s public money</h2><p>Two governments, two different budgets. Read the financial stories, complete department tables, sources, spending choices and consequences for residents.</p><div class="qp-community-grid"><a class="subject-tile story-entry qp-finance-feature" href="/v2/research/county-budget-recovery-2026.html#qp-finance-story"><span class="tile-body"><strong class="tile-title">County budget: $9.81M proposed reductions</strong><span class="tile-description">Every department, revenue sources, projected fund balances, staffing and worked scenarios. October proposal, not adopted amounts.</span><span class="tile-link">Read county budget research</span></span></a><a class="subject-tile story-entry qp-finance-feature" href="/year-end-06-city-budget.html#qp-city-budget-story"><span class="tile-body"><strong class="tile-title">City budget: $7.2M proposed reserve use</strong><span class="tile-description">Police, fire, public works, staffing and reported Council amendments. Proposal and final decision kept separate.</span><span class="tile-link">Read city budget research</span></span></a><a class="subject-tile story-entry qp-finance-feature" href="/v2/research/county-fiscal-workforce-2026-12-04.html#community-perspectives"><img class="qp-research-picture qp-community-budget-picture" src="/assets/qp-community-budget-perspectives.svg" width="192" height="192" alt="" loading="lazy" decoding="async"><span class="tile-body"><strong class="tile-title">Pueblo speaks: debt, layoffs &amp; accountability</strong><span class="tile-description">Resident questions, verified evidence, competing explanations and ways forward.</span><span class="tile-link">Explore community perspectives</span></span></a></div></section>';
 // Welcome first, stories next, optional question tools after the illustrated subject grid.
 const firstStory='<section class="section wrap" id="airport-veto-briefing-20261130">';
 if(!html.includes(firstStory))throw Error('Missing first story anchor');
 html=html.replace(firstStory,()=>financeFeature+firstStory);
 const compactRRR=rrrTile.replace('Ask Q · KOS · Prompt Builder','Find out more').replace('Ask anything about Pueblo','Have a question?').replace('Get the available research, findings, context, calculations and supporting sources in one answer. No need to browse the site first.','Explore our published research in your own words.');
 const questions=[...new Set(entries.map(e=>e.question).filter(q=>typeof q==='string'&&q.trim()))];
 const currentQuestions=[...new Set(watchItems.filter(i=>i?.publicAnswer?.answer&&typeof i.title==='string').map(i=>i.title))].slice(0,10);
 const group=(label,qs)=>qs.length?'<optgroup label="'+esc(label)+'">'+qs.map(q=>'<option value="'+esc(q.slice(0,180))+'">'+esc(q)+'</option>').join('')+'</optgroup>':'';
 const dynamicRRR=compactRRR.replace('</optgroup></select>','</optgroup>'+group('All topic starting points',questions)+group('Dated regional research',currentQuestions)+'</select>');
 html=html.replace(promptAnchor,()=>dynamicRRR+promptAnchor);
 html=html.replace(promptAnchor,()=>'<section class="section wrap" id="resource-cost-feature" aria-labelledby="resource-cost-title"><p class="eyebrow">Featured Q Tool</p><h2 id="resource-cost-title">What does the work really cost?</h2><p>Compare manual, conventional digital and AI-assisted ways of completing the same task. Explore human time, energy, water, carbon, tokens and other costs with your own numbers.</p><p><a href="/v2/tools/resource-cost.html">Try the free resource cost calculator</a> · <a href="/flyer-environment-calculator.html">Start with the flyer example</a></p></section>'+promptAnchor);
 html=html.replace(/<form id="ask-q-inline"[^>]*>[\s\S]*?<\/form>/,'');
 html=html.replace('Ask about anything in the Pueblo region','Find a story').replace('Can’t find your question in the tiles? Ask Q Pueblo directly or search the full subject list. You do not have to learn our research terminology.','Filter the illustrated subjects or browse the complete library.');
 html=html.replace('Use Ask Q for an answer, or explore the subjects below.','Start with a story that interests you. You can always ask a question or explore the original records.');
 html=html.replace('Q Pueblo uses its published research to explain the evidence. You can ask about any local topic, not just the ten featured issues.','Explore published research and related records.');
 const contractsSection="<section class=\"section wrap\" id=\"contracts-public-assets\" aria-labelledby=\"contracts-assets-title\"><p class=\"eyebrow\">Dedicated research section</p><h2 id=\"contracts-assets-title\"><a href=\"/v2/research/contracts-public-assets.html\">Contracts &amp; Public Assets</a></h2><p>What does Pueblo own, who can commit it, what is promised, what is paid, and what does the public actually receive?</p><p><a href=\"/v2/research/contracts-public-assets.html#categories\">Browse contracts, land, leases and procurement</a> · <a href=\"/v2/research/contracts-public-assets.html#cases\">Read local investigations</a> · <a href=\"/v2/research/contracts-public-assets.html#records\">Explore the accountability framework</a></p></section>";
 if(!html.includes('<section class="section wrap" id="full-library">'))throw Error('Missing contracts section anchor');
 html=html.replace('<section class="section wrap" id="full-library">',contractsSection+'<section class="section wrap" id="full-library">');
 html=html.replace(/href="#ask-and-search"/g,'href="#rrr"').replace('Choose one of the 26 tiles below, open any subtopic, and read the answer. Or ask a question in your own words.','Start with a story that interests you. Ask a question whenever you need to.');
 html=html.replace('<p id="qp-prompt-status"','<p><button type="button" id="qp-prompt-ask-q">Get the answer from Ask Q</button></p><p id="qp-prompt-status"');
 // Make the two news entrances real tiles without altering the stable 26-topic index.
 const newsArt={pulse:'qp-community-pulse',media:'qp-news-media'};
 const newsTile=(href,title,desc,kicker,scene)=>'<a class="subject-tile story-entry qp-community-tile" href="'+href+'"><span class="art qp-news-art qp-news-'+scene+'" aria-hidden="true"><span class="qp-news-fallback">'+(scene==='pulse'?'Community voices':'Local reporting')+'</span><img class="qp-news-picture" src="/assets/story-tiles/'+newsArt[scene]+'.webp" alt="" width="384" height="384" loading="lazy" decoding="async"></span><span class="tile-body"><span class="tile-order">'+kicker+'</span><strong class="tile-title">'+title+'</strong><span class="tile-description">'+desc+'</span><span class="tile-link">Read and explore</span></span></a>';
 html=html.replace(/<section class="section wrap" aria-label="Regional news and community perspectives">[\s\S]*?<\/section>/,()=>'<section class="section wrap" aria-label="Regional news and community perspectives"><div class="qp-community-grid">'+newsTile('/v2/regional-pulse-2026-11-27.html','Regional news &amp; Pulse of the People','November 27: local developments, community questions and sources. Not a live poll.','Community perspectives','pulse')+'</div></section>');
 html=html.replace(/<section class="section wrap" id="news-media-information"[^>]*>[\s\S]*?<\/section>/,()=>'<section class="section wrap" id="news-media-information" aria-labelledby="news-media-information-title"><h2 id="news-media-information-title" class="qp-community-heading">Information &amp; media</h2><div class="qp-community-grid">'+newsTile('/v2/research/news-media-information-infrastructure.html','News, Media &amp; Information Infrastructure','Explore independent research, news sources, Pulse of the People and interactive resilience models.','Reliable local information','media')+'</div><p><a href="/v2/research/regional-information-infrastructure.html">Information infrastructure research</a> · <a href="/v2/research/regional-information-sovereignty.html">RISA research and models</a></p></section>');
 const contacts=[["Ask for more information","Request a deeper answer, a missing report or additional public records.","Q-Pueblo information request","research-tools","Include the topic, your question, and any public record or page you want us to explain."],["Contribute information","Share a public document, local story, community observation or research lead.","Q-Pueblo public contribution","community-action","Include what happened, where and when, and a public source if available. Contributions are reviewed as research leads, not automatically accepted as facts."],["Suggest a correction","Tell us which finding needs correction and provide a public source if available.","Q-Pueblo correction","legal-accountability","Include the page link, the statement to correct, the proposed correction and supporting public evidence."],["Suggest a topic or solution","Recommend a local issue, opportunity, resource or practical solution to investigate.","Q-Pueblo topic or solution","future","Describe the issue or idea, who it affects, and what you would like us to investigate."],["Collaborate with Q Pueblo","Discuss research, education, local organizations, accessibility or other contributions.","Q-Pueblo collaboration","learning","Describe the collaboration, what you can contribute, and a public link if relevant. This is an invitation to discuss, not a commitment."],["Website feedback &amp; accessibility","Report a broken link, usability issue or accessibility barrier.","Q-Pueblo website feedback","twin","Include the page, device or browser, and what went wrong. Do not send private information."]];
 const contactQuestions=['Find answers or records','Share a story or source','Help improve accuracy','Share an idea for Pueblo','Work with us','Report a website issue'];
 const contactScene=['report-11','entry-10','entry-7','entry-4','report-8','report-19'];
 const contactTiles=contacts.map(([title,desc,subject,art,guide],i)=>'<details class="subject-tile story-entry qp-contact-tile"><summary class="tile-body"><span class="qp-contact-picture qp-original-scene" data-qp-scene="'+contactScene[i]+'" aria-hidden="true"></span><strong class="tile-title">'+title+'</strong><span class="tile-question">'+contactQuestions[i]+'</span></summary><div class="qp-contact-guide"><p>'+desc+'</p><p>'+guide+'</p><p>Send public information only. Review your message before sending.</p><p class="micro">To: <span class="qp-contact-address">Q10pueblo@gmail.com</span></p><label>Subject<input class="qp-contact-subject" type="text" maxlength="160" value="'+esc(subject)+'"></label><label>Your editable message<textarea class="qp-contact-message" rows="7" maxlength="3000">Hello Q Pueblo,&#10;&#10;[Topic or page link]&#10;&#10;[My question, information or suggestion]&#10;&#10;Thank you.</textarea></label><div class="qp-contact-actions"><button type="button" class="qp-contact-copy">Copy message</button><a class="qp-contact-mail" href="mailto:Q10pueblo@gmail.com?subject='+encodeURIComponent(subject)+'">Open email app</a></div><p class="qp-contact-status micro" role="status">Edit the draft, then copy it or open your email app. Nothing is sent here.</p></div></details>').join('');
 html=html.replace('</main>',()=>'<section class="section wrap" id="contact-pueblo" aria-labelledby="contact-pueblo-title"><h2 id="contact-pueblo-title">Connect, ask &amp; contribute</h2><p>Help us learn what is missing, incorrect or changing in Pueblo. Share a question, local resource, experience, public record or idea. Choose a tile to prepare an editable message; nothing is sent until you send it yourself.</p><div class="qp-community-grid qp-contact-grid">'+contactTiles+'</div><p class="micro">Email: Q10pueblo@gmail.com. Ordinary email is not anonymous or confidential. Please share public information only. Q reviews relevance, evidence, duplication, privacy and possible connections to existing research. A contribution may lead to a correction, a new finding, a later research task or no public change. Publication and a reply are not guaranteed. This is a human-reviewed email process, not an automated submission service.</p><p class="qp-contact-directory-links"><a href="/v2/contact-directory.html">Find public email contacts and prepare a message</a> · <a href="/v2/who-what.html">Browse local organizations</a> · <a href="/v2/records-access.html">Request public records</a></p></section></main>');
 html=html.replace('</head>','<script defer src="/v2/rrr-entry.js"></script></head>');
 html=arrangeResidentSubjects(organizeHomepage(addResearchSuggestions(polishResearchEntrances(html),watchItems),watchItems));
 // Original-art cells are deliberately separate compositions, not duplicate subject pictures.
 const features=['report-0','report-7','report-1','report-12','entry-8','report-14','report-17'];
 let featureIndex=0;
 html=html.replace(/<img class="qp-research-picture" src="(?!\/assets\/ptdio-pueblo-infrastructure\.svg")[^"]+"[^>]*>/g,()=>'<span class="qp-research-picture qp-original-scene" data-qp-scene="'+features[featureIndex++]+'" aria-hidden="true"></span>');
 if(featureIndex!==features.length)throw Error('Unexpected research art count');
 const visualScenes=['report-18','report-10','report-15','report-13'];
 let visualIndex=0;
 html=html.replace(/<img class="qp-visual-picture"[^>]*>/g,()=>'<span class="qp-visual-picture qp-original-scene" data-qp-scene="'+visualScenes[visualIndex++]+'" aria-hidden="true"></span>');
 const supportScenes=['entry-9','entry-11','entry-1','entry-6'];
 // Reserve the visual and support scenes independently; the contact scenes below are separate.
 let supportIndex=0;
 html=html.replace(/<img class="qp-support-art"[^>]*>/g,()=>'<span class="qp-support-art qp-original-scene" data-qp-scene="'+supportScenes[supportIndex++]+'" aria-hidden="true"></span>');
 if(visualIndex!==4||supportIndex!==4)throw Error('Unexpected utility artwork count');
 html=html.replace('<span class="art qp-feature-aspen" aria-hidden="true"></span>','<span class="art qp-feature-aspen qp-original-scene" data-qp-scene="report-3" aria-hidden="true"></span>');
 html=html.replace('<span class="art qp-feature-atlas" aria-hidden="true"></span>','<span class="art qp-feature-atlas qp-original-scene" data-qp-scene="entry-5" aria-hidden="true"></span>');
 // Preserve the existing 26 subject scenes; KOS uses its own single original illustration.
 html=html.replace(/(<a\b[^>]*data-scene="kos"[^>]*>\s*)<span class="art [^"]+" aria-hidden="true"><\/span>/,(_,a)=>a+'<span class="art qp-original-scene" data-qp-scene="report-16" aria-hidden="true"></span>');
 // Convert editorial entrances to the approved full-image tile component.
 html=html.replace(/<div class="qp-community-grid">(<a class="subject-tile story-entry qp-finance-feature"[\s\S]*?)<\/div>/,(_,cards)=>'<div class="qp-community-grid qp-priority-subjects qp-finance-tiles">'+cards.replace(/<a class="subject-tile story-entry qp-finance-feature"([^>]*)>([\s\S]*?)<\/a>/g,(_,attrs,body)=>{
  const title=body.match(/<strong class="tile-title">([\s\S]*?)<\/strong>/)?.[1];
  if(!title)throw Error('Finance title absent');
  const community=attrs.includes('community-perspectives');
  const image=body.match(/<span class="qp-research-picture qp-original-scene"[^>]*><\/span>/)?.[0]||body.match(/<img class="qp-research-picture[^"]*"[^>]*>/)?.[0];
  if(!image)throw Error('Finance image absent');
  const art=community?'<span class="art qp-research-picture qp-original-scene qp-community-civic-scene" data-qp-scene="report-9" aria-hidden="true"></span>':image.replace('class="qp-research-picture','class="art qp-research-picture');
  const short=community?'Pueblo speaks: public accountability':title.includes('County')?'County budget':'City budget';
  const question=community?'How do debt and staffing affect residents?':title.includes('County')?'What could proposed reductions mean?':'What does proposed reserve use mean?';
  return '<a class="subject-tile story-entry qp-finance-feature qp-extra-entrance"'+attrs+'>'+art+'<span class="tile-body"><strong class="tile-title">'+short+'</strong><span class="tile-question">'+question+'</span></span></a>';
 })+'</div>');
 // Use the same image tile for discovery; keep secondary links as compact text below each card.
 const supportQuestions=['What can I experience and create locally?','How can I learn through exploration?','How do regional systems connect?','Who does what in Pueblo?','Where can I find assistance?'];
 let supportCardIndex=0;
 html=html.replace(/<article class="support-card">([\s\S]*?)<\/article>/g,(_,body)=>{
  const n=supportCardIndex++;
  const title=body.match(/<h3>([\s\S]*?)<\/h3>/)?.[1]?.replace(/<[^>]+>/g,'');
  const links=[...body.matchAll(/<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
  if(!title||!links.length||n>=supportQuestions.length)throw Error('Discovery tile mapping failed');
  const art=body.match(/<span class="qp-support-art qp-original-scene"[^>]*><\/span>/)?.[0];
  const primary=links[0][1];
  const tileArt=art?art.replace('class="qp-support-art','class="art qp-support-art'):'<span class="art qp-support-art qp-original-scene" data-qp-scene="entry-2" aria-hidden="true"></span>';
  const secondary=links.slice(1).map(m=>'<a href="'+m[1]+'">'+m[2]+'</a>').join(' · ');
  return '<article class="support-card qp-discovery-card"><a class="subject-tile story-entry qp-discovery-tile" href="'+primary+'">'+tileArt+'<span class="tile-body"><strong class="tile-title">'+title+'</strong><span class="tile-question">'+supportQuestions[n]+'</span></span></a>'+(secondary?'<p class="qp-discovery-related">'+secondary+'</p>':'')+'</article>';
 });
 if(supportCardIndex!==5)throw Error('Discovery tile count changed');
 const services=html.match(/<article id="q10-contact" class="qp-q10-service-card"[^>]*>[\s\S]*?<\/article>/);
 if(!services||html.split(services[0]).length!==2)throw Error('Expected one Q10 service tile');
 html=html.replace(services[0],'');
 html=html.replace('</main>','<section class="section wrap" id="q10-services-footer" aria-label="Q10ASI tools and custom services">'+services[0]+'</section></main>');
 html=html.replace('<h3>3. Take it anywhere</h3>','</div><div class="qp-prompt-panel qp-prompt-use"><h3>3. Take it anywhere</h3>');
 const cells=[...html.matchAll(/data-qp-scene="([^"]+)"/g)].map(m=>m[1]);
 if(cells.length!==new Set(cells).size)throw Error('Repeated original artwork scene');
 const keywords={},items=[];
 html=html.replace(/<a\b[^>]*\bdata-entry-card\b[^>]*>[\s\S]*?<\/a>/g,card=>{
  const href=card.match(/\bhref="(\/v2\/kos\/([a-z0-9-]+)\.html)"/);
  const raw=card.match(/\sdata-search="([^"]*)"/);
  const title=card.match(/<strong class="tile-title">([^<]+)<\/strong>/);
  if(!href||!raw||!title||!order.has(href[2]))throw Error('Unmapped homepage entry');
  const slug=href[2];if(Object.hasOwn(keywords,slug))throw Error('Duplicate homepage entry '+slug);
  keywords[slug]=decode(raw[1]);
  items.push({'@type':'ListItem',position:items.length+1,name:decode(title[1]),url:HOME.slice(0,-1)+href[1]});
  return card.replace(raw[0],' data-topic="'+slug+'" aria-label="'+esc('Read the story: '+decode(title[1]))+'"').replace(/(<span class="tile-order">)Entry \d+(<\/span>)/,'$1Entry '+String(order.get(slug)).padStart(2,'0')+'$2');
 });
 if(items.length!==26)throw Error('Homepage projection must preserve every entry');
 const jump='<form id="subject-jump-form" class="qp-subject-jump" action="/v2/library.html" method="get"><label for="subject-jump">Choose a subject</label><div class="qp-subject-jump-row"><select id="subject-jump" name="q" required><option value="">Select a Pueblo topic…</option>'+[...items].sort((a,b)=>a.name.localeCompare(b.name,'en')).map(item=>'<option value="'+esc(item.name)+'" data-route="'+esc(item.url.slice(HOME.length-1))+'">'+esc(item.name)+'</option>').join('')+'</select><button type="submit">Open</button></div></form>';
 html=html.replace('<label for="subject-search">Find a Pueblo subject</label>',jump+'<label class="qp-optional-search-label" for="subject-search">Or search by a word</label>').replace('Jobs, water, families, history…','Jobs, water, history…');

 const json=JSON.stringify({'@context':'https://schema.org','@type':'ItemList','@id':HOME+'#explore','name':'Explore the Pueblo region','numberOfItems':items.length,'itemListElement':items}).replace(/</g,'\\u003c');
 html=html.replace('</head>','<script type="application/ld+json">'+json+'</script></head>');
 if(!html.includes('id="home"')||!html.includes('rel="canonical" href="'+HOME+'"')||!html.includes('property="og:url" content="'+HOME+'"'))throw Error('Homepage metadata projection failed');
 return {html:replaceFinanceArtwork(html),keywords:{schema:'qp.v2.tile-keywords.v1',entries:keywords}};
}
