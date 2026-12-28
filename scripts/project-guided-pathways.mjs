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
