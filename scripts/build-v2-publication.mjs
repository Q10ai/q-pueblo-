// Deterministic public reading/search projection. Never changes the source ledgers.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {assertRetainedHistoricalEdition} from './publication-edition.mjs';
const root=path.resolve('public'), outputs=new Map();
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const load=p=>JSON.parse(read(p));
// Fail before generating public indexes, rather than late in deployment packaging.
assertRetainedHistoricalEdition(fs.readFileSync(path.join(root,'municipal-jail-amendment-2026-11-24.md')),fs.readFileSync(path.join(root,'v2/research/municipal-jail-2026-11-24.txt')));
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const decode=s=>s.replace(/&(?:amp|lt|gt|quot|apos|nbsp|#39|#\d+|#x[0-9a-f]+);/gi,m=>{
 const known={'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'",'&#39;':"'",'&nbsp;':' '};
 if(known[m.toLowerCase()])return known[m.toLowerCase()];
 const n=m[2]?.toLowerCase()==='x'?parseInt(m.slice(3,-1),16):parseInt(m.slice(2,-1),10);
 return n>0&&n<=0x10ffff?String.fromCodePoint(n):' ';
});
const text=s=>decode(String(s).replace(/<(script|style|nav|header|footer)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ')).replace(/\s+/g,' ').trim();
const p=s=>s?'<p>'+esc(s)+'</p>':'';
const ul=items=>'<ul>'+items.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>';
const a=(label,url)=>'<a href="'+esc(url)+'">'+esc(label)+'</a>';
const section=(id,title,body)=>'<section id="'+id+'"><h2>'+esc(title)+'</h2>'+body+'</section>';
const detail=(title,body)=>'<details class="reading-detail"><summary>'+esc(title)+'</summary>'+body+'</details>';
const inv=load('data/qp-site-inventory.json'),watch=load('v2/now-2027.json');
const issues=watch.items,subjects=load('v2/subjects.v1.json').subjects;
const entries=load('v2/entry-stories.v1.json').entries;
const historical=load(inv.registers.historical),graph=load(inv.registers.connected),cross=load(inv.registers.identityCrosswalk);
const living=load(inv.registers.living),canonical=load(inv.registers.canonical);
const issueURL=s=>'/v2/now.html#issue-'+s,subjectURL=s=>'/v2/read/subject-'+s+'.html';
const shell=(title,description,body,route,script='')=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | Q Pueblo</title><meta name="description" content="${esc(description).slice(0,300)}"><link rel="canonical" href="https://qpueblo.pages.dev/${esc(route)}"><link rel="icon" href="/assets/pueblo-mark.webp"><link rel="stylesheet" href="/v2/site.css">${script}</head><body><a class="skip" href="#main">Skip to content</a><header class="site"><div class="wrap nav-inner"><a class="brand" href="/v2/index.html"><img src="/assets/pueblo-mark.webp" alt="" width="57" height="48">Q Pueblo</a><nav class="nav-links" aria-label="Main navigation"><a class="qp-home-link" href="/v2/index.html">Home</a><a href="/v2/now.html">What’s Happening</a><a href="/v2/index.html#explore">Explore</a><a href="/v2/kos/ask.html">Ask a question</a></nav></div></header><main class="wrap story-shell" id="main"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="/v2/index.html">Home</a> / <a href="/v2/library.html">Research library</a></nav>${body}</main><footer class="site-footer"><div class="wrap footer-cols"><div><strong>Q Pueblo</strong><p>Independent regional research and learning. People retain decision and publication authority.</p></div><div><p>Dated source-linked review edition · ${esc(watch.asOf)}. Original dates and gaps remain visible. This is not a live alert or AI answer service.</p><a href="/v2/reconciliation.html">Collections and research gaps</a> · <a href="/v2/legal.html">Evidence standards</a> · <a href="/participate.html">Suggest a correction</a></div></div></footer></body></html>\n`;
const put=(route,content)=>outputs.set(route,content);
const subjectPracticalExamples = {
  "governance": [
    "A board authorizes a project but has not signed a contract. Check the motion, vote and agreement separately.",
    "A vote is not proof of payment or completion."
  ],
  "ai": [
    "A fictional search assistant confidently uses an outdated notice. Checking the original date reveals the error.",
    "A fluent answer is not proof; review consequential findings."
  ],
  "money": [
    "A fictional fund receives 100 units and spends 90. The remaining 10 may be committed or restricted.",
    "Do not equate a budget variance with available cash."
  ],
  "water": [
    "A fictional reservoir supplies 100 units and demand rises from 90 to 105. Its margin changes from +10 to -5.",
    "Storage, water rights and seasonal peaks matter."
  ],
  "energy": [
    "A household uses 500 fictional energy units at 10 cents each plus a $15 fixed charge: $65 before other fees.",
    "Reducing usage to 400 units lowers this example bill to $55; actual rates vary."
  ],
  "help": [
    "Two fictional families ask for the same service but have different eligibility circumstances.",
    "Check current criteria and available capacity; no eligibility determination is implied."
  ],
  "economy": [
    "A fictional company announces 100 jobs and later fills 60.",
    "Distinguish planned investment, actual jobs, wages and public obligations."
  ],
  "housing": [
    "A fictional renter pays $1,000 from $3,000 monthly income: one third of income.",
    "Utilities, deposits and household size change affordability."
  ],
  "healthcare": [
    "A fictional clinic has 20 appointments and 30 requests; ten need another slot or referral.",
    "This does not establish local capacity or recommend delaying urgent care."
  ],
  "social": [
    "A fictional caregiver working weekdays needs childcare, transport and appointments at the same time.",
    "A service listing does not establish availability or eligibility."
  ],
  "education": [
    "A student compares two fictional programs: one takes six months, another twelve.",
    "Compare cost, completion, accreditation where applicable and outcomes; duration alone is not quality."
  ],
  "safety": [
    "A fictional agency has eight staffed positions and ten scheduled positions.",
    "Coverage depends on duties, workload and resources; no local figure is asserted."
  ],
  "law": [
    "Two fictional court documents describe a complaint and a final judgment.",
    "A complaint contains allegations; check the docket and actual order."
  ],
  "infrastructure": [
    "A fictional bus trip takes 30 minutes plus a 15-minute wait. A change reducing the wait to five minutes saves ten minutes.",
    "Actual schedules, accessibility and costs require local records."
  ],
  "agriculture": [
    "A fictional grower harvests 100 boxes but loses 10 to transport delays.",
    "Compare storage, shipping and spoilage costs before choosing a solution."
  ],
  "environment": [
    "Two fictional neighborhoods report different smoke readings on the same day.",
    "Compare time, location, instrument and weather before attributing cause."
  ],
  "state-federal": [
    "A fictional state award provides 100 units to a city, but only 60 have been reimbursed.",
    "Separate award, obligation, reimbursement and implementation."
  ],
  "recreation": [
    "A fictional recreation center has 20 slots for 30 applicants.",
    "Compare waitlists, accessibility, staffing and alternatives."
  ],
  "culture": [
    "A fictional museum receives an artifact with two conflicting descriptions.",
    "Compare accession records, historical sources and community knowledge; respect cultural rights."
  ],
  "history": [
    "Two fictional documents disagree about when a building opened.",
    "A dedication program and contemporary records can help resolve the difference; preserve uncertainty."
  ],
  "places": [
    "A fictional map uses a city boundary while a population chart covers the county.",
    "Compare geographic units and dates before drawing conclusions."
  ],
  "media": [
    "A fictional headline says a proposal passed, but the minutes show it was referred for review.",
    "Check sources and corrections; do not infer motive."
  ],
  "solutions": [
    "A fictional town can repair a road for 100 units now or spend 30 units annually for four years.",
    "Compare lifecycle costs, safety and timing, not upfront price alone."
  ],
  "ai-rights": [
    "A fictional application stores a query after a person expected it to be private.",
    "Check consent, retention, access and deletion controls; do not expose personal data."
  ],
  "kos": [
    "A fictional resident finds a proposal, a signed contract and an invoice.",
    "Connect the sources without treating the three stages as the same outcome."
  ]
};
const subjectDocumentedExamples = {
  "water": [
    "Colorado Springs City Council's 2014 ordinance record describes drought-response policy in place since 2002.",
    "Comparison, not Pueblo law or proof of current restrictions.",
    "https://coloradosprings.legistar.com/LegislationDetail.aspx?GUID=EA42E758-F37B-46AA-97CA-42962F81140E&ID=1695673&Options=&Search=",
    "Colorado Springs City Council, file 14-0077 (2014)"
  ],
  "places": [
    "The 2020 Census counted 111,876 residents in Pueblo city and 168,162 in Pueblo County.",
    "The city is within the county; do not add these counts or treat them as current estimates.",
    "https://www.census.gov/quickfacts/fact/table/pueblocitycolorado/PST040224",
    "U.S. Census Bureau, Pueblo city (2020 Census)",
    "https://www.census.gov/quickfacts/fact/table/pueblocountycolorado/INC110222",
    "U.S. Census Bureau, Pueblo County (2020 Census)"
  ],
  "money": [
    "GAO's 2025 federal subaward report examined audit findings and selected programs to understand oversight.",
    "Federal findings do not establish a Pueblo violation.",
    "https://www.gao.gov/products/gao-25-107315",
    "U.S. GAO, GAO-25-107315 (2025)"
  ],
  "environment": [
    "Boulder County provides a map of funded wildfire mitigation projects and their purposes.",
    "A transparency comparison, not proof of Pueblo's risk or mitigation outcomes.",
    "https://bouldercounty.gov/disasters/wildfires/mitigation/strategic-fuels-mitigation-grant-program/",
    "Boulder County, Strategic Fuels Mitigation Grant Program (accessed November 26, 2026)"
  ],
  "ai": [
    "The National Archives uses its Electronic Records Archives system for federal retention schedules and permanent-record transfers.",
    "This concerns federal records management, not AI accuracy or a Pueblo mandate.",
    "https://www.archives.gov/era/records-mgmt",
    "National Archives, Electronic Records Archives (accessed November 26, 2026)"
  ]
};
if(subjects.some(s=>!subjectPracticalExamples[s.slug])||Object.keys(subjectPracticalExamples).length!==subjects.length)throw Error('Missing or stale subject example');
const subjectExample = slug=>{const e=subjectPracticalExamples[slug],d=subjectDocumentedExamples[slug];return detail('Practical example — illustrative, not local evidence',p(e[0])+p(e[1]))+(d?detail('Documented example — source and limits',p(d[0])+p(d[1])+'<p>'+a(d[3],d[2])+(d[4]?' · '+a(d[5],d[4]):'')+'</p>'):'');};
for(const s of subjects){
 const route='v2/read/subject-'+s.slug+'.html',entry=entries.find(x=>x.slug===s.slug);
 const connected=issues.filter(x=>x.subjects.includes(s.slug));
 let body='<p class="eyebrow">Pueblo topics · Information edition '+esc(watch.asOf)+'</p><h1>'+esc(s.title)+'</h1>';
 body+=(entry?'<h2>'+esc(entry.question)+'</h2>'+p(entry.story):p(s.description));
 body+=section('story','The answer so far',p(s.overview)+p('Q Pueblo connects public evidence across this subject. Current outcomes are described only when dated records establish them.'));
 body+=section('issues','Related Pueblo developments',connected.length?'<ul>'+connected.map(i=>'<li>'+a(i.title,issueURL(i.slug))+' — '+esc(i.publicAnswer?.answer||i.lead)+'</li>').join('')+'</ul>':p('No feature on this subject is in the current Top 10. Other related information remains searchable.'));
 body+=subjectExample(s.slug);
 body+=section('topics','Topics included',ul(s.subtopics));
 body+=section('library','More published information','<p>'+a('See related research and records','/v2/library.html?q='+encodeURIComponent(s.title.split(' & ')[0]))+'</p>'+(s.slug==='media'?"<p><a href=\"/v2/media-library.html\">Video and media library</a> — original public recordings and community media discovery.</p>":''));
 body+=section('related','Connected subjects','<ul>'+s.related.map(slug=>'<li>'+a(subjects.find(x=>x.slug===slug)?.title||slug,subjectURL(slug))+'</li>').join('')+'</ul>');
 const visualByTopic={money:'visual-money',governance:'visual-decisions',ai:'visual-ai',energy:'visual-sources',history:'visual-timeline',media:'visual-proof',economy:'visual-stages',infrastructure:'visual-stages','ai-rights':'visual-ai'};
 const visualAnchor=visualByTopic[s.slug]||'visual-connected';
 body+=section('visuals','See how this subject interconnects',p('This visual explainer draws on existing public research. The diagram is not proof of causation or a certified current finding.')+
 '<p>'+a('Open charts and interconnection diagrams for '+s.title,'/v2/visuals.html#'+visualAnchor)+'</p>');

 body+=detail('Sources and research limits',p('This is a dated subject introduction, not a live-fact certification. Court decisions, current officeholders, new contracts, and funding outcomes require records for the relevant dates.')+a('How Q Pueblo handles sources','/v2/kos/sources.html'));
 put(route,shell(s.title,s.description,body,route));
}
// Index the complete substantive reader-visible sections, not just introductory snippets.
// These allowlists exclude private ledgers and preserve distinct document identities.
const searchTextParts=parts=>parts.flat(Infinity).filter(x=>typeof x==='string'&&x.trim()).join(' ');
const issueSearchText=i=>searchTextParts([
 i.title,i.lead,i.publicAnswer?.answer,i.publicAnswer?.facts,i.publicAnswer?.impact,i.publicAnswer?.unknown,i.timeline,i.story,i.whoDecides,
 (i.whoDoesWhat||[]).map(x=>[x.actor,x.function,x.boundary]),
 i.impact,i.learning?.historic,i.learning?.quilt,i.learning?.exercises,i.learning?.verification,
 i.fragmentationAndTransition?.observed,i.fragmentationAndTransition?.possibleNotProven,
 i.fragmentationAndTransition?.transitionCosts,i.fragmentationAndTransition?.costBoundary,
 (i.leap?.possiblePaths||[]).map(x=>[x.title,x.mechanism,x.potentialBenefit,x.potentialDownside,x.risk,x.needs]),
 i.leap?.nextVerification,i.follow,i.risks,
 (i.sources||[]).map(s=>[s.publisher,s.title]),i.provenance
]);
const subjectSearchText=s=>{
 const entry=entries.find(x=>x.slug===s.slug);
 return searchTextParts([s.title,s.description,s.overview,s.subtopics,
  entry?.question,entry?.story,
  issues.filter(x=>x.subjects.includes(s.slug)).map(x=>[x.title,x.stateLabel]),
  s.related.map(slug=>subjects.find(x=>x.slug===slug)?.title)
 ]);
};
// One document per reading route, with inventory memberships attached, never merged
// historical/connected/entity identities. Index only an explicit public allowlist.
const documents=[];
for(const row of inv.rows.filter(r=>r.route!=='404.html')){
 const html=read(row.route),lr=living.rows.find(x=>x.route===row.route),cr=canonical.reports.find(x=>'report-'+x.slug+'.html'===row.route);
 documents.push({id:'route:'+row.route,title:row.title,url:'/'+row.route,collections:['pages',...(lr?['living']:[]),...(cr?['curated']:[])],edition:cr?.date||lr?.edition||inv.asOf,editionMeaning:cr?'Report edition':lr?'Research edition':'Inventory date; not a factual review date',status:cr?.stage||lr?.status||'Dated public page; check its source status',recordIds:[...(lr?['living:'+lr.id]:[]),...(cr?['report:'+cr.id]:[])],text:text(html),input:row.route,inputSHA256:hash(html)});
}
const dataCenterRoute='v2/research/data-centers-2026-11-30.html';
const dataCenterHtml=read(dataCenterRoute);
documents.push({id:'route:'+dataCenterRoute,title:'When the cloud comes to Pueblo',url:'/'+dataCenterRoute,collections:['pages','living'],edition:'2026-11-30',editionMeaning:'Dated preliminary research',status:'Proposal and public-value analysis; not a project approval',recordIds:[],text:text(dataCenterHtml),input:dataCenterRoute,inputSHA256:hash(dataCenterHtml)});
const technologyRoute='v2/research/public-technology-observatory-2026-12-05.html';
const technologyHtml=read(technologyRoute);
documents.push({id:'route:'+technologyRoute,title:'The Invisible Systems of Pueblo',url:'/'+technologyRoute,collections:['pages','living'],edition:'2026-12-05',editionMeaning:'Dated preliminary research',status:'Source-linked provisional inventory; not a complete audit',recordIds:[],text:text(technologyHtml),input:technologyRoute,inputSHA256:hash(technologyHtml)});
const creativeRoute='v2/creative-corner.html',creativeResearchRoute='v2/research/creative-pueblo-2026-12-28.html';
for(const [route,title,collections,status] of [[creativeRoute,'Creative Pueblo — arts, opportunities, tools and help',['pages'],'Curated official resource discovery; availability varies'],[creativeResearchRoute,'Creative access and public-art accountability',['pages','living'],'Working research; no empirical outcome or legal determination']]){
 const html=read(route);
 documents.push({id:'route:'+route,title,url:'/'+route,collections,edition:'2026-12-28',editionMeaning:'Dated source review',status,recordIds:[],text:text(html),input:route,inputSHA256:hash(html)});
}
const spanishRoute='v2/es.html',spanishHtml=read(spanishRoute);
documents.push({id:'route:'+spanishRoute,title:'Fechas importantes y ayuda en Pueblo',url:'/'+spanishRoute,collections:['pages'],edition:'2026-12-27',editionMeaning:'Dated Spanish resident guide; help update December 27, decision summary December 24',status:'Spanish summary of source-linked decisions and help; not a full translation',recordIds:[],text:text(spanishHtml),input:spanishRoute,inputSHA256:hash(spanishHtml)});
const opioidRoute='v2/research/opioid-settlement-accountability-2026-12-26.html',opioidHtml=read(opioidRoute);
documents.push({id:'route:'+opioidRoute,title:'Follow the opioid settlement dollar in Pueblo and Southeast Colorado',url:'/'+opioidRoute,collections:['pages','living'],edition:'2026-12-26',editionMeaning:'Dated preliminary research',status:'Source-linked financial reconciliation; final awards and signed allocation unverified',recordIds:[],text:text(opioidHtml),input:opioidRoute,inputSHA256:hash(opioidHtml)});
const accessRoute='v2/research/public-resource-accessibility-2026-12-26.html',accessHtml=read(accessRoute);
documents.push({id:'route:'+accessRoute,title:'Can everyone in Pueblo reach public resources?',url:'/'+accessRoute,collections:['pages','living'],edition:'2026-12-26',editionMeaning:'Dated preliminary research',status:'Historical household and library evidence; current service capacity and independent access testing unverified',recordIds:[],text:text(accessHtml),input:accessRoute,inputSHA256:hash(accessHtml)});
const interopRoute='v2/research/community-resource-interoperability-2026-12-27.html',interopHtml=read(interopRoute);
documents.push({id:'route:'+interopRoute,title:'Connecting Pueblo community resource information',url:'/'+interopRoute,collections:['pages','living'],edition:'2026-12-27',editionMeaning:'Dated preliminary research',status:'Original regional research and resource-data standards; no verified live capacity or data integration',recordIds:[],text:text(interopHtml),input:interopRoute,inputSHA256:hash(interopHtml)});
const nonprofitRoute="v2/research/nonprofit-financial-accountability-2026-12-27.html",nonprofitHtml=read(nonprofitRoute);
documents.push({id:'route:'+nonprofitRoute,title:"Following nonprofit funding from application to public benefit",url:'/'+nonprofitRoute,collections:['pages','living'],edition:'2026-12-27',editionMeaning:'Dated preliminary research',status:"The original November 2026 nonprofit continuity and CSAC research, IRS and federal award records; current awards, payments and service delivery remain unverified.",recordIds:[],text:text(nonprofitHtml),input:nonprofitRoute,inputSHA256:hash(nonprofitHtml)});
const governanceRoute="v2/research/governance-institutional-responsibility-2026-12-27.html",governanceHtml=read(governanceRoute);
documents.push({id:'route:'+governanceRoute,title:"Who is responsible when Pueblo’s community services change?",url:'/'+governanceRoute,collections:['pages','living'],edition:'2026-12-27',editionMeaning:'Dated preliminary research',status:"Original regional continuity and contract research and official local institutional descriptions. Future meeting results, current detailed instruments and implementation unverified.",recordIds:[],text:text(governanceHtml),input:governanceRoute,inputSHA256:hash(governanceHtml)});
const povertyRoute="v2/research/poverty-household-economic-insecurity-2026-12-27.html",povertyHtml=read(povertyRoute);
documents.push({id:'route:'+povertyRoute,title:"Poverty and household economic insecurity in Pueblo",url:'/'+povertyRoute,collections:['pages','living'],edition:'2026-12-27',editionMeaning:'Dated preliminary research',status:"Original December continuity and Follow the Dollar research; historical Census estimates, indexed County values, official assistance pathways. Current individual outcomes unverified.",recordIds:[],text:text(povertyHtml),input:povertyRoute,inputSHA256:hash(povertyHtml)});
const employmentRoute="v2/research/employment-economic-mobility-2026-12-27.html",employmentHtml=read(employmentRoute);
documents.push({id:'route:'+employmentRoute,title:"Employment and economic mobility in Pueblo",url:'/'+employmentRoute,collections:['pages','living'],edition:'2026-12-27',editionMeaning:'Dated preliminary research',status:"Original Advance Pueblo and regional continuity research; October 2026 preliminary BLS unemployment and official workforce center listings. Actual future project outcomes unverified.",recordIds:[],text:text(employmentHtml),input:employmentRoute,inputSHA256:hash(employmentHtml)});
const housingContinuityRoute="v2/research/homelessness-housing-affordability-2026-12-27.html",housingContinuityHtml=read(housingContinuityRoute);
documents.push({id:'route:'+housingContinuityRoute,title:"Homelessness and housing affordability in Pueblo",url:'/'+housingContinuityRoute,collections:['pages','living'],edition:'2026-12-27',editionMeaning:'Dated preliminary research',status:"Original housing pipeline and regional continuity research, indexed historical Census measures and official navigation sources. Current beds, actual completions and individual housing outcomes unverified.",recordIds:[],text:text(housingContinuityHtml),input:housingContinuityRoute,inputSHA256:hash(housingContinuityHtml)});
const foodAccessRoute="v2/research/food-insecurity-nutrition-2026-12-27.html",foodAccessHtml=read(foodAccessRoute);
documents.push({id:'route:'+foodAccessRoute,title:"Food insecurity and nutrition in Pueblo",url:'/'+foodAccessRoute,collections:['pages','living'],edition:'2026-12-27',editionMeaning:'Dated preliminary research',status:"Original food assistance, food-water security and continuity research, USDA household measures and public program sources. Current county prevalence, inventory and unmet demand unverified.",recordIds:[],text:text(foodAccessHtml),input:foodAccessRoute,inputSHA256:hash(foodAccessHtml)});
const substanceAccessRoute="v2/research/substance-use-treatment-accessibility-2026-12-27.html",substanceAccessHtml=read(substanceAccessRoute);
documents.push({id:'route:'+substanceAccessRoute,title:"Substance use treatment accessibility in Pueblo",url:'/'+substanceAccessRoute,collections:['pages','living'],edition:'2026-12-27',editionMeaning:'Dated preliminary research',status:"Original regional continuity and settlement-accountability research, July 2024 community assessment and official navigation sources. Current treatment slots, wait times, individual eligibility and outcomes unverified.",recordIds:[],text:text(substanceAccessHtml),input:substanceAccessRoute,inputSHA256:hash(substanceAccessHtml)});
const mentalInfrastructureRoute="v2/research/mental-health-infrastructure-2026-12-27.html",mentalInfrastructureHtml=read(mentalInfrastructureRoute);
documents.push({id:'route:'+mentalInfrastructureRoute,title:"Mental health infrastructure in Pueblo",url:'/'+mentalInfrastructureRoute,collections:['pages','living'],edition:'2026-12-27',editionMeaning:'Dated preliminary research',status:"Original regional continuity and historical continuum research, July 2024 community assessment and official institutional sources. Current vacancies, wait times, eligibility and outcomes unverified.",recordIds:[],text:text(mentalInfrastructureHtml),input:mentalInfrastructureRoute,inputSHA256:hash(mentalInfrastructureHtml)});
const familyKinshipRoute="v2/research/family-stability-kinship-care-2026-12-27.html",familyKinshipHtml=read(familyKinshipRoute);
documents.push({id:'route:'+familyKinshipRoute,title:"Family stability and kinship care in Pueblo",url:'/'+familyKinshipRoute,collections:['pages','living'],edition:'2026-12-27',editionMeaning:'Dated preliminary research',status:"Original regional continuity and official county, state and local program sources. Individual eligibility, placements, wait times and outcomes unverified.",recordIds:[],text:text(familyKinshipHtml),input:familyKinshipRoute,inputSHA256:hash(familyKinshipHtml)});
const childhoodPreventionRoute="v2/research/childhood-adversity-prevention-2026-12-27.html",childhoodPreventionHtml=read(childhoodPreventionRoute);
documents.push({id:'route:'+childhoodPreventionRoute,title:"Childhood adversity and prevention in Pueblo",url:'/'+childhoodPreventionRoute,collections:['pages','living'],edition:'2026-12-27',editionMeaning:'Dated preliminary research',status:"Original regional continuity, county community health planning and CDC prevention evidence. Local prevalence, individual risk and causal outcomes remain unverified.",recordIds:[],text:text(childhoodPreventionHtml),input:childhoodPreventionRoute,inputSHA256:hash(childhoodPreventionHtml)});
const transportBarriersRoute="v2/research/transportation-barriers-2026-12-27.html",transportBarriersHtml=read(transportBarriersRoute);
documents.push({id:'route:'+transportBarriersRoute,title:"Transportation barriers and essential service access in Pueblo",url:'/'+transportBarriersRoute,collections:['pages','living'],edition:'2026-12-27',editionMeaning:'Dated preliminary research',status:"Original regional continuity and official state, local transit and county aging sources. January 2027 medical-ride transition announced; actual capacity, completed journeys, eligibility and outcomes unverified.",recordIds:[],text:text(transportBarriersHtml),input:transportBarriersRoute,inputSHA256:hash(transportBarriersHtml)});
const healthDisabilityRoute="v2/research/healthcare-disability-access-2026-12-27.html",healthDisabilityHtml=read(healthDisabilityRoute);
documents.push({id:'route:'+healthDisabilityRoute,title:"Healthcare and disability access in Pueblo",url:'/'+healthDisabilityRoute,collections:['pages','living'],edition:'2026-12-27',editionMeaning:'Dated preliminary research',status:"Original regional and pediatric Medicaid continuity work; current official and provider sources. Corrective action reported by provider; independent closure, eligibility and actual services unverified.",recordIds:[],text:text(healthDisabilityHtml),input:healthDisabilityRoute,inputSHA256:hash(healthDisabilityHtml)});
const benefitsGapsRoute="v2/research/public-benefits-eligibility-gaps-2026-12-27.html",benefitsGapsHtml=read(benefitsGapsRoute);
documents.push({id:'route:'+benefitsGapsRoute,title:"Public benefits and eligibility gaps in Pueblo",url:'/'+benefitsGapsRoute,collections:['pages','living'],edition:'2026-12-27',editionMeaning:'Dated preliminary research',status:"Original regional service continuity and current Colorado, CMS and County sources; January–June hold-harmless period for work requirements alone. Other eligibility rules and individual decisions remain with agencies.",recordIds:[],text:text(benefitsGapsHtml),input:benefitsGapsRoute,inputSHA256:hash(benefitsGapsHtml)});
const humanServicesExpenditureRoute="v2/research/human-services-expenditures-2026-12-27.html",humanServicesExpenditureHtml=read(humanServicesExpenditureRoute);
documents.push({id:'route:'+humanServicesExpenditureRoute,title:"City and county human services expenditures in Pueblo",url:'/'+humanServicesExpenditureRoute,collections:['pages','living'],edition:'2026-12-27',editionMeaning:'Dated preliminary research',status:"Official 2027 adopted County Fund 204 budget, dated County program report and City announcement; $53,234,694 expenditure authorization, not actual spending. City final signed allocations, payments and outcomes remain unverified.",recordIds:[],text:text(humanServicesExpenditureHtml),input:humanServicesExpenditureRoute,inputSHA256:hash(humanServicesExpenditureHtml)});
const communityModelsRoute="v2/research/national-international-community-models-2026-12-27.html",communityModelsHtml=read(communityModelsRoute);
documents.push({id:'route:'+communityModelsRoute,title:"National and international community resource models: lessons for Pueblo",url:'/'+communityModelsRoute,collections:['pages','living'],edition:'2026-12-27',editionMeaning:'Dated preliminary research',status:"Official operator service descriptions, original Pueblo continuity and resource interoperability research. Comparative effectiveness, actual local implementation and provider availability remain unverified.",recordIds:[],text:text(communityModelsHtml),input:communityModelsRoute,inputSHA256:hash(communityModelsHtml)});
const communityResilienceRoute="v2/research/long-term-community-resilience-2026-12-27.html",communityResilienceHtml=read(communityResilienceRoute);
documents.push({id:'route:'+communityResilienceRoute,title:"Long-term community resilience and service continuity in Pueblo",url:'/'+communityResilienceRoute,collections:['pages','living'],edition:'2026-12-27',editionMeaning:'Dated preliminary research',status:"Official dated County recovery dashboard, SBA notice and FEMA guidance; reported historical costs and service counts, not current occupancy, final accounting or recovery assurance.",recordIds:[],text:text(communityResilienceHtml),input:communityResilienceRoute,inputSHA256:hash(communityResilienceHtml)});
const preventionEconomicsRoute="v2/research/prevention-crisis-response-economics-2026-12-27.html",preventionEconomicsHtml=read(preventionEconomicsRoute);
documents.push({id:'route:'+preventionEconomicsRoute,title:"Prevention versus crisis-response economics in Pueblo",url:'/'+preventionEconomicsRoute,collections:['pages','living'],edition:'2026-12-27',editionMeaning:'Dated preliminary research',status:"Primary historical NIBS mitigation and HUD Family Options studies, existing Q Pueblo fiscal and wellbeing research; model illustrations are not Pueblo savings or ROI.",recordIds:[],text:text(preventionEconomicsHtml),input:preventionEconomicsRoute,inputSHA256:hash(preventionEconomicsHtml)});
for(const issue of issues)documents.push({id:issue.id,title:issue.title,url:issueURL(issue.slug),collections:['current'],edition:issue.asOf,editionMeaning:'Research edition',status:issue.stateLabel,recordIds:[issue.id],text:issueSearchText(issue),input:'v2/now-2027.json'});
for(const s of subjects)documents.push({id:'subject:'+s.slug,title:s.title,url:subjectURL(s.slug),collections:['subjects'],edition:watch.asOf,editionMeaning:'Guide edition',status:'Educational subject guide',recordIds:['subject:'+s.slug],text:subjectSearchText(s),input:'v2/subjects.v1.json'});
for(const i of historical.issues)documents.push({id:'historical:'+i.id,title:i.title,url:'/v2/record.html?id='+encodeURIComponent('historical:'+i.id),collections:['historical'],edition:i.lastReviewed||null,editionMeaning:'Historical recorded review; not fresh verification',status:i.status,recordIds:['historical:'+i.id],text:[i.domain,i.category,i.geography,...(i.availableSourceUrls||[])].join(' '),input:inv.registers.historical});
for(const i of graph.issues)documents.push({id:'connected:'+i.id,title:i.title,url:'/v2/record.html?id='+encodeURIComponent('connected:'+i.id),collections:['connected'],edition:i.source_date||null,editionMeaning:'Source date, when recorded',status:i.state,recordIds:['connected:'+i.id],text:[i.category,i.needed,...i.edges.map(e=>graph.entities.find(x=>x.id===e.entity_id)?.name||'')].join(' '),input:inv.registers.connected});
for(const e of graph.entities)documents.push({id:'entity:'+e.id,title:e.name,url:'/v2/record.html?id='+encodeURIComponent('entity:'+e.id),collections:['entities'],edition:null,editionMeaning:'Current authority not established by this index',status:e.identity_state,recordIds:['entity:'+e.id],text:e.kind+' '+e.identity_state,input:inv.registers.connected});
for(const doc of documents)if(!doc.inputSHA256)doc.inputSHA256=hash(read(doc.input));
const collectionNames={current:'Current-watch stories',subjects:'Subject guides',curated:'Curated reports',living:'Living research',historical:'Historical issue records',connected:'Connected issue records',entities:'Institutional labels',pages:'Public reading pages'};
const index={schema:'qp.public-library-search.v1',asOf:watch.asOf,scope:'Full-text search of allowlisted public reading pages, plus separately identified issue and entity metadata. Linked PDFs, external websites and private research are not indexed.',countBoundary:'Search entries and collection counts overlap. They are not a unique-investigation total.',collections:Object.entries(collectionNames).map(([id,title])=>({id,title,count:documents.filter(d=>d.collections.includes(id)).length})),documents};
put('v2/library-index.v1.json',JSON.stringify(index)+'\n');
const searchBody='<h1>Ask Q Pueblo</h1>'+p('Ask a question. Q Pueblo looks through its published research and shows the clearest available answer first. Sources and details are optional.')+'<p><a href="/v2/knowledge-explorer.html#discovery-pathways">Discover and browse before researching</a> · <a href="/v2/time-machine.html">Children’s Time Machine</a></p><form id="library-form" role="search" autocomplete="off"><label for="library-query">What would you like to understand?</label><input type="search" id="library-query" name="q" autocomplete="off" maxlength="180" placeholder="Try: Why might my electric bill change?"><details class="advanced-filters"><summary>More search choices</summary><label for="library-collection">Type of information</label><select id="library-collection" name="collection"><option value="">All collections</option>'+index.collections.map(c=>'<option value="'+c.id+'">'+esc(c.title)+' ('+c.count+')</option>').join('')+'</select></details><button type="submit">Find answers</button></form><p id="library-status" role="status">Search loads only public site content. No account is needed.</p><div id="library-results"></div><noscript><p>JavaScript search is unavailable. Browse the complete collections below. All dated issue and subject pages can be read without JavaScript.</p></noscript>'+section('collections','Browse the collections','<ul>'+[['Current-watch stories','/v2/now.html'],['All subject guides','/v2/index.html#explore'],['Curated reports','/reports-static.html'],['Living research','/living-research.html'],['Older issue records','/v2/index.html#pueblo-index'],['Connected issue records','/v2/index.html#pueblo-index'],['People and organizations','/v2/index.html#pueblo-index'],['Complete existing page directory','/site-inventory.html'],['Video and media library','/v2/media-library.html']].map(([t,u])=>'<li>'+a(t,u)+'</li>').join('')+'</ul>'+p('Search Q Pueblo’s published research on local issues, people and institutions. External sources are linked in the research.')+p('Related research may cover the same event or issue.'));
put('v2/library.html',shell('Ask Q Pueblo','Ask a question about Pueblo and see the available research answers.',searchBody,'v2/library.html','<script defer src="/v2/library-search-core.js"></script><script defer src="/v2/library.js"></script>'));
const states=Object.fromEntries([...new Set(cross.rows.map(r=>r.state))].sort().map(s=>[s,cross.rows.filter(r=>r.state===s).length]));
const unresolved=graph.entities.filter(e=>/unresolved|unconfirmed/i.test(e.identity_state));
const missing=historical.issues.filter(i=>!i.availableSourceUrls?.length);
const summary={schema:'qp.archive-reconciliation.v1',asOf:watch.asOf,counts:inv.counts,crosswalkStates:states,unmappedHistoricalSourceRecords:missing.map(i=>i.id),unresolvedEntityLabels:unresolved.map(e=>e.id),boundary:'Coverage audit only. Candidate matches are not approved merges. Institutional labels do not verify a legal entity or current officeholder.'};
put('v2/reconciliation.v1.json',JSON.stringify(summary,null,2)+'\n');
let reconciliation='<h1>Explore Pueblo research records</h1>'+p('Find the original record for an issue, compare related entries, or see which source links are missing. We show older and connected records separately because some describe the same issue. These are research indexes, not verified new findings.')+
'<p><a href="/v2/index.html#pueblo-index">Browse all people, organizations and issues</a> · <a href="/v2/kos/ask.html">Ask Q Pueblo a question</a></p>'+
'<details class="reading-detail"><summary>How many public records are included?</summary><table><caption>Distinct public research collections — counts overlap</caption><thead><tr><th scope="col">Collection</th><th scope="col">Entries</th></tr></thead><tbody>'+
[['Historical issues',historical.issues.length],['Connected issues',graph.issues.length],['Potential relationships to examine',cross.rows.length],['Living research readings',living.rows.length],['Curated reports',canonical.reports.length],['Organization and stakeholder labels',graph.entities.length]]
 .map(([t,n])=>'<tr><th scope="row">'+esc(t)+'</th><td>'+n+'</td></tr>').join('')+'</tbody></table></details>';
const recordLink=(kind,id,title)=>'<a href="/v2/record.html?id='+encodeURIComponent(kind+':'+id)+'">'+esc(title)+'</a>';
const crossLabel=state=>({
 'id-title-match-candidate':'Similar names — not yet confirmed to be the same issue',
 'id-match-scope-review':'Matching reference — scope still needs checking',
 'historical-only':'Appears only in the older list',
 'graph-only':'Appears only in the connected-issues list'
})[state]||'Relationship still being checked';
reconciliation+=section('crosswalk','See how related issues connect',p('This comparison links directly to the available records. Similar titles do not prove they describe the same event or that anyone is responsible.')+
detail('Browse related issue entries ('+cross.rows.length+')','<ul>'+cross.rows.map(r=>{
 const old=r.historicalId&&r.historicalTitle?recordLink('historical',r.historicalId,r.historicalTitle):'No matching older issue in this edition';
 const linked=r.graphId&&r.graphTitle?recordLink('connected',r.graphId,r.graphTitle):'No matching connected issue in this edition';
 return '<li><p><strong>'+esc(crossLabel(r.state))+'</strong></p><p>Older issue: '+old+'</p><p>Connected issue: '+linked+'</p></li>';
}).join('')+'</ul>'));
reconciliation+=section('source-gaps','Where original source links are still missing',p(missing.length+' older issue entries currently lack a mapped clickable original public document. This is a limitation of this index. It does not mean the documents do not exist or that the issue is proven.')+
detail('Browse these issue entries','<ul>'+missing.map(i=>'<li>'+recordLink('historical',i.id,i.title)+'</li>').join('')+'</ul>'));
reconciliation+=section('entities','People, organizations and recorded roles',p('These names appear in a public research directory. Some represent groups rather than a single legally identified organization. A mention does not prove current authority, funding, or responsibility. '+unresolved.length+' entries are specifically flagged as unresolved or unconfirmed.')+
 graph.entities.map(e=>'<article id="'+esc(e.id)+'"><h3>'+recordLink('entity',e.id,e.name)+'</h3>'+p(e.kind+' — '+e.identity_state)+
 (e.source_url?'<p>'+a('See the associated public-source lead',e.source_url)+'</p>':'')+
 '<p>'+a('Open related issues for this name','/v2/record.html?id='+encodeURIComponent('entity:'+e.id))+'</p>'+
 '<details><summary>Technical record identifier</summary>'+p(e.id)+'</details></article>').join(''));
reconciliation+=section('downloads','Original research registers',
 '<details class="reading-detail"><summary>Technical source files and research IDs</summary><ul>'+
 Object.entries(inv.registers).map(([t,u])=>'<li>'+a(t,'/'+u)+'</li>').join('')+'</ul>'+
 p('These files are included for auditability and do not establish current roles or conclusions.')+'</details>');
put('v2/reconciliation.html',shell('Research collections and open gaps','Distinct collection identities, source gaps and institutional identity status.',reconciliation,'v2/reconciliation.html'));
let landing=read('v2/index.html');
if(!landing.includes('id="ask-q-inline"')){
 landing=landing.replace('<div class="search"><label for="subject-search">',
 '<form id="ask-q-inline" class="qp-ask-inline" action="/v2/library.html" method="get" role="search" autocomplete="off"><label for="ask-q-question">Ask Q Pueblo a question</label><div class="qp-ask-inline-row"><input id="ask-q-question" type="search" name="q" autocomplete="off" maxlength="180" placeholder="What would you like to know about Pueblo?"><button type="submit">Get an answer</button></div><p>Q Pueblo uses its published research to explain the evidence. You can ask about any local topic, not just the ten featured issues.</p></form><div class="search"><label for="subject-search">');
}
landing=landing.replace('<strong class="tile-title">Ask Q &amp; Connected KOS Research</strong>','<strong class="tile-title">Questions &amp; Answers</strong>');
landing=landing.replace('<span class="tile-question">How can I research a Pueblo question?</span>','<span class="tile-question">What would you like to know?</span>');
landing=landing.replace('<span class="tile-description">Search Pueblo&#39;s public research, compare dated sources, and follow connected issues. Learn what the records establish, which claims need checking, and where to explore the wider picture.</span>','<span class="tile-description">Ask about Pueblo. Get understandable answers from public information, with sources and details available when you want them.</span>');
landing=landing.replace('<strong>Ask Q &amp; sources:</strong>','<strong>More answers:</strong>');

landing=landing.replaceAll(/\.\/subject\.html\?subject=([a-z-]+)/g,(_,slug)=>subjectURL(slug));
if(!landing.includes('id="full-library"'))landing=landing.replace('<section class="section wrap" id="help">','<section class="section wrap" id="full-library"><h2>Go deeper in the research library</h2><p>Search current stories, earlier reports, historical issues and institutional labels. Dates, separate identities and research gaps stay visible.</p><p><a href="/v2/library.html">Search the full public research library</a> · <a href="/v2/reconciliation.html">See collections and open gaps</a></p></section><section class="section wrap" id="help">');
if(!landing.includes('rel="canonical"'))landing=landing.replace('<title>','<link rel="canonical" href="https://qpueblo.pages.dev/v2/"><link rel="icon" href="/assets/pueblo-mark.webp"><title>');
put('v2/index.html',landing);
let now=read('v2/now.html');
const practicalExamples = {
  "public-trust-transition-2027": [
    "Imagine two public reports list 100 and 90 units for the same project. Before alleging misuse, check whether the reports use different dates or accounting categories.",
    "If the dates and categories match and the gap remains, seek the original ledger and reconciliation. A difference alone does not prove wrongdoing."
  ],
  "regional-jobs-coordination-2027": [
    "A fictional company announces 100 jobs, builds a facility and later fills 60 positions. The announcement and the actual hiring are different milestones.",
    "Compare promised jobs, funded infrastructure, contracts and verified hires. The example is not a claim about any Pueblo employer."
  ],
  "county-budget-2027": [
    "A fictional county expects 100 units of revenue and plans 95 in spending. A 10-unit revenue shortfall would turn the planned 5-unit margin into a 5-unit deficit if costs stay fixed.",
    "A budget is authorization and a plan, not evidence of cash on hand or actual spending."
  ],
  "city-budget-2027": [
    "A city sets aside 20 fictional units for road work but completes only 12 units of work in the period. The remaining 8 may be committed or restricted.",
    "Compare the adopted budget, contract, expenditure and completed project rather than treating authorization as delivery."
  ],
  "energy-rate-2027": [
    "A fictional household paying $100 a month would pay $110 after a flat $10 increase, or $120 more per year if unchanged.",
    "Real bills depend on approved tariffs, usage, fixed charges and the effective date. This is not a predicted Pueblo bill."
  ],
  "medicaid-2027": [
    "Two fictional adults receive different eligibility notices because their circumstances differ. One needs to provide documentation while the other may qualify for an exemption.",
    "Do not infer eligibility from this scenario. Check the individual's official notice and current state guidance; no particular exemption or outcome is asserted."
  ],
  "sheriff-staffing-2027": [
    "A fictional agency schedules 10 positions and can staff only 8. It may face choices about shift coverage, overtime and service priorities.",
    "The actual impact depends on duties, workload and staffing decisions. A warning is not evidence that any particular position was eliminated."
  ],
  "csac-2027": [
    "Three fictional nonprofits request 30 units each and only 60 units are available. Equal awards of 20 units are one option; prioritizing services is another.",
    "Requests are not awards. Compare eligibility, official award criteria, signed agreements and actual payments."
  ],
  "pueblo-west-infrastructure-2027": [
    "A fictional water system supplies 100 units while demand is 90. If supply falls to 80 and demand stays 90, the shortfall is 10.",
    "Storage, conservation, additional supply and costs can change the result; these figures are not Pueblo West data."
  ],
  "ai-records-transition-2027": [
    "A records search returns a fictional old permit after a corrected permit was issued. The old result looks convincing but is no longer current.",
    "Keep the original document date, revision and correction history. Compare the result with the authoritative current record before relying on it."
  ]
};
if (watch.items.some(i=>!practicalExamples[i.slug]) || Object.keys(practicalExamples).length!==watch.items.length) throw Error('Missing or stale practical example: review the Top 10');
const practicalExample = i => '<details class="reading-detail"><summary>Practical example — illustrative, not local evidence</summary>'+p(practicalExamples[i.slug][0])+p(practicalExamples[i.slug][1])+'</details>';

const staticNow=section('featured','Top 10 Pueblo developments',
 p('Ten featured examples from our published research. Ask Q Pueblo about these or any other topic; the full research library is not limited to this list.')+
 '<div class="change-grid">'+watch.items.map((i,n)=>'<article class="change-card answer-card" id="issue-'+esc(i.slug)+'"><p class="eyeline">Topic '+(n+1)+' · '+esc(i.category)+'</p><h2>'+esc(i.title)+'</h2>'+
 '<h3 class="answer-eyebrow">The answer</h3>'+p(i.publicAnswer?.answer||i.lead)+
 '<h3 class="answer-eyebrow">Why it matters</h3>'+p(i.publicAnswer?.impact||'The local impact is not yet established.')+
 (i.researchRoute?'<p>'+a('Read the full story and research',i.researchRoute)+'</p>':'')+
 '<p class="answer-date">Research updated: '+esc(i.asOf)+' · '+esc(i.stateLabel)+' · '+i.sources.length+' listed sources'+(i.reviewDue?' · Evidence review due: '+esc(i.reviewDue):'')+'</p>'+
 practicalExample(i)+
 '<details class="reading-detail"><summary>Show the evidence and sources</summary>'+
 '<h3>What the records establish</h3>'+ul(i.publicAnswer?.facts||[])+
 '<h3>What is still unknown</h3>'+p(i.publicAnswer?.unknown||'The final outcome is not established by these records.')+
 '<h3>Original public sources</h3><ol>'+i.sources.map(src=>'<li>'+a(src.title,src.url)+' — '+esc(src.publisher)+'</li>').join('')+'</ol>'+
 p('This answer reflects the dated public source edition, not a live recheck or a decision on disputed allegations.')+
 '</details></article>').join('')+'</div>'+
 '<p>'+a('Council Watch: November 23 decisions, R5 and R8','/v2/council-watch-2026-11-23.html')+'</p>'+
 '<p>'+a('Community signals: November 23 council meeting and public discussion coverage','/v2/civic-signals.html')+'</p>'+
 "<details class=\"reading-detail\" id=\"now-local-research\"><summary>Other local projects and learning</summary><ul><li id=\"now-wildfire-resilience\"><a href=\"/v2/rye-mountain-park.html\">Rye Mountain Park wildfire mitigation</a> — additional development, county-reported completion; final acceptance and costs unverified.</li><li id=\"ll-current-infrastructure\"><a href=\"/v2/ll-infrastructure-financing.html\">Infrastructure financing: lessons from other Colorado cities</a> · <a href=\"/pueblo-boulevard-pura-repayment.html\">Earlier Pueblo findings</a></li><li><a href=\"/v2/research/south-pueblo-traffic-2026.html\">South Pueblo traffic and funding</a></li></ul></details>"+
 '<p>'+a('Ask Q Pueblo any other question','/v2/library.html')+'</p>');
now=now.replace(/<div id="now-root" aria-live="off">[\s\S]*?<\/div><\/main>/,'<div id="now-root" aria-live="off">'+staticNow+'</div></main>');
put('v2/now.html',now);
// Register the hand-authored civic guide as a controlled public route.
put('v2/council-watch-2026-11-23.html',read('v2/council-watch-2026-11-23.html'));
put('v2/civic-signals.html',read('v2/civic-signals.html'));
put('v2/media-library.html',read('v2/media-library.html'));
put('v2/community-resources.html',read('v2/community-resources.html'));
put('v2/regional-pulse-2026-11-27.html',read('v2/regional-pulse-2026-11-27.html'));
put('v2/research/project-falcon-2026-11-24.html',read('v2/research/project-falcon-2026-11-24.html'));
put('v2/research/municipal-jail-2026-11-24.html',read('v2/research/municipal-jail-2026-11-24.html'));
put('v2/research/data-centers-2026-11-30.html',read('v2/research/data-centers-2026-11-30.html'));
// The Aspen Acres investigation is a standalone historical feature, not a subject entrance.
put('v2/research/aspen-acres.html',read('v2/research/aspen-acres.html'));
// Register the public community directory, distinct from the research subject tile set.
put('v2/community-life.html',read('v2/community-life.html'));
put(creativeRoute,read(creativeRoute));
put(creativeResearchRoute,read(creativeResearchRoute));
put('v2/public-trust.html',read('v2/public-trust.html'));
put('v2/es.html',read('v2/es.html'));
put('v2/research/public-technology-observatory-2026-12-05.html',read('v2/research/public-technology-observatory-2026-12-05.html'));
put(opioidRoute,opioidHtml);
put(accessRoute,accessHtml);
put(interopRoute,interopHtml);
put(nonprofitRoute,nonprofitHtml);
put(governanceRoute,governanceHtml);
put(povertyRoute,povertyHtml);
put(employmentRoute,employmentHtml);
put(housingContinuityRoute,housingContinuityHtml);
put(foodAccessRoute,foodAccessHtml);
put(substanceAccessRoute,substanceAccessHtml);
put(mentalInfrastructureRoute,mentalInfrastructureHtml);
put(familyKinshipRoute,familyKinshipHtml);
put(childhoodPreventionRoute,childhoodPreventionHtml);
put(transportBarriersRoute,transportBarriersHtml);
put(healthDisabilityRoute,healthDisabilityHtml);
put(benefitsGapsRoute,benefitsGapsHtml);
put(humanServicesExpenditureRoute,humanServicesExpenditureHtml);
put(communityModelsRoute,communityModelsHtml);
put(communityResilienceRoute,communityResilienceHtml);
put(preventionEconomicsRoute,preventionEconomicsHtml);
// Include every generated read in the sitemap without altering legacy entries.
let sitemap=read('sitemap.xml').replace(/<url><loc>https:\/\/qpueblo\.pages\.dev\/v2[^<]*<\/loc>(?:<lastmod>[^<]*<\/lastmod>)?<\/url>\s*/g,'');
const southPueblo={route:'v2/research/south-pueblo-traffic-2026.html',lastmod:load('v2/data/qp-south-pueblo-traffic-2026-11-23.json').effective_as_of};
if(!fs.existsSync(path.join(root,southPueblo.route)))throw Error('Missing declared South Pueblo case');
sitemap=sitemap.replace('</urlset>',[...outputs.keys()].filter(p=>p.endsWith('.html')).map(route=>'<url><loc>https://qpueblo.pages.dev/'+route+'</loc><lastmod>'+((route===creativeRoute||route===creativeResearchRoute||route==='v2/community-life.html')?'2026-12-28':(route==='v2/media-library.html'||route===spanishRoute||route===interopRoute||route==='v2/community-resources.html'||route===nonprofitRoute||route===governanceRoute||route===povertyRoute||route===employmentRoute||route===housingContinuityRoute||route===foodAccessRoute||route===substanceAccessRoute||route===mentalInfrastructureRoute||route===familyKinshipRoute||route===childhoodPreventionRoute||route===transportBarriersRoute||route===healthDisabilityRoute||route===benefitsGapsRoute||route===humanServicesExpenditureRoute||route===communityModelsRoute||route===communityResilienceRoute||route===preventionEconomicsRoute)?'2026-12-27':(route===opioidRoute||route===accessRoute)?'2026-12-26':route==='v2/public-trust.html'?'2026-12-07':route==='v2/research/public-technology-observatory-2026-12-05.html'?'2026-12-05':route==='v2/community-life.html'?'2026-12-03':route==='v2/regional-pulse-2026-11-27.html'?'2026-11-27':route==='v2/research/aspen-acres.html'?'2026-11-25':route==='v2/council-watch-2026-11-23.html'||route==='v2/research/project-falcon-2026-11-24.html'||route==='v2/research/municipal-jail-2026-11-24.html'?'2026-11-24':watch.asOf)+'</lastmod></url>').concat('<url><loc>https://qpueblo.pages.dev/'+southPueblo.route+'</loc><lastmod>'+southPueblo.lastmod+'</lastmod></url>').concat('<url><loc>https://qpueblo.pages.dev/v2/research/pueblo-living-heritage-2026-12-03.html</loc><lastmod>2026-12-03</lastmod></url>').join('\n')+'\n</urlset>');
put('sitemap.xml',sitemap);
const manifest={schema:'qp.v2.publication-build.v1',asOf:watch.asOf,automaticPublication:false,humanEditorialApproval:'PENDING',engineeringBuild:'STATIC_REVIEW_CANDIDATE',generatedReadingPages:subjects.length,topTenSummaries:issues.length,searchEntries:documents.length,counts:inv.counts,collectionBoundary:index.countBoundary,generatedFiles:[...outputs].filter(([p])=>p!=='sitemap.xml').map(([file,content])=>({file,sha256:hash(content)}))};
put('v2/publication-build.v1.json',JSON.stringify(manifest,null,2)+'\n');
let failures=0;
for(const [file,content] of outputs){
 if(process.argv.includes('--check')){if(!fs.existsSync(path.join(root,file))||read(file)!==content){console.error('STALE '+file);failures++;}}
 else{fs.mkdirSync(path.dirname(path.join(root,file)),{recursive:true});fs.writeFileSync(path.join(root,file),content);}
}
console.log(JSON.stringify({generated:outputs.size,readingPages:manifest.generatedReadingPages,searchEntries:documents.length,stale:failures}));
if(failures)process.exitCode=1;
