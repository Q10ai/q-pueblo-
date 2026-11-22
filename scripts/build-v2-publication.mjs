// Deterministic public reading/search projection. Never changes the source ledgers.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const root=path.resolve('public'), outputs=new Map();
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const load=p=>JSON.parse(read(p));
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
const issues=[...watch.items,...watch.secondaryItems],subjects=load('v2/subjects.v1.json').subjects;
const entries=load('v2/entry-stories.v1.json').entries;
const historical=load(inv.registers.historical),graph=load(inv.registers.connected),cross=load(inv.registers.identityCrosswalk);
const living=load(inv.registers.living),canonical=load(inv.registers.canonical);
const issueURL=s=>'/v2/read/issue-'+s+'.html',subjectURL=s=>'/v2/read/subject-'+s+'.html';
const shell=(title,description,body,route,script='')=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | Q Pueblo</title><meta name="description" content="${esc(description).slice(0,300)}"><link rel="canonical" href="https://qpueblo.pages.dev/${esc(route)}"><link rel="icon" href="/assets/pueblo-mark.webp"><link rel="stylesheet" href="/v2/site.css">${script}</head><body><a class="skip" href="#main">Skip to content</a><header class="site"><div class="wrap nav-inner"><a class="brand" href="/v2/index.html"><img src="/assets/pueblo-mark.webp" alt="" width="57" height="48">Q Pueblo</a><nav class="nav-links" aria-label="Main navigation"><a href="/v2/now.html">What’s Happening</a><a href="/v2/index.html#explore">Explore Subjects</a><a href="/v2/library.html">Search Research</a><a href="/participate.html">Corrections</a></nav></div></header><main class="wrap story-shell" id="main"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="/v2/index.html">Home</a> / <a href="/v2/library.html">Research library</a></nav>${body}</main><footer class="site-footer"><div class="wrap footer-cols"><div><strong>Q Pueblo</strong><p>Independent regional research and learning. People retain decision and publication authority.</p></div><div><p>Dated source-linked review edition · ${esc(watch.asOf)}. Original dates and gaps remain visible. This is not a live alert or AI answer service.</p><a href="/v2/reconciliation.html">Collections and research gaps</a> · <a href="/v2/legal.html">Evidence standards</a> · <a href="/participate.html">Suggest a correction</a></div></div></footer></body></html>\n`;
const put=(route,content)=>outputs.set(route,content);
for(const issue of issues){
 const route='v2/read/issue-'+issue.slug+'.html';
 let body='<p class="eyebrow">'+esc(issue.category)+' · '+esc(issue.jurisdiction)+'</p><h1>'+esc(issue.title)+'</h1><p class="story-intro">'+esc(issue.lead)+'</p>';
 body+=p('Status: '+issue.stateLabel+' · Research edition: '+issue.asOf+' · Review due: '+issue.reviewDue);
 body+='<nav class="reading-nav" aria-label="In this report">'+[['story','The story'],['people','Who decides'],['impacts','Effects'],['learning','History'],['options','Options'],['follow','Next steps'],['sources','Sources']].map(([id,t])=>a(t,'#'+id)).join(' · ')+'</nav>';
 body+=section('story','The full context',p(issue.timeline)+(issue.story||[]).map(p).join(''));
 body+=section('people','Who decides?',p(issue.whoDecides)+(issue.whoDoesWhat?.length?ul(issue.whoDoesWhat.map(x=>x.actor+': '+x.function+(x.boundary?' Responsibility limit: '+x.boundary:''))):''));
 body+=section('impacts','How could this affect Pueblo?',p('Possible effects are distinguished from established rules and responsibilities.')+ul((issue.impact||[]).map(([level,description,state])=>level+': '+description+' ['+({TO_MONITOR:'Local effect still to verify',CONFIRMED_RULE:'Rule described in cited guidance',CONFIRMED_SCOPE:'Institutional scope',PROPOSAL:'Proposed, not final'}[state]||state)+']')));
 const l=issue.learning||{},f=issue.fragmentationAndTransition;
 body+=section('learning','History and connected learning',p(l.historic||'Preserve earlier editions and compare their dates, decisions and outcomes with the records cited below.')+(l.quilt?.length?detail('Connections across subjects',ul(l.quilt)):'')+(l.exercises?.length?detail('Explore the evidence',ul(l.exercises)):'')+(l.verification?.length?detail('Records that could change this assessment',ul(l.verification)):''));
 if(f)body+=section('coordination','Where coordination can break down',detail('Documented observations',ul(f.observed||[]))+detail('Possibilities still needing evidence',ul(f.possibleNotProven||[]))+detail('Costs and work to check',ul(f.transitionCosts||[])+p(f.costBoundary)));
 body+=section('options','Possible choices and tradeoffs',p('These are options to investigate. They are not official decisions or guaranteed results.')+(issue.leap?.possiblePaths||[]).map(x=>detail(x.title,p(x.mechanism)+ul([['Potential benefit',x.potentialBenefit],['Potential downside',x.potentialDownside],['Risk',x.risk],['What it needs',x.needs]].filter(x=>x[1]).map(([k,v])=>k+': '+v)))).join('')+ul(issue.leap?.nextVerification||[]));
 body+=section('follow','What happens next?',ul(issue.follow||[])+(issue.risks?.length?detail('Risks and misunderstandings',ul(issue.risks)):''));
 body+=section('related','Related reading',p('Connections help navigation; they do not establish that one issue caused another.')+'<ul>'+issue.subjects.map(slug=>'<li>'+a(subjects.find(s=>s.slug===slug)?.title||slug,subjectURL(slug))+'</li>').join('')+(issue.relatedWatchKeys||[]).map(slug=>issues.find(x=>x.slug===slug)).filter(Boolean).map(x=>'<li>'+a(x.title,issueURL(x.slug))+'</li>').join('')+'</ul>');
 body+=section('sources','Original sources and record status','<ol>'+issue.sources.map((s,i)=>'<li id="source-'+(i+1)+'">'+a(s.title,s.url)+' — '+esc(s.publisher)+'</li>').join('')+'</ol>'+p(issue.provenance)+p('Source links identify the preparation basis. Publication dates, changes and conflicting evidence require review before a current decision. A linked record is not independent corroboration of all claims.')+p('Record ID: '+issue.id)+'<p>'+a('Download the dated source dataset','/v2/now-2027.json')+' · '+a('Suggest a public-source correction','/participate.html')+'</p>');
 put(route,shell(issue.title,issue.lead,body,route));
}
for(const s of subjects){
 const route='v2/read/subject-'+s.slug+'.html',entry=entries.find(x=>x.slug===s.slug);
 const connected=issues.filter(x=>x.subjects.includes(s.slug));
 let body='<p class="eyebrow">Pueblo subject guide · '+esc(watch.asOf)+'</p><h1>'+esc(s.title)+'</h1>';
 body+=(entry?'<h2>'+esc(entry.question)+'</h2>'+p(entry.story):p(s.description));
 body+=section('story','The story behind the question',p(s.overview));
 body+=section('topics','Explore this topic',ul(s.subtopics));
 body+=section('issues','Dated issue stories',connected.length?'<ul>'+connected.map(i=>'<li>'+a(i.title,issueURL(i.slug))+' — '+esc(i.stateLabel)+'</li>').join('')+'</ul>':p('No standalone current-watch report is linked to this guide. Earlier material may be available in the research library.'));
 body+=section('library','Find earlier research','<p>'+a('Search the whole public library for this subject','/v2/library.html?q='+encodeURIComponent(s.title.split(' & ')[0]))+'</p>'+p('Search results retain each original record’s identity, collection, date and limitations. Topic overlap is not proof that two records are the same investigation.'));
 body+=section('learning','History, learning and choices',p('Legacy Learning preserves earlier records and editions. Connected reading helps explain relationships. Compare possible responses with their costs, benefits, risks and responsible decision-makers.')+'<p>'+a('History & Legacy Learning',subjectURL('history'))+' · '+a('Conflicts, options and solutions',subjectURL('solutions'))+' · '+a('Regional systems and scenarios','/twin.html')+'</p>');
 body+=section('related','Other subjects that help explain it','<ul>'+s.related.map(slug=>'<li>'+a(subjects.find(x=>x.slug===slug)?.title||slug,subjectURL(slug))+'</li>').join('')+'</ul>');
 body+=section('sources','Research and evidence status',p('This guide introduces a subject. It does not establish new findings, current officeholders or the outcome of a dispute. Dated issue pages carry their own source links; historical records retain their gaps. Live AI research and automatic publication are inactive.')+'<p>'+a('See collection identities and open gaps','/v2/reconciliation.html')+' · '+a('Suggest a correction','/participate.html')+'</p>');
 put(route,shell(s.title,s.description,body,route));
}
// Index the complete substantive reader-visible sections, not just introductory snippets.
// These allowlists exclude private ledgers and preserve distinct document identities.
const searchTextParts=parts=>parts.flat(Infinity).filter(x=>typeof x==='string'&&x.trim()).join(' ');
const issueSearchText=i=>searchTextParts([
 i.title,i.lead,i.timeline,i.story,i.whoDecides,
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
for(const issue of issues)documents.push({id:issue.id,title:issue.title,url:issueURL(issue.slug),collections:['current'],edition:issue.asOf,editionMeaning:'Research edition',status:issue.stateLabel,recordIds:[issue.id],text:issueSearchText(issue),input:'v2/now-2027.json'});
for(const s of subjects)documents.push({id:'subject:'+s.slug,title:s.title,url:subjectURL(s.slug),collections:['subjects'],edition:watch.asOf,editionMeaning:'Guide edition',status:'Educational subject guide',recordIds:['subject:'+s.slug],text:subjectSearchText(s),input:'v2/subjects.v1.json'});
for(const i of historical.issues)documents.push({id:'historical:'+i.id,title:i.title,url:'/issues.html#'+encodeURIComponent(i.id),collections:['historical'],edition:i.lastReviewed||null,editionMeaning:'Historical recorded review; not fresh verification',status:i.status,recordIds:['historical:'+i.id],text:[i.domain,i.category,i.geography,...(i.availableSourceUrls||[])].join(' '),input:inv.registers.historical});
for(const i of graph.issues)documents.push({id:'connected:'+i.id,title:i.title,url:'/connections.html#issue='+encodeURIComponent(i.id),collections:['connected'],edition:i.source_date||null,editionMeaning:'Source date, when recorded',status:i.state,recordIds:['connected:'+i.id],text:[i.category,i.needed,...i.edges.map(e=>graph.entities.find(x=>x.id===e.entity_id)?.name||'')].join(' '),input:inv.registers.connected});
for(const e of graph.entities)documents.push({id:'entity:'+e.id,title:e.name,url:'/v2/reconciliation.html#'+e.id,collections:['entities'],edition:null,editionMeaning:'Current authority not established by this index',status:e.identity_state,recordIds:['entity:'+e.id],text:e.kind+' '+e.identity_state,input:inv.registers.connected});
for(const doc of documents)if(!doc.inputSHA256)doc.inputSHA256=hash(read(doc.input));
const collectionNames={current:'Current-watch stories',subjects:'Subject guides',curated:'Curated reports',living:'Living research',historical:'Historical issue records',connected:'Connected issue records',entities:'Institutional labels',pages:'Public reading pages'};
const index={schema:'qp.public-library-search.v1',asOf:watch.asOf,scope:'Full-text search of allowlisted public reading pages, plus separately identified issue and entity metadata. Linked PDFs, external websites and private research are not indexed.',countBoundary:'Search entries and collection counts overlap. They are not a unique-investigation total.',collections:Object.entries(collectionNames).map(([id,title])=>({id,title,count:documents.filter(d=>d.collections.includes(id)).length})),documents};
put('v2/library-index.v1.json',JSON.stringify(index)+'\n');
const searchBody='<h1>Search Pueblo research</h1>'+p('Find the story, earlier records and related institutions. Each result keeps its collection, date and evidence limits.')+'<form id="library-form" role="search"><label for="library-query">What would you like to understand?</label><input type="search" id="library-query" name="q" maxlength="180" placeholder="Try county budget, water, jobs or museums"><label for="library-collection">Choose a collection</label><select id="library-collection" name="collection"><option value="">All collections</option>'+index.collections.map(c=>'<option value="'+c.id+'">'+esc(c.title)+' ('+c.count+')</option>').join('')+'</select><button type="submit">Search research</button></form><p id="library-status" role="status">Search loads only public site content. No account is needed.</p><div id="library-results"></div><noscript><p>JavaScript search is unavailable. Browse the complete collections below. All dated issue and subject pages can be read without JavaScript.</p></noscript>'+section('collections','Browse the collections','<ul>'+[['Current-watch stories','/v2/now.html'],['All subject guides','/v2/index.html#explore'],['Curated reports','/reports-static.html'],['Living research','/living-research.html'],['Historical issue records','/issues.html'],['Connected issue records','/connections.html'],['Institutions and identity gaps','/v2/reconciliation.html#entities'],['Complete existing page directory','/site-inventory.html']].map(([t,u])=>'<li>'+a(t,u)+'</li>').join('')+'</ul>'+p(index.scope)+p(index.countBoundary));
put('v2/library.html',shell('Search Pueblo research','Search dated public reports, historical issues, connected records and institutions.',searchBody,'v2/library.html','<script defer src="/v2/library-search-core.js"></script><script defer src="/v2/library.js"></script>'));
const states=Object.fromEntries([...new Set(cross.rows.map(r=>r.state))].sort().map(s=>[s,cross.rows.filter(r=>r.state===s).length]));
const unresolved=graph.entities.filter(e=>/unresolved|unconfirmed/i.test(e.identity_state));
const missing=historical.issues.filter(i=>!i.availableSourceUrls?.length);
const summary={schema:'qp.archive-reconciliation.v1',asOf:watch.asOf,counts:inv.counts,crosswalkStates:states,unmappedHistoricalSourceRecords:missing.map(i=>i.id),unresolvedEntityLabels:unresolved.map(e=>e.id),boundary:'Coverage audit only. Candidate matches are not approved merges. Institutional labels do not verify a legal entity or current officeholder.'};
put('v2/reconciliation.v1.json',JSON.stringify(summary,null,2)+'\n');
let reconciliation='<h1>Research collections and open gaps</h1>'+p('The collections cover different parts of Pueblo research. Their counts overlap and must not be added into a unique-investigation total. Every original identity is preserved.')+'<table><caption>Separate source inventories</caption><thead><tr><th scope="col">Collection</th><th scope="col">Records</th></tr></thead><tbody>'+[['Historical issues',historical.issues.length],['Connected issues',graph.issues.length],['Identity crosswalk rows',cross.rows.length],['Living research readings',living.rows.length],['Curated reports',canonical.reports.length],['Institutional labels',graph.entities.length]].map(([t,n])=>'<tr><th scope="row">'+esc(t)+'</th><td>'+n+'</td></tr>').join('')+'</tbody></table>';
reconciliation+=section('crosswalk','How identities connect',p(summary.boundary)+Object.entries(states).map(([s,n])=>p(s+': '+n+' rows')).join('')+detail('Inspect every identity crosswalk row','<ul>'+cross.rows.map(r=>'<li>'+esc(r.historicalId||'No historical ID')+' ↔ '+esc(r.graphId||'No connected ID')+' — '+esc(r.state)+(r.historicalTitle?p('Historical: '+r.historicalTitle):'')+(r.graphTitle?p('Connected: '+r.graphTitle):'')+'</li>').join('')+'</ul>'));
reconciliation+=section('source-gaps','Historical source gaps',p(missing.length+' historical records have no mapped source URL in the current source register. This is a recorded coverage gap, not proof that source material does not exist.')+detail('Open the records with missing source mappings','<ul>'+missing.map(i=>'<li>'+a(i.id+' — '+i.title,'/issues.html#'+encodeURIComponent(i.id))+'</li>').join('')+'</ul>'));
reconciliation+=section('entities','Institutions, stakeholder groups and authority',p('These are registry labels. Grouped stakeholders, unresolved identities and verified organizations must not be presented as interchangeable people or current officeholders. '+unresolved.length+' labels explicitly retain an unresolved or unconfirmed status.')+graph.entities.map(e=>'<article id="'+esc(e.id)+'"><h3>'+esc(e.name)+'</h3>'+p(e.kind+' · '+e.identity_state)+(e.source_url?'<p>'+a('Source lead for review',e.source_url)+'</p>':'')+p('Stable registry ID: '+e.id)+'</article>').join(''));
reconciliation+=section('downloads','Download the original registers','<ul>'+Object.entries(inv.registers).map(([t,u])=>'<li>'+a(t,'/'+u)+'</li>').join('')+'</ul>'+p('No merge, new authority assignment or source verification is performed by this page.'));
put('v2/reconciliation.html',shell('Research collections and open gaps','Distinct collection identities, source gaps and institutional identity status.',reconciliation,'v2/reconciliation.html'));
let landing=read('v2/index.html');
landing=landing.replaceAll(/\.\/subject\.html\?subject=([a-z-]+)/g,(_,slug)=>subjectURL(slug));
if(!landing.includes('id="full-library"'))landing=landing.replace('<section class="section wrap" id="help">','<section class="section wrap" id="full-library"><h2>Go deeper in the research library</h2><p>Search current stories, earlier reports, historical issues and institutional labels. Dates, separate identities and research gaps stay visible.</p><p><a href="/v2/library.html">Search the full public research library</a> · <a href="/v2/reconciliation.html">See collections and open gaps</a></p></section><section class="section wrap" id="help">');
if(!landing.includes('rel="canonical"'))landing=landing.replace('<title>','<link rel="canonical" href="https://qpueblo.pages.dev/v2/"><link rel="icon" href="/assets/pueblo-mark.webp"><title>');
put('v2/index.html',landing);
let now=read('v2/now.html');
const staticNow=section('featured','Top 10 developments to follow in Pueblo',p('Editorial priorities, not measured popularity. Read the source edition and distinguish proposed decisions from final outcomes.')+'<div class="change-grid">'+watch.items.map((i,n)=>'<article class="change-card"><p class="eyeline">Issue '+(n+1)+'</p><h2>'+esc(i.title)+'</h2>'+p(i.lead)+p(i.stateLabel+' · '+i.asOf)+'<p>'+a('Read the full story and check the sources',issueURL(i.slug))+'</p></article>').join('')+'</div>')+section('other','Other developments to follow','<ul>'+watch.secondaryItems.map(i=>'<li>'+a(i.title,issueURL(i.slug))+'</li>').join('')+'</ul>')+'<p>'+a('Search the full research library','/v2/library.html')+'</p>';
now=now.replace(/<div id="now-root" aria-live="off">[\s\S]*?<\/div><\/main>/,'<div id="now-root" aria-live="off">'+staticNow+'</div></main>');
put('v2/now.html',now);
// Include every generated read in the sitemap without altering legacy entries.
let sitemap=read('sitemap.xml').replace(/<url><loc>https:\/\/qpueblo\.pages\.dev\/v2[^<]*<\/loc>(?:<lastmod>[^<]*<\/lastmod>)?<\/url>\s*/g,'');
sitemap=sitemap.replace('</urlset>',[...outputs.keys()].filter(p=>p.endsWith('.html')).map(route=>'<url><loc>https://qpueblo.pages.dev/'+route+'</loc><lastmod>'+watch.asOf+'</lastmod></url>').join('\n')+'\n</urlset>');
put('sitemap.xml',sitemap);
const manifest={schema:'qp.v2.publication-build.v1',asOf:watch.asOf,automaticPublication:false,humanEditorialApproval:'PENDING',engineeringBuild:'STATIC_REVIEW_CANDIDATE',generatedReadingPages:subjects.length+issues.length,searchEntries:documents.length,counts:inv.counts,collectionBoundary:index.countBoundary,generatedFiles:[...outputs].filter(([p])=>p!=='sitemap.xml').map(([file,content])=>({file,sha256:hash(content)}))};
put('v2/publication-build.v1.json',JSON.stringify(manifest,null,2)+'\n');
let failures=0;
for(const [file,content] of outputs){
 if(process.argv.includes('--check')){if(!fs.existsSync(path.join(root,file))||read(file)!==content){console.error('STALE '+file);failures++;}}
 else{fs.mkdirSync(path.dirname(path.join(root,file)),{recursive:true});fs.writeFileSync(path.join(root,file),content);}
}
console.log(JSON.stringify({generated:outputs.size,readingPages:manifest.generatedReadingPages,searchEntries:documents.length,stale:failures}));
if(failures)process.exitCode=1;
