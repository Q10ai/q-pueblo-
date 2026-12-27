// Exact-route public answer extensions. No fuzzy association is treated as fact.
import fs from 'node:fs';
import path from 'node:path';
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const record=(kind,id)=>'/v2/record.html?id='+encodeURIComponent(kind+':'+id);
const research='/v2/research/';
const families={
 county:{paper:'county-budget-recovery-2026',issues:['fisc-001'],resources:['county-meetings','info-county'],related:['municipal-jail-2026-11-24','contracts-public-assets']},
 city:{issues:['fisc-002'],resources:['city-meetings','ledger'],related:['contracts-public-assets','south-pueblo-traffic-2026']},
 jail:{paper:'municipal-jail-2026-11-24',issues:['safe-005','safe-006'],resources:['city-meetings','county-meetings','police-social'],related:['county-budget-recovery-2026']},
 aspen:{paper:'aspen-acres',issues:['reg-025'],resources:['county-gis','county-meetings','health-social'],related:['food-water-security-2026']},
 water:{paper:'food-water-security-2026',issues:['reg-021'],resources:['usgs-water-school','csu-research','county-gis'],related:['pueblo-production-falcon-2026']},
 spill:{issues:['case-wastewater'],resources:['city-meetings','health-data'],related:[]},
 health:{resources:['health-data','health-social'],related:[]},
 falcon:{paper:'project-falcon-2026-11-24',issues:['reg-007','work-012','econ-005'],resources:['city-meetings','county-meetings'],related:['pueblo-production-falcon-2026','contracts-public-assets','food-water-security-2026']},
 ai:{paper:'library-ai-governed-intelligence',issues:['case-library-ai'],resources:['info-libraryai','nist-ai-learning','library-databases'],related:['civic-learning-empowerment-2026','regional-information-sovereignty']},
 leap:{paper:'civic-learning-empowerment-2026',resources:['openlearn','nist-ai-learning'],related:['library-ai-governed-intelligence','county-budget-recovery-2026']},
 news:{paper:'regional-information-infrastructure',resources:['info-survey','info-state','info-cdp','info-chieftain','info-cucaracha','info-koaa','info-krdo'],related:['regional-information-sovereignty','library-ai-governed-intelligence']},
 airport:{paper:'pueblo-airport-hangar-2026-11-26',resources:['city-meetings','city-gis'],related:['contracts-public-assets']}
};
const routeFamily={
 'year-end-01-county-financial-crisis.html':'county','year-end-02-sheriff-staffing.html':'county','year-end-05-sheriff-transition.html':'county','year-end-06-city-budget.html':'city','year-end-03-new-jail.html':'jail','year-end-04-municipal-offenses.html':'jail','year-end-07-ai-governance.html':'ai','year-end-08-leap-2027.html':'leap','resilience-aspen-five-year.html':'aspen','resilience-regional-shock.html':'aspen','resilience-burn-scar-mitigation.html':'aspen','resilience-water-drought-budget.html':'water','resilience-water-users-industry.html':'water','resilience-spill-infrastructure.html':'spill','resilience-wastewater-health.html':'health','community-signals-2026-11-18.html':'news','v2/regional-pulse-2026-11-27.html':'news','v2/research/news-media-information-infrastructure.html':'news','v2/research/pueblo-production-falcon-2026.html':'falcon','v2/research/regional-information-sovereignty.html':'news','v2/leap.html':'leap','municipal-jail-community-safety.html':'jail'
};
for(const [key,v] of Object.entries(families))if(v.paper)routeFamily['v2/research/'+v.paper+'.html']=key;
const optional=(read,p)=>{try{return JSON.parse(read(p));}catch{return null;}};
const external=u=>{try{const x=new URL(u);return x.protocol==='https:'&&!x.username&&!x.password&&!/(^localhost$|\.local$|\.internal$)/i.test(x.hostname)&&! /^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.hostname)&&![...x.searchParams.keys()].some(k=>/^(token|secret|password|key|api_key|access_token|signature|sig)$/i.test(k));}catch{return false;}};
const href=(url,label)=>'<a href="'+esc(url)+'">'+esc(label)+'</a>';
const list=items=>'<ul>'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
// Reframe only plainly research-directed sentences, retaining their actual scope.
// Do not rewrite instructions for safety, procedures, optional learning, or user controls.
const verbs=/^(Reconcile|Retrieve|Trace|Obtain|Reconstruct|Itemize|Audit|Compare|Verify|Confirm|Evaluate|Establish|Track|Examine|Request)\s+(.+)$/i;
const researchNouns=/\b(ledger|line items?|appropriation|audited|budget|expenditure|contract|invoice|staffing|roster|fund balance|funding|records?|source|vote|ordinance|procurement|meter|flow|capacity|cost|financial|outcomes?|evidence|allocation|revenue|scope|agreements?)\b/i;
const preserve=/\b(emergency|911|overdose|dispatcher|medical advice|doctor|counsel before|official advice|before acting|water contact|eligibility|your|you|exercise|example|worksheet|download|button|choose|click|enter|practice|simulation)\b/i;
export function ownResearchLanguage(html){
 let changed=0;
 const out=html.replace(/<(p|li)(\s[^>]*)?>([^<>]{10,1800})<\/\1>/gi,(all,tag,attrs='',body)=>{
  const parts=body.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g);if(!parts||parts.join('')!==body)return all;
  const revised=parts.map(sentence=>{
   const raw=sentence.trim(),m=raw.match(verbs);
   if(!m||!researchNouns.test(m[2])||preserve.test(raw))return sentence;
   changed++;
   const nouns={reconcile:'reconciliation of',retrieve:'retrieval of',trace:'tracing of',obtain:'acquisition of',reconstruct:'reconstruction of',itemize:'itemization of',audit:'audit of',compare:'comparison of',verify:'verification of',confirm:'confirmation of',evaluate:'evaluation of',establish:'establishment of',track:'tracking of',examine:'examination of',request:'request for'};
   const subject=nouns[m[1].toLowerCase()]+' '+m[2].replace(/[.!?]+$/,'');
   return (sentence.match(/^\s*/)?.[0]||'')+'Q Pueblo has not yet established the results of '+subject+'.';
  }).join('');
  return '<'+tag+attrs+'>'+revised+'</'+tag+'>';
 });
 return {html:out,changed};
}
export function projectAnswerExtensions({stageRoot,read,write,graph,sourceRoot}){
 const papers=optional(read,'v2/research-papers.v1.json')?.papers||[],resources=optional(read,'v2/public-resources.v1.json')?.resources||[];
 const recovered=optional(read,'v2/research/knowledge-editions.v1.json')?.papers||[];
 const inventory=sourceRoot?optional(p=>fs.readFileSync(path.join(sourceRoot,p),'utf8'),'data/qp-site-inventory.json'):null;
 const identity=sourceRoot?optional(p=>fs.readFileSync(path.join(sourceRoot,p),'utf8'),'data/qp-issue-identity-crosswalk-2026-11-19.json'):null;
 const integrity=optional(read,'v2/research/edition-integrity.v1.json')?.records||[];
 const byRoute=new Map((inventory?.rows||[]).map(r=>[r.route,r]));
 const exactOriginal=new Map();for(const p of recovered){if(!p.originalRoute||p.originalRoute.includes('#'))continue;const arr=exactOriginal.get(p.originalRoute)||[];arr.push(p);exactOriginal.set(p.originalRoute,arr);}
 const bySubject=new Map();for(const r of integrity){for(const slug of new Set((r.targets||[]).map(x=>x.split(':')[0]))){const arr=bySubject.get(slug)||[];arr.push(r.id);bySubject.set(slug,arr);}}
 const byPaper=new Map([...papers,...recovered].map(p=>[p.id,p])),byResource=new Map(resources.map(r=>[r.id,r]));
 const issues=new Map((graph?.issues||[]).map(i=>[i.id,i])),entities=new Map((graph?.entities||[]).map(e=>[e.id,e]));
 const isLocal=u=>typeof u==='string'&&/^\/[a-zA-Z0-9_./%-]+(?:#[a-zA-Z0-9_-]+)?$/.test(u)&&!u.includes('..')&&fs.existsSync(path.join(stageRoot,u.split('#')[0].slice(1)));
 const safe=u=>isLocal(u)||external(u);
 const routes={},covered=[];
 const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):e.isFile()&&e.name.endsWith('.html')?[path.relative(stageRoot,path.join(dir,e.name)).replaceAll(path.sep,'/')]:[]);
 let rephrased=0,recoveredRoutes=0,subjectRoutes=0,exactIssueRoutes=0,products=0;
 for(const route of walk(stageRoot)){
  if(['index.html','v2/index.html','404.html','v2/kos/ask.html','v2/record.html','v2/library.html'].includes(route))continue;
  let html=read(route);
  const key=routeFamily[route],f=families[key],exact=papers.find(p=>p.url==='/'+route),related=f?.paper?byPaper.get('paper:'+f.paper):null;
  const paper=exact||related;
  const originals=(exactOriginal.get('/'+route)||[]).filter(p=>p.sourceKind==='canonical-structured-report'||p.sourceKind==='living-public-text');
  const subject=route.match(/^v2\/(?:kos\/|read\/subject-)([a-z0-9-]+)\.html$/)?.[1];
  const subjectPapers=(bySubject.get(subject)||[]).map(id=>byPaper.get(id)).filter(Boolean);
  const exactIds=byRoute.get(route)?.canonicalIssueIds||[];
  const directIssueIds=exactIds.flatMap(id=>issues.has(id)?[id]:(identity?.rows||[]).filter(x=>x.historicalId===id&&x.graphId&&x.state==='id-title-match-candidate').map(x=>x.graphId));
  if(originals.length)recoveredRoutes++;
  if(subjectPapers.length)subjectRoutes++;
  if(directIssueIds.length)exactIssueRoutes++;
  const title=clean(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]);
  if(!title||!html.includes('</main>'))continue;
  // Only research/archival reading surfaces; leave standalone procedural tools intact.
  const reading=Boolean(f||exact||originals.length||subjectPapers.length||html.includes('class="archive-text"')||/^v2\/(?:research|read|kos)\/.*\.html$/.test(route));
  if(!reading)continue;
  const main=html.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0];
  if(main){const out=ownResearchLanguage(main);html=html.replace(main,()=>out.html);rephrased+=out.changed;}
  const localRefs=[...html.matchAll(/<a\b[^>]*href="(https:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)].map(m=>({url:m[1].replace(/&amp;/g,'&'),title:clean(m[2])})).filter(x=>x.title&&external(x.url));
  const refs=[...new Map([...(exact?.sources||[]),...originals.flatMap(p=>p.sources||[]),...subjectPapers.slice(0,6).flatMap(p=>p.sources||[]),...localRefs].filter(x=>safe(x.url)).map(x=>[x.url,x])).values()].slice(0,18);
  const relatedPapers=[...new Map([...originals,...subjectPapers.slice(0,6),...[...new Set([...(f?.related||[]),...(paper&&!exact?[paper.id.slice(6)]:[])])].map(id=>byPaper.get('paper:'+id))].filter(p=>p&&isLocal(p.url)&&p.url.split('#')[0]!=='/'+route).map(p=>[p.id,p])).values()].slice(0,10);
  const issueRows=[...new Set([...(f?.issues||[]),...directIssueIds])].map(id=>issues.get(id)).filter(Boolean);
  const entityRows=[...new Map(issueRows.flatMap(i=>(i.edges||[]).map(e=>({id:e.entity_id,issue:i.title,role:e.role,entity:entities.get(e.entity_id)}))).filter(e=>e.entity).map(e=>[e.id+'|'+e.issue,e])).values()];
  const res=(f?.resources||[]).map(id=>byResource.get(id)).filter(r=>r&&external(r.url));
  const query='/v2/kos/ask.html?q='+encodeURIComponent(title.slice(0,180))+(exact?'&record='+encodeURIComponent(exact.id):'');
  const findingsBlock=html.match(/<section class="qp-knowledge-reading" id="qp-(?:available-findings|city-budget-findings)">[\s\S]*?<\/section>/)?.[0];
  // Local answer product carries the actual page findings; do not substitute a related paper.
  const findings=exact?.abstract||clean(findingsBlock||'')||originals.map(p=>p.edition+' — '+p.abstract).join('\n\n')||subjectPapers.slice(0,6).map(p=>p.edition+' — '+p.title+': '+p.abstract).join('\n\n');
  const productPath='v2/research/answer-products/'+route.replace(/\.html$/,'').replace(/[^a-z0-9-]/g,'-')+'.txt';
  const canProduct=Boolean(findings);
  if(canProduct){products++;
   const body=[title,'Research summary',findings,'Research edition: '+(exact?.edition||'2026-11-27 synthesis of earlier dated records'),'No new live research or independent verification.',...refs.map(r=>r.title+' — '+r.url),...entityRows.map(e=>e.entity.name+' | '+e.role+' | '+e.issue),...relatedPapers.map(p=>p.title+' — '+p.url),...res.map(r=>r.title+' — '+r.url)];
   write(productPath,body.join('\n\n')+'\n');
  }
  // Keep canonical bibliographies intact. If a source is already linked in a reading with a source
  // heading, only list additional URLs here; the complete machine-readable references stay indexed.
  const evidenceHeading=/<h[2-4][^>]*>[^<]*(?:Sources|References|Bibliography)[^<]*<\/h[2-4]>/i.test(html);
  const linkedURLs=new Set(localRefs.map(r=>r.url));
  const extraRefs=evidenceHeading?refs.filter(r=>!linkedURLs.has(r.url)):refs;
  const more=(label,body)=>'<details class="qp-reader-more"><summary>'+esc(label)+'</summary>'+body+'</details>';
  const blocks=[
   '<section class="qp-knowledge-reading qp-story-depth" id="qp-answer-extensions"><h2>Sources, related stories and deeper research</h2>',
   (originals.length&&!findingsBlock&&!exact?'<h3>What we know</h3>'+originals.map(p=>'<p>'+esc(p.edition+' — '+p.abstract)+'</p>').join(''):''),
   (entityRows.length||issueRows.length?more('Who is involved?', '<p>These dated connections do not establish legal responsibility.</p>'+list(entityRows.map(e=>href(record('entity',e.id),e.entity.name)+' — '+esc(e.role||'role unconfirmed')+'; '+esc(e.issue)))+list(issueRows.map(i=>href(record('connected',i.id),i.title)+' — '+esc(i.state||'status not established')))):''),
   (extraRefs.length?more(evidenceHeading?'Additional sources and evidence':'Sources and evidence',list(extraRefs.map(r=>href(r.url,r.title)))):refs.length?'':more('Sources and evidence','<p>Q Pueblo has not linked an original source for this page. The responsible record holder is not established here.</p>')),
   (relatedPapers.length?more('Related stories',list(relatedPapers.map(p=>href(p.url,p.title)))):'<p>'+href('/v2/library.html','Find more research')+'</p>'),
   (res.length?more('Helpful resources',list(res.map(r=>href(r.url,r.title)+' — '+esc(r.publisher)+'; catalog lead, not independent claim verification'))):''),
   more('Save or explore the research','<p>'+[canProduct?href('/'+productPath,'Download the available answer brief'):null,exact&&isLocal(exact.download)?href(exact.download,'Download complete authored research'):null,href(query+'#qified','Create a report or comparison')].filter(Boolean).join(' · ')+'</p>'),
   '<p>'+href('mailto:Q10pueblo@gmail.com?subject=Q%20Pueblo%20research%20request','Suggest a correction or request more information')+' — opens email.</p></section>'
  ];
  // A complete authored reading already carries its own evidence and downloads. Keep the machine index without repeating the bibliography.
  if(!html.includes('data-canonical-reading="true"'))html=html.replace('</main>',()=>blocks.join('')+'</main>');write(route,html);
  routes['/'+route]={title,findings,linkage:originals.length?'ORIGINAL_ROUTE_IDENTITY':subjectPapers.length?'REVIEWED_SUBJECT_NAVIGATION':f?'EDITORIAL_ROUTE_MAPPING':'PAGE_REFERENCES_ONLY',product:canProduct?'/'+productPath:null,refs:refs.map(r=>({title:r.title,url:r.url})),entities:entityRows.map(e=>({name:e.entity.name,role:e.role,issue:e.issue,url:record('entity',e.id)})),crosswalk:issueRows.map(i=>({title:i.title,url:record('connected',i.id),state:i.state})),related:relatedPapers.map(p=>({title:p.title,url:p.url,abstract:p.abstract})),resources:res.map(r=>({title:r.title,url:r.url,publisher:r.publisher}))};covered.push(route);
 }
 write('v2/research/answer-extensions.v1.json',JSON.stringify({schema:'qp.answer-extensions.v1',boundary:'Exact route mappings, earlier associations, references not newly checked. No live verification.',routes},null,2)+'\n');
 // Review candidates after public projection; this is not a manual verdict.
 const candidates=[];
 for(const route of covered){const html=read(route),main=html.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0]||'';const flags=[...main.matchAll(/<(?:p|li)\b[^>]*>([\s\S]*?)<\/(?:p|li)>/gi)].map(m=>clean(m[1])).filter(s=>verbs.test(s)&&researchNouns.test(s)&&!preserve.test(s)).length;if(flags)candidates.push({route,count:flags});}
 const receipt={schema:'qp.answer-recovery-receipt.v1',edition:'2026-11-28',answerExtensionRoutes:covered.length,researchScopeRephrased:rephrased,mappedRoutes:covered.filter(r=>routeFamily[r]).length,recoveredOriginalRoutes:recoveredRoutes,reviewedSubjectRoutes:subjectRoutes,exactIssueRoutes,answerProducts:products,remainingPlainBlockCandidates:candidates.length,remainingCandidateParagraphs:candidates.reduce((n,x)=>n+x.count,0),boundary:'Counts can overlap. Review heuristic is not comprehensive editorial assessment or factual verification; historical authored text is preserved. No live research.'};
 write('v2/research/answer-recovery-receipt.v1.json',JSON.stringify(receipt,null,2)+'\n');
 fs.mkdirSync('release-audit',{recursive:true});fs.writeFileSync('release-audit/answer-recovery-post-projection.json',JSON.stringify({...receipt,candidates},null,2)+'\n');
 console.log(JSON.stringify(receipt));
}
