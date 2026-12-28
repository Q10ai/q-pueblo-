// Layer the front door after the canonical resident and archival projections.
import assert from 'node:assert/strict';
// Existing approved subject art; images are decorative cues, not evidence photos.
const thumb = (name) => '<img class="ke-nav-art" src="/assets/subject-icons/'+name+'.webp" alt="" width="48" height="48" loading="lazy" decoding="async">';
// Needs-first T.A.C.O. entrances. Public research remains a deep destination, not a prerequisite for assistance.
const card=(href,art,title,description)=>'<li><a href="'+href+'">'+thumb(art)+'<span class="ke-card-copy"><strong>'+title+'</strong><span>'+description+'</span></span></a></li>';
const helpLink=(anchor,label)=>'/v2/community-resources.html#'+anchor;
const immediate = `<nav class="section wrap qp-help-bar" id="help-first" aria-label="Find immediate help or local services"><strong class="qp-help-label">Need help right now?</strong><div class="qp-emergency-calls"><a href="tel:911"><strong>911</strong><span>Immediate danger or medical emergency</span></a><a href="tel:988"><strong>988</strong><span>Mental health crisis</span></a><a href="tel:211"><strong>211</strong><span>Local referrals</span></a></div><div class="qp-help-quick"><a href="#qp-home-help">Find local help</a><a href="${helpLink('es-help')}">Español</a><span>Information, not a live emergency alert.</span></div></nav>`;
const familyGuides={
 'qp-home-help':['Find a practical service for your need.','Choose food, housing, healthcare or the other needs below. Each section explains who to contact and what to ask.','If a service cannot help, try its backup routes or <a href="/v2/community-resources.html#needs">all help categories</a>.'],
 'qp-door-now':['Understand dated local decisions, not a live news feed.','Start with the featured priorities or all dated updates. Check the decision status, meeting date and original source.','If a vote or outcome is not yet recorded, check the <a href="/v2/media-library.html">meeting archive</a> and return to the dated record.'],
 'qp-door-community':['Find local people, activities, creative work and community services.','Start with Community life; choose arts, recreation or household support according to your need.','If an activity is not listed, use its own organizer or <a href="/v2/community-resources.html#community">community resources</a> for alternatives.'],
 'qp-door-government':['Find who has authority, what decisions were made and how to check them.','Start with the government and oversight guide, then identify the right city, county, state or federal body.','If the answer is missing, consult the original meeting record or <a href="/v2/public-trust.html">source and corrections process</a>. Q Pueblo is not the government.'],
 'qp-door-money':['Understand jobs, public money and household costs.','Follow the money from approval through spending and measured outcomes; use jobs and training if you need practical employment help.','If a figure is not confirmed, follow the dated evidence rather than treating a projection as a payment. For household bills, see <a href="/v2/community-resources.html#bills">financial help</a>.'],
 'qp-door-health':['Find healthcare, family assistance, education and disability support.','Choose the research topic for background or the directly relevant help pathway to find providers.','If a provider is unavailable, use its alternate routes or <a href="/v2/community-resources.html#medical">healthcare help</a>. For urgent danger, call 911.'],
 'qp-door-heritage':['Explore Pueblo’s places, cultural history and original stories.','Start with a place or history topic, then use the Atlas to see its wider geographic context.','If a record is incomplete, check the <a href="/v2/kos/sources.html">source register</a> or the library; an illustration is not documentary evidence.'],
 'qp-door-housing':['Understand development, housing, infrastructure and transportation.','For a home or shelter now, use <a href="/v2/community-resources.html#housing">the housing help pathway</a>; for projects follow permits, funding and public decisions.','If a project result is not documented, check the relevant authority and dated research; use <a href="/v2/community-resources.html#transport">transportation help</a> for ride needs.'],
 'qp-door-safety':['Understand public safety, justice, staffing and emergency services.','For immediate danger call 911. For help, choose the safety resources; for policy questions open the dated safety and law research.','If a service cannot help, consult <a href="/v2/community-resources.html#safety">confidential support and alternate routes</a>. Q Pueblo does not dispatch assistance.'],
 'qp-door-land':['Understand water, electricity, agricultural resources and environmental issues.','Pick the specific resource and trace the responsible organization, dated measurement or decision.','For bill assistance see <a href="/v2/community-resources.html#bills">utilities and financial help</a>; for an outage or hazard use <a href="/v2/community-resources.html#community-status">official conditions</a>.'],
 'qp-door-ai':['Learn to use AI, understand its limitations and explore innovation.','Start with AI and learning, then use the prompt builder to prepare questions or tools. Verify claims against primary sources.','If an AI response is incomplete, use <a href="/v2/kos/sources.html">source verification</a> or ask the appropriate human professional; do not treat it as authority.'],
 'qp-door-research':['Find the research, sources, PDFs, maps and media behind the topics.','Start by choosing a topic or source type; read its date, methods, findings and limitations.','If no exact evidence exists, use the <a href="/v2/public-trust.html">correction process</a> or related records, and leave unresolved questions explicitly open.']
};
const entranceArt={
 "qp-home-help": "qp-dimensional-discovery-help",
 "qp-door-now": "qp-refresh-now",
 "qp-door-community": "qp-community-pulse",
 "qp-door-government": "qp-refresh-governance",
 "qp-door-money": "qp-refresh-public-finance",
 "qp-door-health": "qp-top10-medicaid-2027",
 "qp-door-heritage": "qp-dimensional-heritage-stories",
 "qp-door-housing": "qp-top10-pueblo-west-infrastructure-2027",
 "qp-door-safety": "qp-top10-sheriff-staffing-2027",
 "qp-door-land": "qp-refresh-shared-resources",
 "qp-door-ai": "qp-top10-ai-records-transition-2027",
 "qp-door-research": "qp-source-records"
};
const fullArt=name=>'<img class="ke-nav-art" src="/assets/story-tiles/'+name+'.webp" alt="" loading="lazy" decoding="async">';
const door=(id,art,title,description,links,extra='')=>{
 const guide=familyGuides[id];assert(guide,'Missing guidance for '+id);
 return '<li><details id="'+id+'" class="qp-family-door"><summary>'+fullArt(entranceArt[id])+'<span class="ke-card-copy"><strong>'+title+'</strong><span>'+description+'</span></span></summary><div class="qp-family-guide"><p>'+guide[0]+'</p><p><strong>Start here:</strong> '+guide[1]+'</p><p><strong>If you need another route:</strong> '+guide[2]+'</p></div><ul class="qp-family-links '+extra+'">'+links.map(([href,label])=>'<li><a href="'+href+'">'+label+'</a></li>').join('')+'</ul></details></li>';
};
const front = `<section class="wrap ke-front qp-taco-front" aria-labelledby="ke-front-title"><h2 id="ke-front-title">Explore Q Pueblo</h2><p>Choose from Pueblo’s research families, practical needs and local interests. Open an entrance to see its topics, then explore the answers and evidence at your own pace.</p><ul class="ke-grid qp-explore-grid">${[
 ['qp-home-help','housing','Find help','Food, housing, recovery and everyday needs',[[helpLink('food'),'Food assistance'],[helpLink('housing'),'Housing &amp; shelter'],[helpLink('bills'),'Bills &amp; utilities'],[helpLink('addiction'),'Treatment &amp; recovery'],[helpLink('safety'),'Safety &amp; crisis support'],[helpLink('medical'),'Healthcare'],[helpLink('children'),'Family &amp; children'],[helpLink('jobs'),'Work &amp; income']],'qp-help-grid'],
 ['qp-door-now','elections',"What's happening",'Current issues, decisions and meetings',[['#this-week','Featured local priorities'],['/v2/now.html','All dated updates &amp; priorities'],['/v2/leap.html#january-2027','January planning &amp; LEAP'],['/v2/kos/now.html','Council and current issue research'],['/v2/media-library.html','Meeting videos &amp; archives']]],
 ['qp-door-community','community-action','People &amp; community','Community life, families, arts and recreation',[['/v2/community-life.html','Community life'],['/v2/kos/culture.html','Arts &amp; culture'],['/v2/kos/recreation.html','Recreation'],['/v2/kos/social.html','People &amp; social needs']]],
 ['qp-door-government','government','Government &amp; accountability','Public institutions, laws and decisions',[['/governance.html','Government &amp; oversight'],['/governance-entities.html','People &amp; organizations'],['/v2/kos/law.html','Law &amp; rights'],['/v2/kos/state-federal.html','State &amp; federal'],['/v2/public-trust.html','Disclosures &amp; corrections']]],
 ['qp-door-money','budgets','Money, jobs &amp; economy','Local businesses, budgets and public money',[['/follow-money.html','Follow the money'],['/v2/kos/economy.html','Economy &amp; jobs'],['/v2/kos/money.html','Budgets &amp; spending'],[helpLink('jobs'),'Work &amp; training']]],
 ['qp-door-health','education-health','Health, family &amp; learning','Healthcare, education and support for all ages',[['/v2/kos/healthcare.html','Healthcare &amp; public health'],['/v2/kos/education.html','Schools &amp; learning'],[helpLink('children'),'Children &amp; families'],[helpLink('seniors'),'Seniors'],[helpLink('disability'),'Disability resources']]],
 ['qp-door-heritage','heritage','Places, history &amp; heritage','Neighborhoods, stories and regional geography',[['/v2/kos/places.html','Places &amp; neighborhoods'],['/v2/kos/history.html','Pueblo history'],['/v2/kos/culture.html','Culture'],['/v2/maps.html','Regional Atlas']]],
 ['qp-door-housing','housing','Housing, development &amp; infrastructure','Homes, roads, development and major projects',[['/v2/kos/housing.html','Housing &amp; development'],['/v2/kos/infrastructure.html','Infrastructure &amp; transportation'],['/v2/kos/economy.html','Economic development'],['/v2/maps.html','Regional project maps']]],
 ['qp-door-safety','safety','Safety &amp; justice','Public safety, law, courts and service questions',[['/v2/kos/safety.html','Public safety'],['/v2/kos/law.html','Law and justice'],['/v2/now.html#issue-sheriff-staffing-2027','Sheriff staffing research'],[helpLink('safety'),'Find safety and crisis resources']]],
 ['qp-door-land','water-energy','Water, energy &amp; environment','Water, energy, agriculture and natural resources',[['/v2/kos/water.html','Water'],['/v2/kos/energy.html','Energy &amp; utilities'],['/v2/kos/environment.html','Environment'],['/v2/kos/agriculture.html','Agriculture']]],
 ['qp-door-ai','future','AI, technology &amp; innovation','AI literacy, practical tools and future possibilities',[['/v2/kos/ai.html','AI &amp; learning'],['/v2/kos/ai-rights.html','AI rights &amp; responsibilities'],['/q-tools.html','Tools &amp; Pueblo’s future'],['#q10-prompt-builder','Open the Prompt Builder'],['/v2/kos/solutions.html','Solutions and possibilities']]],
 ['qp-door-research','research-tools','Research, evidence &amp; media','Research papers, source records, video and Atlas',[['/v2/knowledge-explorer.html#all-research','Full research &amp; archives'],['/v2/kos/sources.html','Sources &amp; evidence'],['/v2/pdfs/index.html','PDF reports'],['/v2/media-library.html','Video &amp; media'],['/v2/maps.html','Regional Atlas']]]
].map(args=>door(...args)).join('')}</ul><p class="qp-secondary-links"><a href="${helpLink('needs')}">All local resources</a> · <a href="${helpLink('es-help')}" lang="es">Ayuda en español</a> · <a href="/v2/knowledge-explorer.html#all-subjects">All illustrated subjects</a> · <a href="/v2/media-library.html">Video &amp; media</a></p><p class="micro">Independent, dated published research. No live AI or emergency feed.</p></section>`;
const urgent = '<details class="wrap qp-current-focus" id="this-week"><summary>Featured local priorities · dated research</summary><section class="ke-front qp-taco-front" aria-labelledby="this-week-title"><h2 id="this-week-title">What matters in Pueblo</h2><p>Selected for documented local impact and public decisions, not measured popularity. The source check for these items is December 27, 2026. Read each dated record for newer evidence; this is not a live feed.</p><ul class="qp-featured-decisions"><li><span class="qp-issue-status">Scheduled · December 28 · City Council, 5:30 p.m.</span><h3><img class="ke-nav-art" src="/assets/subject-icons/industrial-investment.webp" alt="" width="48" height="48" loading="lazy" decoding="async">Project Falcon and City Council</h3><p>Project Falcon returns after the veto; RISE is an application proposal and two camera permits are proposed. At this source check, no votes had occurred. Five council votes are needed to override under <a href="https://www.pueblo.us/DocumentCenter/View/21743/CityCharter#page=17">Charter section 3-21</a>.</p><a href="/v2/research/council-dec28-2026.html">Read the 36-item agenda and primary-source update</a></li><li><span class="qp-issue-status">County · adopted</span><h3><img class="ke-nav-art" src="/assets/subject-icons/budgets.webp" alt="" width="48" height="48" loading="lazy" decoding="async">County budget and services</h3><p>2027 budget and funding; measured service effects remain open.</p><a href="/v2/now.html#ye-county-budget">See the county budget research</a></li><li><span class="qp-issue-status">City · approved</span><h3><img class="ke-nav-art" src="/assets/subject-icons/government.webp" alt="" width="48" height="48" loading="lazy" decoding="async">City budget</h3><p>2027 budget motion passed 5–2.</p><a href="/v2/now.html#issue-city-budget-2027">See the city budget record</a></li><li><span class="qp-issue-status">Jan 1, 2027 · eligibility changes</span><h3><img class="ke-nav-art" src="/assets/subject-icons/healthcare.webp" alt="" width="48" height="48" loading="lazy" decoding="async">Medicaid</h3><p>Reporting changes and January–June coverage grace period; respond to official notices.</p><a href="/v2/now.html#issue-medicaid-2027">Read how coverage may be affected</a></li><li><span class="qp-issue-status">Scheduled · Jan 19, 5–7 p.m. MT</span><h3><img class="ke-nav-art" src="/assets/subject-icons/utility-rates.webp" alt="" width="48" height="48" loading="lazy" decoding="async">Electric rates</h3><p>A virtual public-comment hearing, not a rate vote.</p><a href="/v2/now.html#issue-energy-rate-2027">Read the hearing and utility research</a></li><li><span class="qp-issue-status">Adopted funding · effects unresolved</span><h3><img class="ke-nav-art" src="/assets/subject-icons/safety.webp" alt="" width="48" height="48" loading="lazy" decoding="async">Sheriff staffing and county debt</h3><p>Understanding adopted appropriations, staffing and service continuity.</p><a href="/v2/now.html#issue-sheriff-staffing-2027">Read the staffing research</a></li><li><span class="qp-issue-status">Adopted district budget</span><h3><img class="ke-nav-art" src="/assets/subject-icons/water-energy.webp" alt="" width="48" height="48" loading="lazy" decoding="async">Pueblo West: water, rates and roads</h3><p>Separate budget decisions from rate and road commitments.</p><a href="/v2/now.html#issue-pueblo-west-infrastructure-2027">Read Pueblo West research</a></li><li><span class="qp-issue-status">County rulemaking motion passed Dec 17</span><h3><img class="ke-nav-art" src="/assets/subject-icons/future.webp" alt="" width="48" height="48" loading="lazy" decoding="async">Data centers and regional development</h3><p>County standards motion passed; this did not establish a project permit or funding.</p><a href="/v2/research/data-centers-2026-11-30.html">Read data-center evidence</a></li><li><span class="qp-issue-status">Resources · verify availability</span><h3><img class="ke-nav-art" src="/assets/subject-icons/agriculture.webp" alt="" width="48" height="48" loading="lazy" decoding="async">Food access and household needs</h3><p>Find local food assistance and the research behind community needs.</p><a href="/v2/community-resources.html#food">Find food resources</a></li><li><span class="qp-issue-status">Ongoing research · not findings of misconduct</span><h3><img class="ke-nav-art" src="/assets/subject-icons/legal-accountability.webp" alt="" width="48" height="48" loading="lazy" decoding="async">Public trust, accountability and evidence</h3><p>Read public records, disclosure limits and how to suggest corrections.</p><a href="/v2/public-trust.html">Read the public trust records</a></li></ul><p><a href="/v2/now.html#year-end-evidence">All dated updates</a> · <a href="/v2/public-trust.html">About, funding disclosures and corrections</a> · <a href="/v2/es.html" lang="es">Español</a></p></section></details>';
const groups = [
 ['Local decisions and research','government',['development-explorer','falcon-20261218','regional-priorities','regional-connections-20261212','Regional news and community perspectives']],
 ['Everyday help and services','housing',['resident-needs','help']],
 ['Explore Pueblo by subject','passenger-rail',['explore','ai-future','pueblo-index']],
 ['Evidence and deeper investigations','research-tools',['qp-research-collection','full-library','research-source-directory','evidence','public-trust-entry','rumor-mill']],
 ['Ask a question and use the tools','twin',['rrr','q10-prompt-builder','q10-services-footer']]
];
function removeSection(html,key){
 const matches=[...html.matchAll(/<section\b[^>]*>/g)].filter(m=>m[0].includes('id="'+key+'"')||m[0].includes('aria-label="'+key+'"'));
 assert.equal(matches.length,1,'Expected one homepage section: '+key);
 const start=matches[0].index,tags=/<\/?section\b[^>]*>/g;
 let depth=0; tags.lastIndex=start;
 for(let m;m=tags.exec(html);){
  depth+=m[0].startsWith('</')?-1:1;
  if(!depth)return [html.slice(0,start)+html.slice(tags.lastIndex),html.slice(start,tags.lastIndex)];
 }
 throw Error('Unclosed section '+key);
}
export function projectTacoHome({read,write}){
 for(const route of ['index.html','v2/index.html']){
  let html=read(route);
  // Take a stable slot before moving the existing sections; keep every original section once.
  const slot='<!--qp-taco-front-->';
  const [withoutJump,jump]=removeSection(html,'Find a Pueblo subject');
  html=withoutJump;
  // The original welcome image and copy stay immediately after emergency help.
  const intro=/(<div class="wrap hero-intro qp-compact-welcome"><div>[\s\S]*?<\/h1>)([\s\S]*?)(<\/div>\s*<\/div>\s*<\/section>)/;
  assert.match(html,intro);
  assert.match(html,/<h1>Get to Know Pueblo<\/h1>/);
  html=html.replace(intro,(_,lead,copy,end)=>lead.replace('Get to Know Pueblo','Welcome to Q Pueblo').replace('<div class="wrap hero-intro qp-compact-welcome"><div>','<div class="wrap hero-intro qp-compact-welcome"><img class="qp-welcome-art" src="/assets/story-tiles/qp-cultural-discovery.webp" alt="" loading="lazy" decoding="async"><div>')+'<p class="ke-welcome-lead">Understand local decisions, find practical help, and explore the public records behind Pueblo’s stories.</p><details class="ke-welcome-background"><summary>About Q Pueblo</summary>'+copy.replace('Welcome to Q Pueblo. ','')+'</details>'+end);
  const where=/<section\b[^>]*\bid="falcon-20261218"[^>]*>/;
  assert.match(html,where);html=html.replace(where,m=>slot+m);
  // The owner wants help, welcome, tools, topic entrances, then one search flyout.
  const help=html.match(/<nav\b[^>]*id="help-first"[^>]*>[\s\S]*?<\/nav>/);
  assert(help,'Emergency-first navigation is required');
  // No duplicate inline search form: the public library link provides a no-script fallback.
  const toolFlyouts='<nav class="wrap qp-front-flyouts qp-top-tools" aria-label="Ask and build a prompt"><a id="qp-front-ask" data-qp-front-flyout="ask" href="#rrr">'+fullArt('qp-refresh-questions')+'<span><strong>Ask Q Pueblo</strong><small>Start with your own question</small></span></a><a id="qp-front-prompt" data-qp-front-flyout="prompt" href="#q10-prompt-builder">'+fullArt('qp-dimensional-semantic-learning')+'<span><strong>Prompt Builder</strong><small>Build a useful AI prompt</small></span></a></nav>';
  const searchFlyout='<nav class="wrap qp-front-flyouts qp-single-search" aria-label="Search local research"><a id="qp-front-search-open" data-qp-front-flyout="search" href="/v2/library.html">'+fullArt('qp-learn-play')+'<span><strong>Search research</strong><small>Find a subject or public record</small></span></a></nav>';
  const searchTemplate='<template id="qp-front-search-template"><div class="qp-flyout-search-content"><p>Search the published Q Pueblo library. No live AI response or personal account.</p><form id="library-form" action="/v2/library.html" method="get" role="search"><label for="library-query">Search research</label><input id="library-query" name="q" type="search" maxlength="180" autocomplete="off"><label for="library-collection">Type of information</label><select id="library-collection" name="collection"><option value="">All collections</option><option value="current">Current-watch stories</option><option value="subjects">Subject guides</option><option value="curated">Curated reports</option><option value="living">Living research</option><option value="historical">Historical issue records</option><option value="connected">Connected issue records</option><option value="entities">Institutional labels</option></select><button type="submit">Find research</button></form><p id="library-status" role="status"></p><div id="library-results"></div><p><a href="/v2/library.html">Open full public research library</a></p></div></template>';
  html=html.replace(help[0],()=>immediate);
  // The user wants one homepage search, including inside the old collapsed reading paths.
  // Keep the historic #ask-and-search fragment as a neutral subject-reading landmark.
  const [,legacySearch]=removeSection(html,'ask-and-search');
  assert.match(legacySearch,/id="subject-search"/);
  html=html.replace(legacySearch,'<section class="qp-after-tiles" id="ask-and-search" aria-label="Subject reading paths"><p>Open a subject below to explore its evidence and related questions.</p></section>');
  const before=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  const output=[];
  for(const [label,art,keys] of groups){
   let panel=keys.includes('explore')?jump:'';
   for(const id of keys){
    const [rest,section]=removeSection(html,id);
    html=rest; panel+=section;
   }
   output.push('<details class="wrap ke-home-group"><summary>'+thumb(art)+'<span>'+label+'</span></summary><div class="ke-home-content">'+panel+'</div></details>');
  }
  html=html.replace(slot,toolFlyouts+front+urgent+searchFlyout+searchTemplate+'<section class="wrap ke-panel-stack" aria-labelledby="ke-panel-title"><h2 id="ke-panel-title">Browse Pueblo</h2>'+output.join('')+'</section>');
  // Keep legacy contextual research links, but do not present old shortcut searches as competing entrances.
  html=html.replace('<p><a href="/v2/library.html">Find a specific topic or research report →</a></p>','')
    .replace('<a href="/v2/library.html">Search research</a> ','')
    .replace(' or <a href="/v2/library.html">search the library</a>','')
    .replace('<a href="/v2/library.html">Search the research library</a> · ','')
    .replace('<a href="/v2/library.html">Search published research</a> · ','')
    .replace('<a href="/v2/library.html">research library</a>','research library')
    .replace(/(<form id="rrr-form"[^>]*?)role="search"/,'$1aria-label="Ask Q Pueblo a question"')
    .replace('<input type="search" id="rrr-query"','<input type="text" inputmode="search" id="rrr-query"');
  // The single primary search link and its own dialog fallback are the only home library-search entrances.
  assert.equal((html.match(/href="\/v2\/library\.html"/g)||[]).length,2,'One search entrance plus the in-dialog library fallback');
  assert.equal((html.match(/type="search"/g)||[]).length,1,'Only the actual search dialog has a search field');
  assert(!html.includes('id="subject-search"'),'No second legacy search field');
  assert.equal((html.match(/id="qp-front-search-open"/g)||[]).length,1,'One primary search entrance');
  assert(!html.includes('id="ke-front-q"'),'No duplicate inline search');
  assert(html.indexOf('id="help-first"')<html.indexOf('Welcome to Q Pueblo')&&html.indexOf('Welcome to Q Pueblo')<html.indexOf('id="qp-front-ask"')&&html.indexOf('id="qp-door-research"')<html.indexOf('id="qp-front-search-open"'),'Help, welcome, tools, all topic entrances, search');
  const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
  for(const id of before)assert(ids.has(id),'Preserved homepage anchor '+id);
  html=html.replace('</head>','<link rel="stylesheet" href="/v2/knowledge-explorer.css?v=20261228-1136"><script defer src="/v2/knowledge-explorer-nav.js?v=20261227-2016"></script></head>');
  html=html.replace(/<title>[^<]*<\/title>/,'<title>Q Pueblo | Local decisions, research and resident resources</title>').replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="Find Pueblo decisions, community services and independent research. Start with a plain-language answer and open the evidence when you need it.">');
  write(route,html);
 }
}
