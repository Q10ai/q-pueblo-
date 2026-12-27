// Layer the front door after the canonical resident and archival projections.
import assert from 'node:assert/strict';
// Existing approved subject art; images are decorative cues, not evidence photos.
const thumb = (name) => '<img class="ke-nav-art" src="/assets/subject-icons/'+name+'.webp" alt="" width="48" height="48" loading="lazy" decoding="async">';
// Needs-first T.A.C.O. entrances. Public research remains a deep destination, not a prerequisite for assistance.
const card=(href,art,title,description)=>'<li><a href="'+href+'">'+thumb(art)+'<span class="ke-card-copy"><strong>'+title+'</strong><span>'+description+'</span></span></a></li>';
const helpLink=(anchor,label)=>'/v2/community-resources.html#'+anchor;
const immediate = `<nav class="section wrap qp-help-bar" id="help-first" aria-label="Find immediate help or local services"><strong class="qp-help-label">Need help right now?</strong><div class="qp-emergency-calls"><a href="tel:911"><strong>911</strong><span>Immediate danger or medical emergency</span></a><a href="tel:988"><strong>988</strong><span>Mental health crisis</span></a><a href="tel:211"><strong>211</strong><span>Local referrals</span></a></div><div class="qp-help-quick"><a href="#qp-home-help">Find local help</a><a href="${helpLink('es-help')}">Español</a><span>Information, not a live emergency alert.</span></div></nav>`;
const front = `<section class="wrap ke-front qp-taco-front" aria-labelledby="qp-home-help-title" id="qp-home-help"><h2 id="qp-home-help-title">Find local help</h2><p>What do you need today? Start here for local resources and contact information.</p><ul class="ke-grid ke-primary-illustrated qp-help-grid">${[
 ['food','agriculture','Food','Meals, food banks and benefits'],
 ['housing','housing','Housing &amp; shelter','A place to stay and housing assistance'],
 ['bills','utility-rates','Bills &amp; utilities','Energy, water and household expenses'],
 ['addiction','healthcare','Treatment &amp; recovery','Substance use and recovery support'],
 ['safety','safety','Safety &amp; crisis support','Find a safe place and assistance'],
 ['medical','education-health','Healthcare','Insurance, clinics and health services'],
 ['children','community-action','Family &amp; children','Care, family and youth assistance'],
 ['jobs','economy','Work &amp; income','Employment, training and benefits']
].map(([anchor,art,title,description])=>card(helpLink(anchor),art,title,description)).join('')}</ul><p class="qp-secondary-links"><a href="${helpLink('needs')}">All local resources</a> · <a href="${helpLink('es-help')}" lang="es">Ayuda en español</a></p></section>
<section class="wrap ke-front qp-taco-front" aria-labelledby="ke-front-title"><h2 id="ke-front-title">Explore Pueblo</h2><p>Choose an illustrated entrance. Start with clear answers and open the research when you want to go deeper.</p><ul class="ke-grid ke-primary-illustrated qp-explore-grid">${[
 ['/v2/now.html','elections',"What's happening",'Public decisions and dated updates'],
 ['/v2/knowledge-explorer.html#all-subjects','heritage','Explore subjects','People, places, history and community'],
 ['/follow-money.html','budgets','Follow the money','Budgets, contracts and public outcomes'],
 ['/v2/knowledge-explorer.html#all-research','research-tools','Research &amp; evidence','Abstracts, papers and original records'],
 ['/v2/maps.html','passenger-rail','Regional Atlas','Maps, places and connected issues'],
 ['/v2/media-library.html','twin','Video &amp; media','Meetings, local perspectives and research']
].map(args=>card(...args)).join('')}</ul><details class="ke-welcome-background"><summary>More ways to explore</summary><ul class="ke-grid"><li><a href="/governance.html"><strong>Government</strong><span>Authority, meetings and accountability</span></a></li><li><a href="/governance-entities.html"><strong>People &amp; organizations</strong><span>Public roles and connections</span></a></li><li><a href="/q-tools.html"><strong>Tools and Pueblo's future</strong><span>Compare options and learn</span></a></li><li><a href="/v2/community-life.html"><strong>Community life</strong><span>Culture, events and opportunities</span></a></li></ul></details><p class="micro">Independent, dated published research. No live AI or emergency feed.</p></section>`;
const urgent = '<section class="wrap ke-front qp-taco-front" id="this-week" aria-labelledby="this-week-title"><h2 id="this-week-title">What matters in Pueblo</h2><p>Selected for documented local impact and public decisions, not measured popularity. The source check for these items is December 27, 2026. Read each dated record for newer evidence; this is not a live feed.</p><ul class="qp-featured-decisions"><li><span class="qp-issue-status">Scheduled · Dec 28, 5:30 p.m.</span><h3><img class="ke-nav-art" src="/assets/subject-icons/industrial-investment.webp" alt="" width="48" height="48" loading="lazy" decoding="async">Project Falcon and City Council</h3><p>Project Falcon returns after the veto; RISE is an application proposal and two camera permits are proposed. At this source check, no votes had occurred. Five council votes are needed to override under <a href="https://www.pueblo.us/DocumentCenter/View/21743/CityCharter#page=17">Charter section 3-21</a>.</p><a href="/v2/research/council-dec28-2026.html">Read the 36-item agenda and primary-source update</a></li><li><span class="qp-issue-status">County · adopted</span><h3><img class="ke-nav-art" src="/assets/subject-icons/budgets.webp" alt="" width="48" height="48" loading="lazy" decoding="async">County budget and services</h3><p>2027 budget and funding; measured service effects remain open.</p><a href="/v2/now.html#ye-county-budget">See the county budget research</a></li><li><span class="qp-issue-status">City · approved</span><h3><img class="ke-nav-art" src="/assets/subject-icons/government.webp" alt="" width="48" height="48" loading="lazy" decoding="async">City budget</h3><p>2027 budget motion passed 5–2.</p><a href="/v2/now.html#issue-city-budget-2027">See the city budget record</a></li><li><span class="qp-issue-status">Jan 1, 2027 · eligibility changes</span><h3><img class="ke-nav-art" src="/assets/subject-icons/healthcare.webp" alt="" width="48" height="48" loading="lazy" decoding="async">Medicaid</h3><p>Reporting changes and January–June coverage grace period; respond to official notices.</p><a href="/v2/now.html#issue-medicaid-2027">Read how coverage may be affected</a></li><li><span class="qp-issue-status">Scheduled · Jan 19, 5–7 p.m. MT</span><h3><img class="ke-nav-art" src="/assets/subject-icons/utility-rates.webp" alt="" width="48" height="48" loading="lazy" decoding="async">Electric rates</h3><p>A virtual public-comment hearing, not a rate vote.</p><a href="/v2/now.html#issue-energy-rate-2027">Read the hearing and utility research</a></li><li><span class="qp-issue-status">Adopted funding · effects unresolved</span><h3><img class="ke-nav-art" src="/assets/subject-icons/safety.webp" alt="" width="48" height="48" loading="lazy" decoding="async">Sheriff staffing and county debt</h3><p>Understanding adopted appropriations, staffing and service continuity.</p><a href="/v2/now.html#issue-sheriff-staffing-2027">Read the staffing research</a></li><li><span class="qp-issue-status">Adopted district budget</span><h3><img class="ke-nav-art" src="/assets/subject-icons/water-energy.webp" alt="" width="48" height="48" loading="lazy" decoding="async">Pueblo West: water, rates and roads</h3><p>Separate budget decisions from rate and road commitments.</p><a href="/v2/now.html#issue-pueblo-west-infrastructure-2027">Read Pueblo West research</a></li><li><span class="qp-issue-status">County rulemaking motion passed Dec 17</span><h3><img class="ke-nav-art" src="/assets/subject-icons/future.webp" alt="" width="48" height="48" loading="lazy" decoding="async">Data centers and regional development</h3><p>County standards motion passed; this did not establish a project permit or funding.</p><a href="/v2/research/data-centers-2026-11-30.html">Read data-center evidence</a></li><li><span class="qp-issue-status">Resources · verify availability</span><h3><img class="ke-nav-art" src="/assets/subject-icons/agriculture.webp" alt="" width="48" height="48" loading="lazy" decoding="async">Food access and household needs</h3><p>Find local food assistance and the research behind community needs.</p><a href="/v2/community-resources.html#food">Find food resources</a></li><li><span class="qp-issue-status">Ongoing research · not findings of misconduct</span><h3><img class="ke-nav-art" src="/assets/subject-icons/legal-accountability.webp" alt="" width="48" height="48" loading="lazy" decoding="async">Public trust, accountability and evidence</h3><p>Read public records, disclosure limits and how to suggest corrections.</p><a href="/v2/public-trust.html">Read the public trust records</a></li></ul><p><a href="/v2/now.html#year-end-evidence">All dated updates</a> · <a href="/v2/public-trust.html">About, funding disclosures and corrections</a> · <a href="/v2/es.html" lang="es">Español</a></p></section>';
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
  // The original welcome image and copy stay; collapsed background leaves the search in reach.
  const intro=/(<div class="wrap hero-intro qp-compact-welcome"><div>[\s\S]*?<\/h1>)([\s\S]*?)(<\/div>\s*<\/div>\s*<\/section>)/;
  assert.match(html,intro);
  assert.match(html,/<h1>Get to Know Pueblo<\/h1>/);
  html=html.replace(intro,(_,lead,copy,end)=>lead.replace('Get to Know Pueblo','Welcome to Q Pueblo')+'<p class="ke-welcome-lead">Understand local decisions, find practical help, and explore the public records behind Pueblo’s stories.</p><details class="ke-welcome-background"><summary>About Q Pueblo</summary>'+copy.replace('Welcome to Q Pueblo. ','')+'</details>'+end);
  const where=/<section\b[^>]*\bid="falcon-20261218"[^>]*>/;
  assert.match(html,where);html=html.replace(where,m=>slot+m);
  // Keep the urgent calls first and the existing research search above the welcome illustration.
  const help=html.match(/<nav\b[^>]*id="help-first"[^>]*>[\s\S]*?<\/nav>/);
  assert(help,'Emergency-first navigation is required');
  const search="<div class=\"wrap ke-front ke-front-search\" aria-label=\"Search local research\"><form class=\"ke-search-form\" action=\"/v2/library.html\" method=\"get\" role=\"search\"><label for=\"ke-front-q\">Search published Q Pueblo research</label><div><input id=\"ke-front-q\" name=\"q\" type=\"search\" maxlength=\"180\" placeholder=\"Ask about a local issue, service or decision\"><button type=\"submit\">Find research</button></div></form></div>";
  const flyouts='<nav class="wrap qp-front-flyouts" aria-label="Open Q Pueblo research and tools"><a id="qp-front-search-open" data-qp-front-flyout="search" href="/v2/library.html">'+thumb('research-tools')+'<span><strong>Search research</strong><small>Find a subject or public record</small></span></a><a id="qp-front-ask" data-qp-front-flyout="ask" href="#rrr">'+thumb('learning')+'<span><strong>Ask Q Pueblo</strong><small>Start with your own question</small></span></a><a id="qp-front-prompt" data-qp-front-flyout="prompt" href="#q10-prompt-builder">'+thumb('twin')+'<span><strong>Prompt Builder</strong><small>Build a useful AI prompt</small></span></a></nav>';
  const searchTemplate='<template id="qp-front-search-template"><div class="qp-flyout-search-content"><p>Search the published Q Pueblo library. No live AI response or personal account.</p><form id="library-form" action="/v2/library.html" method="get" role="search"><label for="library-query">Search research</label><input id="library-query" name="q" type="search" maxlength="180" autocomplete="off"><label for="library-collection">Type of information</label><select id="library-collection" name="collection"><option value="">All collections</option><option value="current">Current-watch stories</option><option value="subjects">Subject guides</option><option value="curated">Curated reports</option><option value="living">Living research</option><option value="historical">Historical issue records</option><option value="connected">Connected issue records</option><option value="entities">Institutional labels</option></select><button type="submit">Find research</button></form><p id="library-status" role="status"></p><div id="library-results"></div><p><a href="/v2/library.html">Open full public research library</a></p></div></template>';
  html=html.replace(help[0],()=>immediate+flyouts+search+searchTemplate);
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
  const exploreStart=front.indexOf('<section class="wrap ke-front qp-taco-front" aria-labelledby="ke-front-title">');assert(exploreStart>0);html=html.replace(slot,front.slice(0,exploreStart)+urgent+front.slice(exploreStart)+'<section class="wrap ke-panel-stack" aria-labelledby="ke-panel-title"><h2 id="ke-panel-title">Browse Pueblo</h2>'+output.join('')+'</section>');
  const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
  for(const id of before)assert(ids.has(id),'Preserved homepage anchor '+id);
  html=html.replace('</head>','<link rel="stylesheet" href="/v2/knowledge-explorer.css"><script defer src="/v2/knowledge-explorer-nav.js"></script></head>');
  html=html.replace(/<title>[^<]*<\/title>/,'<title>Q Pueblo | Local decisions, research and resident resources</title>').replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="Find Pueblo decisions, community services and independent research. Start with a plain-language answer and open the evidence when you need it.">');
  write(route,html);
 }
}
