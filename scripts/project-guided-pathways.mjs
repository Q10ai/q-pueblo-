// Owner-directed T.A.C.O. wayfinding layer; no new claims or external authority.
import assert from 'node:assert/strict';
const guide={
 governance:['Identify the responsible government body, its role and the public decision.','Read the decision record and authority, then compare vote, legal authority and implementation.','/governance.html','Government and oversight','/v2/public-trust.html','Public records and corrections'],
 ai:['Understand local AI uses, benefits, limitations and accountability.','Start with a practical question; verify claims, then learn and test without giving AI decision authority.','/q-tools.html','AI tools and learning','/v2/kos/ai-rights.html','Human rights and safeguards'],
 money:['Trace public money from origin to authorization, contract, payment and outcome.','Use the exact dated budget and source; do not count an estimate as spending.','/follow-money.html','Follow the money','/v2/kos/governance.html','Who authorizes spending'],
 water:['Understand local water supply, rights, rates and responsibilities.','Identify the provider, service area and dated evidence before choosing a route.','/v2/maps.html','Regional maps','/v2/community-resources.html#bills','Water bill assistance'],
 energy:['Understand utility rates, providers and household costs.','Separate a proposed rate from an approved rate and check the official provider or regulator.','/v2/community-resources.html#bills','Utility bill help','/v2/community-resources.html#community-status','Outages and official alerts'],
 help:['Find practical assistance and understand how support is provided.','Choose a need in the guided directory; confirm eligibility, cost, location, hours and alternatives.','/v2/community-resources.html#needs','Find help by need','/v2/community-resources.html#access-questions','Before you apply or travel'],
 economy:['Understand local jobs, business, industry and household effects.','Separate promised jobs, approved incentives, contracts and verified outcomes.','/v2/kos/money.html','Public money research','/v2/community-resources.html#jobs','Find work and training'],
 housing:['Understand housing affordability, development and the organizations responsible.','Separate immediate housing needs from proposed projects and long-term housing programs.','/v2/community-resources.html#housing','Housing and shelter help','/v2/kos/infrastructure.html','Connected infrastructure'],
 healthcare:['Find information on care, public health and insurance access.','Choose a provider or program for practical help; read research for context rather than diagnosis.','/v2/community-resources.html#medical','Care and insurance help','/v2/community-resources.html#mental','Mental health support'],
 social:['Understand household, family and social-service needs.','Choose the relevant need for providers or explore the source-linked research to understand systemic gaps.','/v2/community-resources.html#needs','Find practical help','/v2/kos/healthcare.html','Healthcare research'],
 education:['Find education, training and digital-access pathways.','Identify the school, course, institution or learning resource that matches your need.','/v2/community-resources.html#learning','Education and access help','/v2/community-resources.html#jobs','Work and training'],
 safety:['Understand emergency services, public safety and responsibility.','In immediate danger call 911. Otherwise choose a support route or dated public-safety evidence.','/v2/community-resources.html#safety','Find safety support','/v2/kos/law.html','Law and rights'],
 law:['Understand legal institutions, rights, court processes and records.','Separate a report or allegation from a court decision; use the appropriate official source.','/v2/community-resources.html#legal','Legal information and help','/v2/kos/governance.html','Authority and oversight'],
 infrastructure:['Understand roads, public facilities, transport and project costs.','Check the responsible institution and the current status of the project or service.','/v2/maps.html','Regional project maps','/v2/community-resources.html#transport','Transportation help'],
 agriculture:['Explore agriculture, water, food systems and related jobs.','Identify the crop, resource, producer or public program; compare the source and date.','/v2/kos/water.html','Water and resource research','/v2/community-resources.html#food','Food assistance'],
 environment:['Explore measured air, land, water and wildlife conditions.','Distinguish observations and official alerts from reports, models and proposals.','/v2/community-resources.html#community-status','Official conditions','/v2/maps.html','Regional Atlas'],
 'state-federal':['Understand how state and federal decisions affect Pueblo.','Trace the rule or funding program from its issuing authority to the local implementation.','/governance-entities.html','Institutions and responsibilities','/v2/kos/money.html','Funding and spending'],
 recreation:['Find activities and understand facilities, programs and access.','Use the organizer’s current details for dates, registration, cost and availability.','/v2/community-life.html','Community life','/v2/community-resources.html#community','Other community resources'],
 culture:['Discover Pueblo art, museums, cultural traditions and creative efforts.','Start with a local place, event or story; distinguish cultural interpretation from a documented record.','/v2/creative-corner.html','Creative Corner','/v2/community-life.html','Community life'],
 history:['Explore Pueblo history and how past decisions connect to the present.','Start with a dated event or place and compare original records with later interpretations.','/v2/maps.html','Regional Atlas','/v2/kos/sources.html','Original evidence'],
 places:['Explore neighborhoods, population and geographic relationships.','Identify the right location or jurisdiction, then open dated records and the Atlas.','/v2/maps.html','Regional Atlas','/v2/kos/history.html','Historical context'],
 media:['Find media, meeting records and information sources.','Check the origin, date and context; verify a reported claim before treating it as fact.','/v2/media-library.html','Media and meetings','/v2/public-trust.html','Corrections and evidence'],
 solutions:['Explore disagreements, options, tradeoffs and possibilities.','Read the underlying evidence, identify who can act, and compare alternatives and constraints.','/v2/kos/governance.html','Authority and oversight','/v2/kos/sources.html','Evidence and limitations'],
 'ai-rights':['Understand AI privacy, responsibility, human oversight and appeal.','Identify who operates the system, what records exist and what human review is available.','/v2/kos/ai.html','AI literacy','/v2/kos/law.html','Law and rights'],
 kos:['Use the public research library to trace a question through original sources.','Choose a topic or use the published question tools; check the source, date and limitations.','/v2/library.html','Public research library','/v2/kos/sources.html','Source and evidence methods']
};
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const panel=(g,slug)=>'<aside class="qp-subject-guide" aria-label="How to use this subject" data-qp-guide="'+slug+'"><h2>Start here</h2><p>'+esc(g[0])+'</p><p><strong>How to use this section:</strong> '+esc(g[1])+'</p><p><strong>Direct routes:</strong> <a href="'+esc(g[2])+'">'+esc(g[3])+'</a> · <a href="'+esc(g[4])+'">'+esc(g[5])+'</a></p><p><strong>Not finding the answer?</strong> Check the original source date and responsible organization; explore the related route above or <a href="/v2/connect.html">ask or suggest a correction</a>. An unresolved answer is not proof that a service or record does not exist.</p></aside>';
function insertion(html,head){
 const end=head.index+head[0].length;
 // Keep the original story image/title grid intact; guide follows its wrapper.
 if(head[0].includes('class="qp-story-heading"')){const close=html.indexOf('</div></div>',end);if(close!==-1 && close-end<3500)return close+'</div></div>'.length;}
 return end;
}
export function projectGuidedPathways({read,write,paths}){
 const set=new Set(paths), completed=[];
 for(const [slug,g] of Object.entries(guide)){
  const rs=['v2/kos/'+slug+'.html','v2/read/subject-'+slug+'.html'];
  assert(set.has(rs[0]),'Missing topic '+slug);
  for(const route of rs.filter(x=>set.has(x))){
   let html=read(route);assert(!html.includes('data-qp-guide='),route);
   const head=html.match(/<main\b[^>]*>[\s\S]*?<h1\b[^>]*>[\s\S]*?<\/h1>/i);
   assert(head,'No subject introduction '+route);
   const at=insertion(html,head);html=html.slice(0,at)+panel(g,slug)+html.slice(at);
   write(route,html);completed.push(route);
  }
 }
 // Additional existing decision/research-facing hubs, not historical immutable records.
 const hubs={
  'v2/now.html':['Read current decisions and dated proposals.','Start with a decision status, public date and evidence. No pending measure is assumed final.','/v2/media-library.html','Meeting records','/v2/kos/governance.html','Who decides'],
  'v2/community-life.html':['Find community activities, services, creative life and opportunities.','Choose the organizer or location and check current schedules, costs and accessibility.','/v2/community-resources.html#needs','Community help','/v2/creative-corner.html','Creative Corner'],
  'v2/knowledge-explorer.html':['Browse the existing subject families and source-backed work.','Start with the topic matching your question; each subject now has a first route and related directions.','/v2/library.html','Research library','/v2/kos/sources.html','Sources and evidence'],
  'v2/media-library.html':['Find dated meeting footage and other public media sources.','Use the date and issuing organization to find the actual record; video alone is not verified outcome evidence.','/v2/now.html','Decisions and dates','/v2/public-trust.html','Corrections and trust'],
  'v2/creative-corner.html':['Find local creative opportunities and cultural resources.','Choose the resource that matches your interest; confirm schedules and participation conditions with the organizer.','/v2/community-life.html','Community activities','/v2/kos/culture.html','Culture research'],
  'v2/maps.html':['Explore geographic relationships and source-linked regional maps.','Choose the layer and check the date, jurisdiction and source. A map is not proof of a current project or condition.','/v2/kos/places.html','Places research','/v2/community-resources.html#community-status','Official conditions'],
  'v2/library.html':['Find published research and original source links.','Enter a subject or choose a collection; open the report and read its date and limitations.','/v2/knowledge-explorer.html','Browse subjects','/v2/kos/sources.html','Source standards']
 };
 for(const [route,g] of Object.entries(hubs)){
  if(!set.has(route)) continue;
  let html=read(route),h=html.match(/<main\b[^>]*>[\s\S]*?<h1\b[^>]*>[\s\S]*?<\/h1>/i);
  if(!h)continue;
  const at=insertion(html,h);html=html.slice(0,at)+panel(g,'hub')+html.slice(at);write(route,html);completed.push(route);
 }
 return completed;
}

// Established January planning is a reader projection of existing year-end
// records, not a competing catalog, live feed or new decision authority.
const topicEvidence={
 governance:['dec28-council','january-planning-commission','county-new-year-office-hours'],money:['county-budget','sales-tax','rise-application-boundary'],
 economy:['sales-tax','dec28-council'],infrastructure:['sales-tax','street-fee','january-planning-commission'],
 water:[],energy:['puc-january-comment','street-fee'],help:['medicaid-grace','marketplace-january','city-new-year-transit-hours','county-new-year-office-hours'],
 healthcare:['medicaid-grace','marketplace-january'],social:['medicaid-grace','cccap-waitlist-november'],
 education:['cccap-waitlist-november','library-account-security'],safety:['county-budget','dec28-council'],
 law:['clerk-2027-fees','clerk-2027-hours'],housing:['aspen-recovery','rise-application-boundary'],agriculture:[],
 environment:['aspen-recovery'], 'state-federal':['sales-tax','medicaid-grace'],
 recreation:['lake-pueblo-winter-access'],culture:[],history:[],places:['sales-tax','january-planning-commission','lake-pueblo-winter-access'],
 media:['dec28-council','library-account-security'],solutions:['county-budget','sales-tax'],
 ai:[],'ai-rights':['library-account-security'],kos:['sales-tax','marketplace-january']
};
const topicOption={
 governance:'Find the actual agenda, motion and signed document. The decision, funding and results are different steps.',
 money:'Start with the adopted numbers, then compare actual expenditures and service outcomes. Do not combine separate tax rates.',
 economy:'For a business or household plan, distinguish current tax charges, future obligations, approved contracts and actual jobs.',
 infrastructure:'Check project authority and expected service dates; do not count a funding announcement as completed work.',
 water:'Compare current water and sewer schedules with the adopted district budget; a budget is not a rate order.',
 energy:'Compare your own bill with the proposal, check utility aid if needed, and comment through the regulator.',
 help:'Start with the provider or agency; if it cannot help, the resource directory gives alternative referral routes.',
 healthcare:'Respond to official notices, verify your renewal or enrollment dates, then ask for enrollment help if needed.',
 social:'Compare the reported need with available service capacity; use the help directory rather than assume eligibility.',
 education:'Verify school, childcare and training availability directly before planning around a service.',
 safety:'For immediate danger use 911; for planning, distinguish adopted funding from actual staffing and response capacity.',
 law:'Check the specific filing, fee, office and date; public records or allegations are not legal determinations.',
 housing:'For immediate housing, use the guided assistance route; compare recovery commitments with housing actually delivered.',
 agriculture:'Compare water rights, supply and local food resources; published information does not establish an individual provider’s capacity.',
 environment:'Check official current conditions, then compare recovery needs with documented outcomes.',
 'state-federal':'Identify the issuing authority and the effective date before applying a state or federal rule locally.',
 recreation:'Check the current organizer’s calendar, cost and access requirements before visiting.',
 culture:'Explore the Creative Corner and actual local cultural resources; verify current events with organizers.',
 history:'Use the original dated record and compare later corrections; historical evidence remains available.',
 places:'Identify the correct address and jurisdiction first; different districts can have different rules.',
 media:'Find the actual meeting record or source, then distinguish reporting from a confirmed vote or outcome.',
 solutions:'Compare alternatives, responsible authority, cost, risk and outcomes; use a reversible first step when possible.',
 ai:'Begin with an achievable learning goal, check the sources, and test a small task before trusting important conclusions.',
 'ai-rights':'Use the official notice and human help route; never enter private account information into an AI prompt.',
 kos:'Read the finding first. If a source changes, keep the old edition and follow the corrected record.'
};
const nextRoute={
 money:['/follow-money.html','Follow the money'],governance:['/v2/research/council-dec28-2026.html','Council packet and evidence'],
 economy:['/v2/research/follow-dollar-2026-12-22.html','Local economic circulation research'],infrastructure:['/v2/tools/colorado-connector.html','Rail planning and cost comparison'],
 energy:['/v2/now.html#issue-energy-rate-2027','Rate-case research'],water:['/v2/now.html#issue-pueblo-west-infrastructure-2027','Pueblo West water and budget research'],
 help:['/v2/community-resources.html#needs','Find assistance by need'],healthcare:['/v2/community-resources.html#medical','Health and insurance help'],social:['/v2/community-resources.html#needs','Family assistance'],
 education:['/v2/community-resources.html#learning','Local learning and access'],safety:['/v2/now.html#issue-sheriff-staffing-2027','Staffing evidence'],law:['/v2/records-access.html','Public records and access'],
 housing:['/v2/community-resources.html#housing','Housing and shelter help'],agriculture:['/v2/community-resources.html#food','Food access'],environment:['/v2/community-resources.html#community-status','Official current conditions'],
 'state-federal':['/v2/kos/governance.html','Authority and responsibilities'], recreation:['/v2/community-life.html','Community activities'],culture:['/v2/creative-corner.html','Local creative opportunities'],
 history:['/v2/maps.html','History and geography'],places:['/v2/maps.html','Regional Atlas'],media:['/v2/media-library.html','Meeting and media sources'],solutions:['/v2/leap.html#january-2027','Plan a measurable improvement'],
 ai:['/q-tools.html','Practical AI learning'], 'ai-rights':['/v2/kos/law.html','Law and human review'],kos:['/v2/library.html','Research library']
};
export function projectJanuaryPlanning({read,write,paths,edition}){
 const set=new Set(paths),rec=new Map(edition.records.map(x=>[x.id,x]));
 const link=(u,t)=>'<a href="'+esc(u)+'">'+esc(t)+'</a>';
 const find=id=>{const r=rec.get(id);assert(r,id);return r};
 const product=r=>'/v2/kos/ask.html?q='+encodeURIComponent(r.title.slice(0,180))+'&record='+encodeURIComponent('route:year-end-2026:'+r.id)+'#qified';
 const finding=id=>{const r=find(id);return '<article class="qp-knowledge-reading"><h3>'+esc(r.title)+'</h3><p><strong>'+esc(r.status)+'</strong> · Source review '+esc(r.reviewed)+'</p><p>'+esc(r.summary)+'</p><p>'+esc(r.detail)+'</p><p>'+link('/v2/now.html#ye-'+r.id,'Read the dated Q Pueblo finding')+' · '+link(product(r),'Qified report')+' · '+link(r.source,r.sourceLabel)+'</p></article>'};
 const plan='<section class="qp-subject-guide" id="january-2027"><h2>Plan your first LEAP of 2027</h2><p>Start with the changes that can affect your household, work or community. The source dates below are not a live feed. Some outcomes are still pending.</p><h3>What changes first?</h3>'+['city-new-year-transit-hours','county-new-year-office-hours','sales-tax','medicaid-grace','marketplace-january','street-fee','puc-january-comment','lake-pueblo-winter-access'].map(finding).join('')+'<h3>For the community: turn plans into outcomes</h3>'+['county-budget','city-budget','dec28-council','january-planning-commission','rise-application-boundary'].map(finding).join('')+'<p>Use the existing LEAP method below: choose an attainable outcome, compare alternatives and costs, check who can act, try a small reversible step, then measure results. Proposed, authorized and delivered are not interchangeable.</p><p>'+link('/pueblo-2027-transition.html','Read the historical transition research')+' · '+link('/regional-transition-and-leap.html','Read the regional LEAP research')+' · '+link('/v2/community-resources.html#needs','Find practical help')+'</p></section>';
 const add=(route,html)=>{assert(set.has(route),route);let src=read(route);const h=src.match(/<main\b[^>]*>[\s\S]*?<h1\b[^>]*>[\s\S]*?<\/h1>/i);assert(h,route);const at=insertion(src,h);write(route,src.slice(0,at)+html+src.slice(at))};
 // Do not nest new headings inside the illustrated title grid.
 let leap=read('v2/leap.html');assert(leap.includes('<p class="story-intro">'));leap=leap.replace(/(<p class="story-intro">[\s\S]*?<\/p>)/,'$1'+plan);
 // The archived model's scenario is not the adopted budget; keep the original
 // model figures but point residents to the latest decision evidence.
 leap=leap.replace('The dated preliminary budget model indicates','The earlier preliminary budget model (not the adopted 2027 figures) indicates');
 write('v2/leap.html',leap);
 const short='<p class="related-update-note"><strong>Preparing for 2027?</strong> '+link('/v2/leap.html#january-2027','January changes, choices and LEAP')+'</p>';
 for(const route of ['v2/now.html','v2/kos/now.html','v2/library.html','v2/knowledge-explorer.html','year-end-08-leap-2027.html','pueblo-2027-transition.html','regional-transition-and-leap.html'])if(set.has(route)){
  const source=read(route);if(!source.includes('href="/v2/leap.html#january-2027"'))add(route,short);
 }
 if(set.has('v2/research-sources.html')){
  const sources='<section class="qp-subject-guide" id="january-source-rechecks"><h2>January source checks, December 28</h2><p>These specific original sources were checked for the stated finding. This is not a completed external-link audit.</p>'+['sales-tax','medicaid-grace','marketplace-january','puc-january-comment'].map(id=>{const r=find(id);return '<p>'+link(r.source,r.sourceLabel)+' — '+esc(r.title)+'. '+link('/v2/now.html#ye-'+id,'Finding and corrections')+'</p>'}).join('')+'</section>';
  add('v2/research-sources.html',sources);
 }
 if(set.has('v2/es.html')){
  const span='<section id="enero-2027-correcciones"><h2>Actualización: 28 de diciembre</h2><p>El impuesto municipal sobre las ventas de Pueblo será 3.867% desde el 1 de enero. El impuesto separado de 0.333% del distrito ferroviario comienza el 1 de julio de 2027, no en enero. '+link('https://tax.colorado.gov/sales-tax-rate-changes','Información oficial del estado (inglés)')+'.</p><p>El período de inscripción del mercado de seguros termina el 15 de enero. La cobertura general comienza el 1 de febrero para quienes se inscriban después del 15 de diciembre. '+link('https://connectforhealthco.com/new-customers/when-can-i-buy-insurance/','Fechas oficiales del mercado (inglés)')+'.</p></section>';
  add('v2/es.html',span);
 }
 const rail='<section class="qp-subject-guide" id="rail-tax-correction"><h2>Rail sales tax collection moved to July 1</h2><p>Reviewed December 28 against Colorado Department of Revenue. The separate 0.333% district tax is not collected in January 2027; the city sales-tax change is separate. Any annual calculator amount below is for a full 12 months; with six equal taxable-spending months in 2027, the hypothetical rail-tax amount is half that annual example. Check your location and exemptions.</p><p>'+link('https://tax.colorado.gov/sales-tax-rate-changes','Official state rate-change notice')+' · '+link('/v2/now.html#ye-sales-tax','Q Pueblo correction and earlier date')+'</p></section>';
 for(const route of ['colorado-connector.html','v2/tools/colorado-connector.html','pueblo-2027-transition.html'])if(set.has(route))add(route,rail);
 for(const [slug,ids] of Object.entries(topicEvidence)){
  const routes=['v2/kos/'+slug+'.html','v2/read/subject-'+slug+'.html'].filter(x=>set.has(x));
  for(const route of routes){
   let source=read(route);
   const first=ids.length?'<h3>Current findings for this subject</h3>'+ids.map(id=>{const r=find(id);return '<p><strong>'+esc(r.title)+'</strong> · '+esc(r.reviewed)+'. '+esc(r.summary)+' '+link('/v2/now.html#ye-'+id,'Finding and source')+' · '+link(product(r),'Qified report')+'.</p>'}).join(''):'<h3>What to plan for</h3><p>The existing subject research below retains its original dates. No new subject-specific finding is asserted by this January navigation update.</p>';
   const opt=nextRoute[slug];
   const alreadyLinked=guide[slug]?.includes(opt[0]) || opt[0]==='/v2/leap.html#january-2027';
   const panel=first+'<p><strong>Options:</strong> '+esc(topicOption[slug])+(alreadyLinked?'':' '+link(opt[0],opt[1])+'.')+'</p><p>'+link('/v2/leap.html#january-2027','January planning and LEAP')+'</p>';
   const guidePattern=new RegExp('(<aside class="qp-subject-guide"[^>]*data-qp-guide="'+slug+'"[^>]*>[\\s\\S]*?)(</aside>)');
   assert(guidePattern.test(source),'Missing existing subject guide '+route);
   source=source.replace(guidePattern,(_,body,close)=>body+panel+close);
   // The original date is the subject register's foundation, not a fresh check.
   source=source.replace('Research updated 2026-11-21','Subject foundation: 2026-11-21 · Newer dated findings below')
    .replace('Source edition: November 21, 2026. This subject guide is based on the published Pueblo subject register and linked public research.','Subject foundation: November 21, 2026. January planning guidance was added December 28; individual findings and original research retain their actual review dates. Not every linked source has been reverified.');
   write(route,source);
  }
 }
 // Source-only route repairs are exact destination corrections.
 const made='v2/made-in-pueblo.html';if(set.has(made))write(made,read(made).replace('href="/v2/kos/history.html#history"','href="/v2/kos/history.html"'));
 const tech='v2/research/technology-independence-2026-11-30.html';
 if(set.has(tech))write(tech,read(tech).replace('href="https://qpueblo.pages.dev/v2/technology-independence.html"','href="https://qpueblo.pages.dev/v2/research/technology-independence-2026-11-30.html"'));
}
