// Layer the front door after the canonical resident and archival projections.
import assert from 'node:assert/strict';
// Existing approved subject art; images are decorative cues, not evidence photos.
const thumb = (name) => '<img class="ke-nav-art" src="/assets/subject-icons/'+name+'.webp" alt="" width="48" height="48" loading="lazy" decoding="async">';
const front = `<section class="wrap ke-front" aria-labelledby="ke-front-title"><h2 id="ke-front-title">What would you like to understand?</h2><p>Start with a question, a subject or a developing issue. Open the details only when you need them.</p><ul class="ke-grid ke-primary-illustrated"><li><a href="/v2/now.html">${thumb('elections')}<span class="ke-card-copy"><strong>What's happening</strong><span>Dated updates and decisions</span></span></a></li><li><a href="/v2/community-resources.html">${thumb('community-action')}<span class="ke-card-copy"><strong>Find local help</strong><span>Food, housing and bills</span></span></a></li><li><a href="/v2/knowledge-explorer.html#all-subjects">${thumb('heritage')}<span class="ke-card-copy"><strong>Browse subjects</strong><span>Illustrated guides with answers and evidence</span></span></a></li></ul><details class="ke-welcome-background"><summary>More ways to explore</summary><ul class="ke-grid"><li><a href="/governance.html"><strong>Government</strong><span>Authority, meetings and accountability</span></a></li><li><a href="/follow-money.html"><strong>Follow the money</strong><span>Budgets, contracts, spending and results</span></a></li><li><a href="/governance-entities.html"><strong>People &amp; organizations</strong><span>Public roles and connections</span></a></li><li><a href="/v2/knowledge-explorer.html#all-research"><strong>Full research &amp; archives</strong><span>Grouped catalog, original records and evidence</span></a></li><li><a href="/q-tools.html"><strong>Tools and Pueblo's future</strong><span>Compare options and learn</span></a></li></ul></details><p><a href="/v2/community-resources.html#food">Find food help</a> · <a href="/v2/maps.html">Open the Regional Atlas</a></p><p class="micro">Independent, dated published research. No live AI or emergency feed.</p></section>`;
const urgent = '<section class="wrap ke-front" id="this-week" aria-labelledby="this-week-title"><h2 id="this-week-title">This week and into the new year</h2><p>Agenda packet reviewed December 27, 2026. Scheduled dates may change; check each dated record for outcomes.</p><ul><li><strong>December 28 · City Council, 5:30 p.m.:</strong> Project Falcon returns after the veto; RISE is an application proposal and two camera permits are proposed. <a href="/v2/research/council-dec28-2026.html">Read the 36-item agenda and primary-source update</a>. No votes yet. Five council votes are needed to override under <a href="https://www.pueblo.us/DocumentCenter/View/21743/CityCharter#page=17">Charter section 3-21</a>.</li><li><strong>County · adopted:</strong> <a href="/v2/now.html#ye-county-budget">2027 budget and funding</a>; measured service effects remain open.</li><li><strong>City · approved:</strong> <a href="/v2/now.html#issue-city-budget-2027">2027 budget motion passed 5–2</a>.</li><li><strong>January 1 · Medicaid:</strong> <a href="/v2/now.html#issue-medicaid-2027">reporting changes and January–June coverage grace period</a>; respond to official notices.</li><li><strong>January 19 · Electric rates:</strong> <a href="/v2/now.html#issue-energy-rate-2027">virtual public-comment hearing, 5–7 p.m. MT</a>. No rate vote at that hearing.</li></ul><p><a href="/v2/now.html#year-end-evidence">All dated updates</a> · <a href="/v2/public-trust.html">About, funding disclosures and corrections</a> · <a href="/v2/es.html" lang="es">Español</a></p></section>';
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
  html=html.replace(help[0],()=>help[0]+search);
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
  html=html.replace(slot,front+urgent+'<section class="wrap ke-panel-stack" aria-labelledby="ke-panel-title"><h2 id="ke-panel-title">Browse Pueblo</h2>'+output.join('')+'</section>');
  const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
  for(const id of before)assert(ids.has(id),'Preserved homepage anchor '+id);
  html=html.replace('</head>','<link rel="stylesheet" href="/v2/knowledge-explorer.css"><script defer src="/v2/knowledge-explorer-nav.js"></script></head>');
  html=html.replace(/<title>[^<]*<\/title>/,'<title>Q Pueblo | Local decisions, research and resident resources</title>').replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="Find Pueblo decisions, community services and independent research. Start with a plain-language answer and open the evidence when you need it.">');
  write(route,html);
 }
}
