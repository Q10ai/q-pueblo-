// Publish existing PUBLIC research without substituting generated conclusions.
// Run inside the clean release builder; no network, private archive, or live decision.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {applySourceReview,sourceReviews,eia861Replay} from './project-source-review.mjs';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const decode=s=>String(s).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,(raw,k)=>{
 const dict={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',mdash:'—',ndash:'–',ldquo:'“',rdquo:'”',lsquo:'‘',rsquo:'’',hellip:'…',bull:'•',times:'×',le:'≤',ge:'≥'};
 if(dict[k.toLowerCase()])return dict[k.toLowerCase()];
 let n=k[0]==='#'?(k[1].toLowerCase()==='x'?parseInt(k.slice(2),16):parseInt(k.slice(1),10)):0;
 return n>31&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):raw;
});
const sha=s=>createHash('sha256').update(s).digest('hex');
const date=s=>String(s||'').match(/\d{4}-\d{2}-\d{2}/)?.[0]||'Earlier public edition; exact date in text';
const clean=s=>decode(String(s).replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim();
const readJSON=(root,p)=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const privatePattern=/-----BEGIN (?:RSA |EC |DSA |OPENSSH |ENCRYPTED )?PRIVATE KEY-----|\bgh[pousr]_[A-Za-z0-9]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{35,}\b|\b(?:AKIA|ASIA)[A-Z0-9]{16}\b|\bsk-proj-[A-Za-z0-9_-]{40,}\b|(?:sandbox:\/mnt\/data\/|file:\/\/\/|\/workspace\/scratch\/|\/home\/oai\/share\/)|\bQ10ai\b|\bq10-core\b|\bq10agi@gmail\.com\b/i;
function publicURL(raw){
 try{const u=new URL(decode(raw));if(u.protocol!=='https:'||u.username||u.password||/^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(u.hostname)||/\.(local|internal)$/i.test(u.hostname)||[...u.searchParams.keys()].some(k=>/^(token|key|api_key|secret|signature|password|access_token|sig|auth)$/i.test(k)))return null;return u.href;}catch{return null;}
}
function historicalText(source){
 let raw=source.match(/<main\b[^>]*>([\s\S]*?)<\/main\s*>/i)?.[1];
 assert(raw,'Earlier source must have identifiable main content');
 raw=raw.replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style|noscript|template|svg|iframe|object|embed|form|button|select|textarea|canvas|video|audio|nav|header|footer)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,' ').replace(/<input\b[^>]*>/gi,' ');
 // Maintain the reading order of the source. Details are intentionally expanded in text.
 const body=decode(raw.replace(/<\/(?:td|th)>/gi,' | ').replace(/<\/?(?:h[1-6]|p|li|section|article|div|tr|blockquote|details|summary|figure|figcaption|br|hr)\b[^>]*>/gi,'\n').replace(/<[^>]*>/g,' '))
  .split(/\n+/).map(s=>s.replace(/[ \t\r\f\v]+/g,' ').trim()).filter(Boolean).join('\n\n');
 assert(body.length>=100&&body.length<=400000,'Substantive bounded historical text required');
 const sources=[...new Set([...raw.matchAll(/<a\b[^>]*\bhref\s*=\s*["']([^"']+)["']/gi)].map(m=>publicURL(m[1])).filter(Boolean))].map(url=>({title:url,url}));
 // Quote the source's own lead. A first paragraph is not a newly verified finding.
 const explicit=raw.match(/<p\b[^>]*class=["'][^"']*(?:qp-nov-lead|story-intro)[^"']*["'][^>]*>([\s\S]*?)<\/p>/i)?.[1];
 const all=[...raw.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m=>clean(m[1]));
 const substantive=all.filter(s=>s.length>=100&&!/^(?:Independent|Evidence boundary|Q Pueblo working paper|Living research|Publication status|Print this page|Read the|Source edition|Earlier public edition)/i.test(s));
 const lead=explicit?clean(explicit):(substantive[0]||all.find(s=>s.length>=60)||body.slice(0,400));
 return {body,lead,sources};
}
const label=k=>k.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[-_]/g,' ').replace(/^./,c=>c.toUpperCase());
function structuredText(o,depth=0){
 return Object.entries(o).map(([k,v])=>{
  if(v==null)return label(k)+': Not recorded';
  if(Array.isArray(v)){
   if(!v.length)return label(k)+': None recorded';
   return label(k)+':\n'+v.map(x=>typeof x==='object'&&x!==null?structuredText(x,depth+1):'• '+String(x)).join('\n\n');
  }
  return typeof v==='object'?label(k)+':\n'+structuredText(v,depth+1):label(k)+': '+String(v);
 }).join('\n\n');
}
// Explicit editorial navigation crosswalk. Topic numbers reference the versioned subject
// registry, and are verified against the exact on-page heading. No causal links implied.
const canon={
 'budget-2026':['money:1','governance:1'],
 'half-cent-2026':['money:8','economy:9'],
 'csac-2027':['money:3','help:4','social:3'],
 'county-priorities-2026':['governance:2','infrastructure:6'],
 'city-mill-levy-2026':['money:2','housing:2'],
 'permits-jurisdiction':['housing:4','governance:3','places:6','infrastructure:7'],
 'wastewater-2026':['water:6','healthcare:3','environment:4','infrastructure:4'],
 'housing-pipeline':['housing:4','economy:8'],
 'aspen-recovery':['environment:3','safety:5','help:2','history:4'],
 'lime-road-costs':['infrastructure:1','economy:8','money:4'],
 'water-budget-evidence':['water:5','money:1'],
 'records-request':['governance:5','law:3','media:3'],
 'pueblo-flood-history':['history:4','infrastructure:4','culture:1'],
 'pueblo-boulevard-agenda':['infrastructure:1','money:4','economy:8'],
 'county-budget-2027':['money:1','governance:2'],
 'food-assistance':['help:1','social:4','agriculture:4'],
 'd60-preschool-2026':['education:1','social:3'],
 'aspen-recovery-costs':['money:3','environment:3','safety:5']
};
const living={
 'county-fiscal':['money:1','governance:2'], 'civic-finance':['money:5','governance:5'],
 'council-attorney':['money:7','law:5','governance:1'], 'nonprofit':['money:3','help:4','social:3'],
 'pura':['money:4','infrastructure:1','economy:9'], 'municipal-jail':['safety:3','money:5','law:8'],
 'preparedness':['safety:5'], 'energy-rates':['energy:3','money:2'], 'energy-governance':['energy:3','governance:3'],
 'economic-development':['economy:7','money:8','governance:11'], 'tract-367':['economy:8','places:2','housing:4'],
 'transparency':['governance:5','media:3'], 'entity-observatory':['governance:3','kos:3'],
 'community-input':['governance:4','solutions:1'], 'air-service':['infrastructure:2','economy:3'],
 'museums':['culture:1','history:6','recreation:6'], 'ai':['ai:1','education:4','ai-rights:2'],
 'mountain-park':['environment:5','recreation:3'], 'county-fiscal-20261118':['money:1'],
 'jail-lifecycle':['safety:3','money:5','infrastructure:6'], 'municipal-enforcement-20261118':['safety:3','law:8'],
 'sheriff-workforce':['safety:1','economy:5'], 'school-safety':['education:2','safety:1'],
 'tif-accountability':['economy:9','money:8'], 'north-elizabeth':['infrastructure:1','housing:5'],
 'aspen-five-year':['environment:3','history:4','housing:6'], 'burn-scar':['environment:3','water:6'],
 'regional-shock':['safety:5','solutions:5','kos:7'], 'spill-infrastructure':['infrastructure:4','water:6'],
 'wastewater-health':['healthcare:3','water:6','environment:4'], 'water-drought':['water:4','environment:6','agriculture:6'],
 'water-users':['water:2','agriculture:3','economy:8'], 'community-signals-18':['media:5','governance:7'],
 'year-end-county':['money:1'], 'year-end-sheriff':['safety:1'], 'year-end-jail':['safety:3'],
 'year-end-offenses':['safety:2','law:8'], 'year-end-sheriff-transition':['governance:9','safety:1'],
 'year-end-city-budget':['money:1'], 'year-end-ai':['ai-rights:2','ai:9'], 'year-end-leap':['solutions:2','kos:5'],
 'desert-hawk':['money:5','water:5'], 'county-budget-explanation':['money:1'],
 'county-public-safety':['safety:1','education:2'], 'transition-2027':['governance:9','state-federal:6'],
 'county-financial-transparency':['governance:5','money:5'], 'commissioner-compensation':['governance:2','economy:5'],
 'county-audit':['money:7','governance:5'], 'county-financial-review':['money:1','money:5'],
 'county-pension':['money:5','economy:5'], 'regional-fragmentation':['governance:12','ai:7','kos:7'],
 'compatible-packets':['ai:7','kos:2','media:3'], 'regional-leap':['solutions:2','ai:8','kos:5']
};
const authored={
 'paper:budget-evidence-2026-11-28':['money:1','money:5'],
 'paper:creative-pueblo-2026-12-28':['culture:3','culture:4','culture:6','recreation:6','money:3','money:4','money:6','economy:4'],
 'paper:council-dec28-2026':['governance:1','governance:3','governance:4','governance:5','governance:11','money:1','money:4','money:5','money:8','economy:9','housing:4','infrastructure:1','infrastructure:2','safety:6','social:3'],
 'paper:follow-dollar-2026-12-22':['economy:7','economy:9','economy:10','economy:11','economy:12','money:4','money:5','money:8'],
 'paper:human-creativity-ai-2026-12-21':['ai:1','ai:2','ai:9'],
 'paper:county-money-ledger-2026-12-05':['money:1','money:5','money:7','governance:2','governance:5','governance:12'],
 'paper:advance-pueblo-2026-12-03':['economy:7','economy:9','economy:10','economy:11','economy:12','money:4','money:5','money:8','governance:5','governance:8','governance:11','law:5','law:7'],
 'paper:pueblo-living-heritage-2026-12-03':['history:1','history:2','history:3','history:4','history:5','history:6','culture:1','culture:4','culture:5','places:1','places:4','agriculture:2','agriculture:3','economy:2','education:6','kos:2','kos:4','ai-rights:1'],
 'paper:universal-ai-safety-2026-12-03':['ai-rights:1','ai-rights:2','ai-rights:3','ai-rights:5','ai-rights:6','ai:2','ai:3','ai:5','ai:8','education:6','safety:5','help:3','kos:2','solutions:6'],
 'paper:regional-service-continuity-2026-12-01':['help:1','help:2','help:3','money:1','money:4','money:5','money:7','governance:5','governance:12','economy:1','education:1','education:4','safety:5','infrastructure:2','ai-rights:1','solutions:2'],
 'paper:regional-drones-2026-12-01':['safety:1','safety:5','safety:6','ai:2','ai:5','ai-rights:1','ai-rights:2','money:1','money:4','money:5','money:9','agriculture:2','agriculture:3','agriculture:6','water:4','environment:2','environment:3','education:4','economy:2','economy:3','infrastructure:2','infrastructure:6'],
 'paper:pueblo-west-finance-october-2026':["money:1","money:5","water:5","governance:12"],
 'paper:regional-fiscal-2026-11-30':["money:1","money:5","money:7","governance:2","governance:12"],
 'paper:technology-independence-2026-11-30':["ai:8","ai-rights:1","ai-rights:6","money:4","money:9","infrastructure:5"],
 'paper:sap-pueblo-2026-11-30':["economy:2","ai:8","money:9","infrastructure:5"],
 'paper:data-centers-2026-11-30':["economy:7","economy:8","water:2","energy:4","infrastructure:7","money:8","governance:4"],
 'paper:ecoasis-2026-11-30':["agriculture:2","agriculture:3","agriculture:5","economy:7","economy:8","energy:4","water:2","infrastructure:7"],
 'paper:regional-resource-economy-2026-11-30':["economy:7","economy:8","economy:9","water:2","energy:4","infrastructure:8","money:8"],
 'paper:cccap-pueblo-2026-11-30':["education:1","social:3","money:3","economy:1"],
 'paper:mycolorado-cybersecurity-2026-11-30':["ai-rights:1","ai-rights:5","ai:3","governance:5"],
 'paper:pura-finance-2026-11-30':["money:5","money:8","governance:4","governance:5","economy:9"],
 'paper:pueblo-public-asset-accountability-2026-11-30':['money:1','money:5','governance:2','governance:5','governance:12','water:5','economy:9'],
 'paper:pueblo-economic-heritage-2026-11-30':['history:3','history:6','economy:2','economy:3','economy:6','economy:7','economy:9','economy:10','economy:12','money:4','money:5','money:8','governance:10','governance:11'],
 'paper:public-records-access-2026-11-30':['governance:5','governance:7','law:3','media:3','media:5','history:6','kos:1'],
 'paper:rrr-answer-first-2026-11-28':['kos:1','kos:2','kos:4','kos:5','kos:6','solutions:6','ai-rights:2','education:6'],
 'paper:regional-intelligence-completion-2026-11-28':['money:1','governance:5','economy:7','kos:5','solutions:2'],
 'paper:regional-information-infrastructure':['ai:7','ai:8','ai:9','governance:5','education:6','history:6','kos:2','kos:4','kos:7','kos:8','media:1','media:3','media:4','media:5','media:6'],
 'paper:regional-information-sovereignty':['ai:7','ai:8','ai:9','governance:5','education:6','kos:2','kos:4','kos:7','kos:8','media:1','media:3','media:4','media:5','media:6'],
 'paper:library-ai-governed-intelligence':['ai:2','ai:3','ai:4','ai:5','ai:7','ai:8','ai:9','ai-rights:1','ai-rights:2','ai-rights:3','ai-rights:5','ai-rights:6','education:6','governance:5','governance:7','governance:10','kos:2','kos:4','kos:5','solutions:6'],
 'paper:food-water-security-2026':['agriculture:2','agriculture:3','agriculture:4','agriculture:5','water:2','water:4','money:4','economy:10','help:1','safety:5','healthcare:3','infrastructure:6'],
 'paper:county-budget-recovery-2026':['money:1','governance:2'],
 'paper:black-hills-energy-2026-12-04':['energy:3','energy:4','energy:6','money:2','governance:3','infrastructure:7','economy:7'],
 'paper:dignity-after-death-2026-12-04':['law:3','law:8','safety:3','governance:2','governance:5','money:5','healthcare:5','help:3','kos:4'],
 'paper:county-fiscal-workforce-2026-12-04':['money:1','money:5','governance:2','safety:3','law:8'],
 'paper:project-falcon-2026-11-24':['economy:9','money:8','infrastructure:7'],
 'paper:project-falcon-2026-12-08':['economy:9','money:8','infrastructure:7'],
 'paper:municipal-jail-2026-11-24':['safety:3','law:8','money:5','governance:2','governance:10','healthcare:5','social:3','ai-rights:1'],
 'paper:pueblo-production-falcon-2026':['economy:2','economy:6','agriculture:4'],
 'paper:atlas-visual-intelligence-2026-11-24':['places:4','ai:4','kos:3'],
 'paper:civic-learning-empowerment-2026':['education:6','solutions:6','ai-rights:2','kos:1'],
 'paper:aspen-acres':['environment:3','history:4','safety:5','housing:6','places:3'],
 'paper:pueblo-airport-hangar-2026-11-26':['infrastructure:2','infrastructure:6','money:7','governance:4','law:5','economy:11'],
 'paper:pediatric-medicaid-continuity-2026-12-01':['healthcare:2','healthcare:5','healthcare:6','help:3','help:4','help:5','social:3','social:6','money:3','governance:4'],
 'paper:regional-resilience-2026-12-01':['housing:5','environment:3','environment:4','environment:6','water:4','infrastructure:6','governance:3','places:4','ai:4','solutions:6'],
 'paper:contracts-public-assets':['infrastructure:2','infrastructure:6','money:4','money:5','money:7','governance:10','governance:11','law:5','economy:9']
};
const aspenSubjects={
 research:['history:4'],money:['money:3'],cascade:['safety:5','solutions:5'],households:['help:1','housing:6'],
 people:['social:3','healthcare:5','help:5'],animals:['agriculture:2'],environment:['environment:3','water:6','infrastructure:1'],
 information:['media:5','ai:7'],ai:['ai:7','kos:4'],business:['economy:4'],stories:['history:6'],
 governance:['governance:5'],products:['solutions:2','ai:8'],learning:['education:6']
};
// Recovered public editions, not new factual verification. Explicit subtopic mappings.
const supplemental=[
 ['ai-education','AI in Education','Pueblo has documented educational AI initiatives',['education:3','education:5','ai:4','ai-rights:3']],
 ['ai-learn','AI, QIFY and the Future: Learning Center','AI produces model outputs',['ai:2','ai:5','ai:3','education:6','ai-rights:3']],
 ['ai-citizen-learning','AI Education for Everyone','Follow school rules',['education:6','ai:5','social:6']],
 ['ai-readiness','Is Pueblo ready for the AI era?',"Pueblo County's emergency management office",['ai:6','ai:2','energy:5']],
 ['ai-world','AI and Our World','Ask who authorizes a system',['ai-rights:4','ai-rights:1','ai:6','state-federal:1']],
 ['culture-learning','Learn Pueblo through its culture','Earlier research traces the Leonardo funding proposal',['culture:1','culture:5','solutions:3','solutions:4']],
 ['museums-culture','Pueblo Museums and Culture: regional institutions and public value',"Pueblo is facing two connected decisions",['culture:1','culture:3','culture:4','culture:5','culture:6','infrastructure:3']],
 ['learn-pueblo','Learn Pueblo: regional history, people and landscape',"Pueblo's history did not begin",['history:1','history:2','history:3','history:5','places:1','environment:2']],
 ['regional-assurance','Regional resilience and knowledge center','Distinguish ordinances',['law:1','law:2','law:4','housing:3','housing:1','safety:4']],
 ['report-black-hills-rate-case-2026','Black Hills Energy: rate case and household affordability','The proposed rate change is not approved',['energy:6','energy:3']],
 ['surveillance-accountability','Surveillance in Pueblo: technology, costs and oversight','The records describe more than one technology arrangement',['safety:6','ai-rights:1','law:2','governance:10']],
 ['water-security','Water: rights, drought and infrastructure','Understand your own utility',['water:1','water:3','water:4']],
 ['digital-twins','Digital Twins: real systems, models and feedback','A digital twin represents a real asset',['ai:2','ai:6','places:4']],
 ['who-governs','Who governs? Offices and responsibilities','Find the people serving in public and professional roles',['governance:6','state-federal:5']],
 ['creative-future','Pueblo Marketing and Creative Suite','Concept roadmap',['economy:10','culture:6']],
 ['resilience','Regional resilience and future readiness','From the 2026 Aspen Acres fire',['state-federal:3','state-federal:4','social:2','energy:5']]
];
const caseTargets={
 'case-fiber':['infrastructure:5','media:4','ai:3'],
 'case-library-ai':['ai-rights:1','education:6','ai:4'],
 'case-library-finance':['money:1','infrastructure:3'],
 'case-rail':['infrastructure:2','history:3'],
 'case-rail-fire':['environment:1','environment:4'],
 'case-school-governance':['education:2','governance:3'],
 'case-trail':['recreation:5','infrastructure:1'],
 'case-wastewater':['water:6','healthcare:3']
};
// Exact existing article headings, not newly written research. Keep source text and links.
const chapterTargets=[
 ['learn-pueblo','Before the trading post','indigenous-history',['history:1']],
 ['learn-pueblo','1842–1854 • El Pueblo','trading-post',['history:2']],
 ['learn-pueblo','Four towns become Pueblo','four-towns',['history:2','places:1']],
 ['learn-pueblo','1872 • Railroads and the State Fair','rail-state-fair',['history:3','culture:6']],
 ['learn-pueblo','Industry, migration and workers','industry-labor',['history:3','economy:5']],
 ['learn-pueblo','Workers and families','workers-families',['history:5']],
 ['learn-pueblo','Historic neighborhoods and homes','historic-neighborhoods',['places:1','history:5']],
 ['learn-pueblo','River and wetland habitats','wetland-habitats',['environment:2','water:1']],
 ['learn-pueblo','Prairie and pollinators','prairie-pollinators',['environment:2','agriculture:6']],
 ['museums-culture','Chile & Frijoles Festival','chile-festival',['agriculture:1','culture:6']],
 ['museums-culture','Colorado State Fair & Fiesta Day','state-fair',['culture:4','culture:6']],
 ['museums-culture','Pueblo Municipal Band','municipal-band',['culture:3']],
 ['museums-culture','Slovenian heritage and Saint Mary\'s Slovenian Society','slovenian-heritage',['culture:2','culture:4']],
 ['museums-culture','Buell Children’s Museum','children-museum',['recreation:1','culture:1']],
 ['museums-culture','Nature & Wildlife Discovery Center (related science asset)','nature-center',['recreation:5','environment:2']],
 ['ai-learn','AI in healthcare','ai-healthcare',['healthcare:1','ai:2']],
 ['ai-learn','College and career learners','college-careers',['education:3','ai:5']],
 ['ai-learn','Families and children','ai-families',['ai-rights:3','education:6']],
 ['ai-learn','AI infrastructure, energy and water','ai-infrastructure',['energy:4','infrastructure:8']]
];

export function projectKnowledge({sourceRoot,stageRoot,read,write,additionalAuthoredPapers=[]}){
 const canonical=readJSON(sourceRoot,'data/qp-current-reports.json'),earlier=readJSON(sourceRoot,'data/qp-living-research-discovery-2026-11-19.json');
 const subjects=readJSON(sourceRoot,'v2/subjects.v1.json').subjects;
 const topicMap=new Map();
 const paths=new Map();
 for(const subject of subjects){
  const file='v2/kos/'+subject.slug+'.html';
  const html=read(file);
  const articles=[...html.matchAll(/<article id="(topic-[^"]+)" class="kos-topic-panel"><h3>([\s\S]*?)<\/h3>/g)];
  assert.equal(articles.length,subject.subtopics.length,'Subtopic count changed: '+subject.slug);
  articles.forEach((m,i)=>{assert.equal(clean(m[2]),subject.subtopics[i],'Subtopic title changed: '+subject.slug);topicMap.set(subject.slug+':'+(i+1),{file,anchor:m[1],title:subject.subtopics[i]});});
  paths.set(subject.slug,file);
 }
 assert.equal(canonical.reports.length,Object.keys(canon).length,'Review new canonical reports before mapping');
 assert.equal(earlier.rows.length,Object.keys(living).length,'Review new historical editions before mapping');
 const editions=[],all=[],receipts=[];
 function register({id,title,summary,body,status,edition,sourcePath,sourceHash,refs,targets,kind,originalRoute}){
  assert(targets?.length&&targets.every(t=>topicMap.has(t)),'Missing reviewed subject crosswalk: '+id);
  const primary=topicMap.get(targets[0]);
  const safeID=id.replace(/^paper:/,'');
  const anchor='knowledge-'+safeID;
  const url='/'+primary.file+'#'+anchor;
  const download='/v2/research/knowledge-editions/'+safeID+'.txt';
  const text=title+'\n\nQ Pueblo — preserved public research edition\nOriginal edition: '+edition+'\n'+status+'\n\n'+body+'\n\nOriginal reading: https://qpueblo.pages.dev'+originalRoute+'\n\nOriginal public references (not rechecked):\n'+refs.map(x=>x.title+' — '+x.url).join('\n')+'\n';
  assert(!privatePattern.test(text),'Restricted material in edition; review privately');
  const originalRecord={id,title,url,download,edition:date(edition),editionMeaning:'Original dated public research; migrated for reading, not freshly verified',status,collections:['living','curated','pages'],abstract:summary,keywords:title+' '+targets.map(t=>topicMap.get(t).title).join(' '),text,sources:refs,originalRoute,sourceKind:kind};
  const record=applySourceReview(originalRecord);
  assert(!privatePattern.test(record.text)&&record.sources.every(x=>publicURL(x.url)),'Invalid reviewed public source '+id);
  write(download.slice(1),record.text);
  editions.push(record);all.push({record,targets,primary:true});
  receipts.push({id,kind,originalRoute,sourcePath,sourceSha256:sourceHash,publicTextSha256:sha(record.text),...(record.sourceReviewDate?{originalPublicTextSha256:sha(text),originalAbstractSha256:sha(summary),sourceReviewDate:record.sourceReviewDate}:{}),bodyCharacters:body.length,targets,edition});
 }
 for(const r of canonical.reports){
  const originalRoute='/report-'+r.slug+'.html';
  assert(fs.existsSync(path.join(stageRoot,originalRoute.slice(1))),'Missing original canonical public route '+r.slug);
  const refs=(r.sources||[]).map(s=>({title:s.title,url:publicURL(s.url)})).filter(s=>s.url);
  assert(typeof r.summary==='string'&&r.summary.length>80&&refs.length,'Incomplete structured record '+r.slug);
  register({id:'paper:canonical-'+r.slug,title:r.title,summary:r.summary,body:structuredText(r),status:'Original source-attributed explanatory analysis, '+r.date+'; '+r.review+' Original review dates remain; not a new verification.',edition:r.date,sourcePath:'data/qp-current-reports.json#'+r.id,sourceHash:sha(JSON.stringify(r)),refs,targets:canon[r.slug],kind:'canonical-structured-report',originalRoute});
 }
 for(const r of earlier.rows){
  assert(/^(?:research\/)?[a-z0-9][a-z0-9_.-]+\.html$/.test(r.route),'Invalid original report route');
  assert(fs.existsSync(path.join(stageRoot,r.route)),'Missing historical migration '+r.route);
  const source=fs.readFileSync(path.join(sourceRoot,r.route),'utf8'),x=historicalText(source);
  register({id:'paper:living-'+r.id,title:r.title,summary:x.lead,body:x.body,status:'Earlier public living research text; '+r.edition+'. '+(r.review||r.status||'Original limitations remain in the text.')+' Original forms, scripts and dynamic tools are not restored by this text migration. Not reverified.',edition:r.edition||earlier.asOf,sourcePath:r.route,sourceHash:sha(source),refs:x.sources,targets:living[r.id],kind:'living-public-text',originalRoute:'/'+r.route});
 }
 // Verify the earlier Qified collection is already represented by its canonical successors.
 const qified=readJSON(sourceRoot,'data/q-pueblo-qified-reports-v2-2026-11-09.json');
 for(const q of qified.reports)assert.deepEqual(q,canonical.reports.find(r=>r.id===q.id),'Earlier Qified edition differs; reconcile rather than overwrite');
 const oldCase=readJSON(sourceRoot,'data/q-pueblo-public-case-summaries.json');
 for(const c of oldCase.caseSummaries){
  assert(/^archive\/case-[a-z-]+-q10asi-2026-11-10\.md$/.test(c.localDownload),'Unexpected public case path');
  const source=fs.readFileSync(path.join(sourceRoot,c.localDownload),'utf8');
  assert(source.includes(c.storySummary)&&source.length>1000,'Case capture differs from its recorded story');
  const refs=[...new Set([...source.matchAll(/\]\((https:\/\/[^)\s]+)\)/g)].map(m=>publicURL(m[1])).filter(Boolean))].map(url=>({title:url,url}));
  register({id:'paper:living-'+c.slug,title:c.title,summary:c.storySummary,body:source,status:'Previously public captured case. Original source dates and review limits apply; not a new investigation or current verification.',edition:c.storyEvidence||c.captured,sourcePath:c.localDownload,sourceHash:sha(source),refs,targets:caseTargets[c.slug],kind:'captured-public-case',originalRoute:'/packets.html#'+c.slug});
 }
 const sourceCache=new Map();
 const getEarlier=slug=>{
  if(!sourceCache.has(slug)){const route=slug+'.html';assert(fs.existsSync(path.join(stageRoot,route)),'Missing preserved route '+route);sourceCache.set(slug,fs.readFileSync(path.join(sourceRoot,route),'utf8'));}
  return sourceCache.get(slug);
 };
 for(const [slug,title,needle,targets] of supplemental){
  const source=getEarlier(slug),x=historicalText(source);
  const paras=[...source.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m=>clean(m[1]));
  const lead=paras.find(p=>p.includes(needle))||x.lead;
  register({id:'paper:living-extra-'+slug,title,summary:lead,body:x.body,status:'Preserved earlier public research or educational reading. Original dates and limitations apply; tools are not activated by the text edition.',edition:'Earlier public edition; original dates retained',sourcePath:slug+'.html',sourceHash:sha(source),refs:x.sources,targets,kind:'supplemental-public-reading',originalRoute:'/'+slug+'.html'});
 }
 for(const [slug,title,id,targets] of chapterTargets){
  const source=getEarlier(slug);
  const cards=[...source.matchAll(/<article\b[^>]*>[\s\S]*?<\/article>/gi)].map(m=>m[0]);
  const card=cards.find(x=>clean(x.match(/<h[34][^>]*>([\s\S]*?)<\/h[34]>/i)?.[1]||'')===title);
  assert(card,'Missing original research chapter '+title);
  const x=historicalText('<main>'+card+'</main>');
  const p=[...card.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m=>clean(m[1])).filter(t=>t.length>80);
  const lead=p.find(t=>!/^Why it matters:|^What is not established:/.test(t))||x.lead;
  const anchor=card.match(/^<article\b[^>]*\bid="([^"]+)"/i)?.[1];
  register({id:'paper:living-chapter-'+id,title,summary:lead,body:x.body,status:'Exact earlier public educational or cultural research chapter; original claims and source boundaries retained. Not reverified.',edition:'Earlier public edition; original dates retained',sourcePath:slug+'.html#'+(anchor||title),sourceHash:sha(card),refs:x.sources,targets,kind:'preserved-public-chapter',originalRoute:'/'+slug+'.html'+(anchor?'#'+anchor:'')});
 }


 // Fill the remaining exact topic gaps with actual readings, preserving evidence boundaries.
 const gapEdition=readJSON(sourceRoot,'v2/research/gap-closure.v1.json');
 assert.equal(gapEdition.schema,'qp.research-gap-closure.v1');
 assert.equal(gapEdition.records.length,31);
 assert.equal(new Set(gapEdition.records.map(x=>x.key)).size,31);
 const priorTargets=new Set(all.flatMap(x=>x.targets));
 // Authored/Aspen targets are registered below; the final coverage assertion checks the combined set.
 for(const g of gapEdition.records){
  assert(topicMap.has(g.key)&&g.answer.length>100&&g.detail.length>150&&g.limits.length>35,'Incomplete answer-first reading '+g.key);
  const refs=g.sources.map(s=>({title:s.title,url:publicURL(s.url)})).filter(s=>s.url);
  assert(refs.length,'Missing public sources '+g.key);
  const body='Findings\n'+g.answer+'\n\nExplanation and practical implications\n'+g.detail+'\n\nEvidence limits\n'+g.limits+'\n\nResearch lineage\n'+g.lineage+(g.originalText?'\n\nPreserved related research excerpt\n'+g.originalText:'');
  register({id:'paper:living-gap-'+g.key.replace(':','-'),title:g.title,summary:g.answer,body,status:'Public research synthesis and educational reference, 2026-11-25. Dated findings, source boundaries and unresolved evidence retained. Not independent certification.',edition:gapEdition.edition,sourcePath:'v2/research/gap-closure.v1.json#'+g.key,sourceHash:sha(JSON.stringify(g)),refs,targets:[g.key],kind:'gap-closure-research',originalRoute:g.originalRoute});
 }

 const authoredRows=[...readJSON(sourceRoot,'v2/research-papers.v1.json').papers,...additionalAuthoredPapers].map(applySourceReview);
 // Apply the same canonical source amendment to the existing authored paper, reader, downloadable text and packet.
 const energyId='paper:black-hills-energy-2026-12-04';
 const energy=authoredRows.find(r=>r.id===energyId);
 assert(energy?.sourceReviewDate==='2026-12-29','Missing primary workbook review');
 const catalog=JSON.parse(read('v2/research-papers.v1.json'));
 assert.equal(catalog.papers.filter(r=>r.id===energyId).length,1,'Existing authored paper must remain unique');
 const councilId='paper:council-dec28-2026';
 const council=authoredRows.find(r=>r.id===councilId);
 assert(council?.sourceReviewDate==='2026-12-29','Missing standalone agenda recheck');
 assert.equal(catalog.papers.filter(r=>r.id===councilId).length,1,'Existing council paper must remain unique');
 catalog.papers=catalog.papers.map(r=>r.id===energyId?energy:r.id===councilId?council:r);
 write('v2/research-papers.v1.json',JSON.stringify(catalog)+'\n');
 const energyDownload=energy.download.replace(/^\//,'');
 const oldText=read(energyDownload);
 assert.equal(sha(oldText),energy.originalTextSha256,'Original full research download drift');
 write(energyDownload,energy.text);
 const energyPage=energy.url.replace(/^\//,'');
 const html=read(energyPage),marker='<section><h2>Utility price comparison</h2>';
 assert(html.includes(marker)&&!html.includes('id="eia861-2025-replay"'),'Authored paper review anchor missing or repeated');
 const q=sourceReviews[energyId];
 const block='<section id="eia861-2025-replay" class="qp-knowledge-reading"><h2>December 29 source review: primary 2025 electricity figures</h2><p>'+esc(q.finding)+'</p><p>'+esc(q.review)+'</p><p><strong>What you can do:</strong> '+esc(q.options)+'</p><p class="micro">'+esc(q.limits)+'</p><p>'+q.sources.map(s=>'<a href="'+esc(s.url)+'">'+esc(s.title)+'</a>').join(' · ')+'</p></section>';
 write(energyPage,html.replace(marker,block+marker));
 const packetPath='v2/data/qp-energy-packet-2026-12-04.json',packet=JSON.parse(read(packetPath));
 assert(packet.issue==='QP-ENERGY-2026-0232E'&&!packet.primaryWorkbookReview20261229,'Original evidence packet identity/duplicate guard');
 packet.primaryWorkbookReview20261229={...eia861Replay,reviewDate:energy.sourceReviewDate,conclusion:q.finding,limits:q.limits,originalGapsRetained:true,rawWorkbookReconciliation:'REPRODUCED'};
 write(packetPath,JSON.stringify(packet,null,2)+'\n');
 const councilDownload=council.download.replace(/^\//,'');
 const oldCouncil=read(councilDownload);
 assert.equal(sha(oldCouncil),council.originalTextSha256,'Original council text drift');
 write(councilDownload,council.text);
 const councilPage=council.url.replace(/^\//,'');
 const councilHTML=read(councilPage),councilMarker='<section id="dec28-council-packet-7498">';
 assert(councilHTML.includes(councilMarker)&&!councilHTML.includes('id="dec29-agenda-recheck"'),'Council original packet review anchor missing or repeated');
 const cq=sourceReviews[councilId];
 const councilBlock='<section id="dec29-agenda-recheck" class="qp-knowledge-reading"><h2>December 29 source check: Falcon override reported; official outcomes unverified</h2><p>'+esc(cq.finding)+'</p><p>'+esc(cq.review)+'</p><p><strong>What you can do:</strong> '+esc(cq.options)+'</p><p class="micro">'+esc(cq.limits)+'</p><p>'+cq.sources.map(s=>'<a href="'+esc(s.url)+'">'+esc(s.title)+'</a>').join(' · ')+'</p></section>';
 write(councilPage,councilHTML.replace(councilMarker,councilBlock+councilMarker));
 for(const r of authoredRows){
  assert(authored[r.id]?.every(t=>topicMap.has(t)),'Unmapped authored research '+r.id);
  all.push({record:r,targets:authored[r.id],primary:false});
 }
 for(const r of readJSON(sourceRoot,'v2/research/aspen-acres-packets.v1.json').papers){
  const group=r.id.replace(/^paper:aspen-/,'').replace(/-\d+$/,'');
  const targets=aspenSubjects[group];
  assert(targets?.every(t=>topicMap.has(t)),'Unmapped Aspen packet '+r.id);
  all.push({record:r,targets,primary:false});
 }
 assert.equal(new Set(all.map(x=>x.record.id)).size,all.length,'Repeated edition identity');
 // One detailed body per new edition, and substantive lead at each relevant subtopic.
 // Existing authored papers already have dedicated full reading pages.
 const perTopic=new Map();
 for(const x of all)for(const t of x.targets){
  const items=perTopic.get(t)||[];
  items.push(x);perTopic.set(t,items);
 }
 const recordById=new Map(all.map(x=>[x.record.id,x.record]));
 let rendered=0,topicCount=0,compactReferences=0;
 for(const subject of subjects){
  const file=paths.get(subject.slug);let html=read(file);const visibleEditions=new Set();
  for(let i=1;i<=subject.subtopics.length;i++){
   const key=subject.slug+':'+i,target=topicMap.get(key),rows=perTopic.get(key)||[];
   if(!rows.length)continue;topicCount++;
   // Exact topic chapters first; whole-page directories are background, not a substitute.
   const priority=x=>x.record.sourceKind==='preserved-public-chapter'?0:x.record.sourceKind==='gap-closure-research'?1:x.record.sourceKind==='supplemental-public-reading'?4:x.targets[0]===key?2:3;
   const ordered=rows.slice().sort((a,b)=>priority(a)-priority(b));
   const specific=ordered.filter(x=>x.record.sourceKind==='preserved-public-chapter');
   const duplicateBackground=x=>x.record.sourceKind==='supplemental-public-reading'&&specific.some(y=>y.record.abstract===x.record.abstract||y.record.originalRoute.split('#')[0]===x.record.originalRoute);
   let visibleInTopic=0;
   const cards=ordered.map(x=>{
    const {record:r,targets,primary}=x;
    const exact='/v2/kos/ask.html?q='+encodeURIComponent(r.title.slice(0,180))+'&amp;record='+encodeURIComponent(r.id);
    const main=primary&&targets[0]===key;
    const ref=main?' id="knowledge-'+esc(r.id.replace(/^paper:/,''))+'"':'';
    const original=r.originalRoute?'<a href="'+esc(r.originalRoute)+'">Original reading</a> · ':'';
    const actions='<p class="qp-knowledge-actions">'+original+'<a href="'+esc(r.download)+'" download>Download research</a> · <a href="'+exact+'">Find this exact record</a></p>';
    const sources=[...new Map((r.sources||[]).filter(x=>publicURL(x.url)).map(x=>[x.url,x])).values()].slice(0,5);
    const links=sources.length?'<p class="qp-reading-sources"><strong>Sources:</strong> '+sources.map(x=>'<a href="'+esc(x.url)+'">'+esc(x.title&&x.title!==x.url?x.title:new URL(x.url).hostname)+'</a>').join(' · ')+'</p>':'';
    const related=(r.relatedResearch||[]).map(x=>{const target=recordById.get(x.id);assert(target,'Unresolved research link '+x.id);return '<a href="'+esc(target.url)+'">'+esc(x.title)+'</a>';});
    const review=r.sourceReviewDate?'<p><strong>What you can do:</strong> '+esc(r.readerOptions)+'</p><p class="micro">Source review: '+esc(r.sourceReviewDate)+' · original edition preserved. '+esc(r.sourceReviewLimits)+'</p>':'';
    const relatedLinks=related.length?'<p class="qp-reading-direct"><strong>Related research:</strong> '+related.join(' · ')+'</p>':'';
    const meta='<p class="micro qp-reading-edition"><strong>Research date and status:</strong> '+esc(r.edition)+' · '+esc(r.status)+'</p>';
    if(duplicateBackground(x))return '<div class="qp-knowledge-reading qp-related-reading"'+ref+'><h4>'+esc(r.title)+'</h4><details class="qp-reading-depth"><summary>Read the broader research</summary><p class="qp-story-summary">'+esc(r.abstract)+'</p>'+(main?'<div class="qp-authored-body">'+esc(r.text)+'</div>':'<p><a href="'+esc(r.url)+'">Read the full research</a></p>')+links+meta+actions+'</details></div>';
    // Repeat only when needed for direct entry to this topic. A secondary occurrence
    // of the same edition can remain an optional reference, without reprinting its lead.
    if(!main&&visibleInTopic>0&&visibleEditions.has(r.id)){
     compactReferences++;
     return '<div class="qp-knowledge-reading qp-related-reading qp-repeat-reference"><details class="qp-reading-depth"><summary>'+esc(r.title)+'</summary><p><a href="'+esc(r.url)+'">Read the full story</a></p>'+links+meta+actions+'</details></div>';
    }
    visibleInTopic++;visibleEditions.add(r.id);
    const depth=main?'<details class="qp-reading-depth"><summary>Read the complete research</summary><div class="qp-authored-body">'+esc(r.text)+'</div>'+meta+actions+'</details>':'<p class="qp-reading-direct"><a href="'+esc(r.url)+'">Read the full story</a></p><details class="qp-reading-depth"><summary>Research dates and downloads</summary>'+meta+actions+'</details>';
    return '<div class="qp-knowledge-reading qp-answer-first"'+ref+'><h4>'+esc(r.title)+'</h4><p class="qp-story-summary">'+esc(r.abstract)+'</p>'+review+links+relatedLinks+depth+'</div>';
   }).join('');
   const marker='<article id="'+target.anchor+'" class="kos-topic-panel"><h3>'+esc(target.title)+'</h3>';
   // Entity spelling in existing HTML can differ; use exact anchor and heading span.
   const re=new RegExp('(<article id="'+target.anchor+'" class="kos-topic-panel"><h3>[\\s\\S]*?<\\/h3>)');
   assert(re.test(html),'Missing exact insertion anchor '+target.anchor);
   html=html.replace(re,(_match,heading)=>heading+'<div class="qp-knowledge-stack" data-knowledge-topic="'+esc(key)+'">'+cards+'</div>');
   rendered+=rows.length;
  }
  write(file,html);
 }
 assert.equal(topicCount,subjects.reduce((n,s)=>n+s.subtopics.length,0),'All subject entrances must have a substantive mapped reading');
 // Per-edition integrity receipts: byte identity and mapping are not independent factual review.
 const relatedBy=new Map();
 for(const {record:r} of all)for(const rel of r.relatedResearch||[]){
  assert(recordById.has(rel.id),'Unresolved reviewed research crosswalk '+rel.id);
  const inverse=relatedBy.get(rel.id)||[];inverse.push(r.id);relatedBy.set(rel.id,inverse);
 }
 const integrity=all.map(({record:r,targets})=>({id:r.id,contentSha256:sha(r.text),abstractSha256:sha(r.abstract),edition:r.edition,targets,sourceCount:(r.sources||[]).length,...(relatedBy.has(r.id)?{relatedBy:relatedBy.get(r.id)}:{}),...(r.sourceReviewDate?{originalTextSha256:r.originalTextSha256,originalAbstractSha256:sha(r.originalAbstract),sourceReviewDate:r.sourceReviewDate,relatedResearch:r.relatedResearch.map(x=>x.id)}:{}),checks:{textPresent:typeof r.text==='string'&&r.text.length>100,answerPresent:typeof r.abstract==='string'&&r.abstract.length>40,mapped:targets.every(t=>topicMap.has(t)),sourceLinksPresent:Array.isArray(r.sources)&&r.sources.length>0},independentFactCheck:'not certified by projection',humanOutcomeValidation:'not established'}));
 assert(integrity.every(x=>x.checks.textPresent&&x.checks.answerPresent&&x.checks.mapped),'Incomplete per-edition integrity record');
 const reviewed=integrity.filter(x=>x.sourceReviewDate);
 assert.deepEqual(reviewed.map(x=>x.id).sort(),Object.keys(sourceReviews).sort(),'Missing dated review of original research records');
 assert(reviewed.every(x=>x.checks.sourceLinksPresent&&x.originalTextSha256&&x.originalAbstractSha256&&x.relatedResearch.every(id=>relatedBy.get(id)?.includes(x.id))),'Incomplete reviewed source or Crosswalk receipt');
 write('v2/research/edition-integrity.v1.json',JSON.stringify({schema:'qp.edition-integrity.v1',edition:gapEdition.edition,boundary:'TSLP projection checks for content, lineage and mapping only; source links do not establish truth, operational fitness or independent review.',records:integrity},null,2)+'\n');
 const registry={schema:'qp.public-knowledge-editions.v1',edition:'2026-11-25',boundary:'Preserved public research and additional bounded explanatory readings. Original dates, unresolved findings and review limits remain; no controlled archive or autonomous authority.',papers:editions};
 write('v2/research/knowledge-editions.v1.json',JSON.stringify(registry)+'\n');
 const receipt={schema:'qp.public-knowledge-projection-receipt.v1',canonicalEditions:canonical.reports.length,livingEditions:earlier.rows.length,existingAuthoredPapers:all.filter(x=>!x.primary&&!x.record.id.startsWith('paper:aspen-')).length+1,aspenPacketEditions:all.filter(x=>!x.primary&&/^paper:aspen-.+-\d+$/.test(x.record.id)).length,supplementalEditions:supplemental.length,archivedCaseEditions:oldCase.caseSummaries.length,chapterEditions:chapterTargets.length,duplicateQifiedEditionsPreservedByCanonical:qified.reports.length,gapClosureEditions:gapEdition.records.length,editionIntegrityRecords:integrity.length,subjectCount:subjects.length,mappedSubtopics:topicCount,allSubtopics:subjects.reduce((n,s)=>n+s.subtopics.length,0),renderedPlacements:rendered,compactRepeatedReferences:compactReferences,distinctEditionIdentities:all.length,privateFilesImported:false,toolsReactivated:false,unmappedSubtopics:[...topicMap.entries()].filter(([key])=>!perTopic.has(key)).map(([key,v])=>({id:key,title:v.title,url:'/'+v.file+'#'+v.anchor})),recordedEditions:receipts,boundary:'Counts overlap as investigations; only edition identities are distinct. Historical text is not fresh verification. All navigation subtopics have a mapped reading; source gaps, unavailable private originals, further analytical depth and dynamic tools remain separate recovery work.'};
 // Preserve the seven-paper count from the actual registry, not the title heuristic.
 receipt.existingAuthoredPapers=authoredRows.length;
 write('v2/research/knowledge-projection-receipt.v1.json',JSON.stringify(receipt,null,2)+'\n');
 console.log('Q_PUEBLO_KNOWLEDGE_PROJECTION '+JSON.stringify({...receipt,recordedEditions:undefined}));
 return receipt;
}
