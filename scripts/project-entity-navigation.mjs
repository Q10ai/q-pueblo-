// Build a public, read-only subject/entity directory from existing dated records.
// No inferred authority, personal contact collection, or new factual certification.
import fs from 'node:fs';
import path from 'node:path';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(u,t)=>'<a href="'+esc(u)+'">'+esc(t)+'</a>';
const safe=u=>{try{const x=new URL(u);return x.protocol==='https:'&&!x.username&&!x.password;}catch{return false;}};
const record=id=>'/v2/record.html?id='+encodeURIComponent('connected:'+id);
const ent=id=>'/v2/who-what.html#'+encodeURIComponent(id);
const groups={governance:['governance','fiscal'],money:['fiscal'],economy:['economy'],energy:['utilities'],water:['utilities'],help:['housing','safety','education'],housing:['housing'],healthcare:['safety'],social:['housing','safety'],education:['education'],safety:['safety'],law:['governance','safety'],infrastructure:['infrastructure'],agriculture:['economy','utilities'],environment:['utilities','safety'],'state-federal':['governance','fiscal'],recreation:['culture'],culture:['culture'],history:['culture'],places:['housing','governance'],media:['governance','future'],solutions:['governance','economy'],ai:['future'],'ai-rights':['future','governance'],kos:['future']};
// Associations below are drawn from existing November 30 authored papers, not independently reverified.
const newer=[
 ['advance-pueblo','Advance Pueblo','Economic development stakeholder','regional-resource-economy-2026-11-30','Named regional development participant; exact legal identity and contracts require review.','economy'],
 ['ecoasis','Ecoasis AgTech Park','Proposed project','ecoasis-2026-11-30','Proposed greenhouse/computing campus; not an approved operating facility.','economy utilities'],
 ['little-leaf','Little Leaf Farms','Business / separate development','regional-resource-economy-2026-11-30','Separate greenhouse development; proposed and realized outcomes differ.','economy utilities'],
 ['falcon','Project Falcon','Recruitment project','project-falcon-2026-11-24','Project name; legal counterparty and delivered outcomes need underlying agreements.','economy fiscal'],
 ['cloudbreak','Cloudbreak battery storage','Infrastructure project','regional-resource-economy-2026-11-30','Separate grid infrastructure, not a data center.','utilities economy'],
 ['fujifilm','FUJIFILM Electronic Materials — Pueblo facility','Business / facility','sap-pueblo-2026-11-30','Employer-described SAP maintenance use; no specific contract established.','economy future'],
 ['sap','SAP','Technology supplier','sap-pueblo-2026-11-30','Supplier discussed in research; local contract terms unverified.','future'],
 ['oit','Colorado Office of Information Technology','State agency','mycolorado-cybersecurity-2026-11-30','State incident response and dated statements.','future governance'],
 ['mycolorado','myColorado','State digital service','mycolorado-cybersecurity-2026-11-30','Service involved in reported incident; not a separate legal entity.','future'],
 ['county-human-services','Pueblo County Human Services Department','County department','cccap-pueblo-2026-11-30','Local child care assistance administration; current eligibility needs confirmation.','housing education'],
 ['cdec','Colorado Department of Early Childhood','State agency','cccap-pueblo-2026-11-30','State child care program and budget context.','education housing'],
 ['api','API — airport lease counterparty label','Historical counterparty lead','pueblo-airport-hangar-2026-11-26','Lease party described in research; exact legal identity and signed terms outstanding.','infrastructure fiscal'],
 ['airport-users','Airport Users Group','Stakeholder group','pueblo-airport-hangar-2026-11-26','Attributed tenant position; not an inventory of all tenants.','infrastructure'],
 ['faa','Federal Aviation Administration','Federal agency','pueblo-airport-hangar-2026-11-26','Airport compliance context; exact applicability requires review.','infrastructure governance'],
 ['convention-center','Pueblo Convention Center','Public facility','pura-finance-2026-11-30','Facility named in meeting and financial research.','fiscal economy culture'],
 ['rise-pueblo','RISE Pueblo','Project / organization label','pura-finance-2026-11-30','Named agenda item; no approval inferred.','economy fiscal housing']
];
export function projectEntityNavigation({sourceRoot,read,write}){
 const load=p=>JSON.parse(fs.readFileSync(path.join(sourceRoot,p),'utf8'));
 const graph=load('data/qp-three-hop-2026-11-13.json'),cfg=load('data/qp-governance-index-input-v1.json'),profiles=load('data/qp-governance-profiles-2026-11-14.json'),priority=load('data/qp-priority-navigation-2026-11-19.json'),reports=load('data/qp-current-reports.json'),subjects=load('v2/subjects.v1.json').subjects,papers=load('v2/research-papers.v1.json').papers;
 const rows=new Map(),byReport=new Map(reports.reports.map(r=>[r.slug,r])),byPaper=new Map(papers.map(p=>[p.id.replace(/^paper:/,''),p]));
 const put=x=>{if(rows.has(x.id))throw Error('Duplicate entity '+x.id);rows.set(x.id,{...x,groups:new Set(x.groups||[]),issues:[],relations:[],papers:[],members:[]});};
 for(const e of graph.entities)put({id:e.id,name:e.name,kind:e.kind,description:e.identity_state,source:e.source_url,date:graph.created||'2026-11-13'});
 for(const e of cfg.additions)put({id:e.id,name:e.name,kind:e.kind,description:e.description,source:e.url,date:cfg.edition});
 for(const i of graph.issues)for(const edge of i.edges||[]){const e=rows.get(edge.entity_id);if(!e)throw Error('Missing graph endpoint');e.issues.push({id:i.id,title:i.title,role:edge.role,state:edge.state});}
 for(const group of priority.groups)for(const id of group.entities||[])rows.get(id)?.groups.add(group.id);
 for(const e of priority.entityCrosswalk||[])for(const group of [...(e.groupIds||[]),...(e.editorialGroupIds||[])])rows.get(e.id)?.groups.add(group);
 for(const group of priority.groups){const ids=new Set(group.primaryIssueIds||[]);for(const e of rows.values())if(e.issues.some(i=>ids.has(i.id)))e.groups.add(group.id);}
 for(const [report,ids] of Object.entries(cfg.reportEntities||{})){const doc=byReport.get(report);if(!doc)continue;for(const id of ids){const e=rows.get(id);if(e)e.relations.push({label:doc.title,description:'Named in the dated report mapping; specific role depends on the records.',url:doc.sources?.find(s=>safe(s.url))?.url,date:doc.date});}}
 for(const rel of cfg.relationships){const f=rows.get(rel.from),t=rows.get(rel.to),doc=byReport.get(rel.report);if(!f||!t)throw Error('Unknown relationship endpoint');const url=doc?.sources?.find(s=>rel.sourceIds.includes(s.id)&&safe(s.url))?.url;f.relations.push({label:t.name,target:t.id,description:rel.role+' — '+rel.boundary,date:rel.asOf,url});t.relations.push({label:f.name,target:f.id,description:'From '+f.name+': '+rel.role+' — '+rel.boundary,date:rel.asOf,url});}
 for(const p of profiles.profiles){
  if(!rows.has(p.id))put({id:p.id,name:p.name,kind:'Dated institution / office profile',description:p.work,source:p.source,date:profiles.checked});
  const e=rows.get(p.id);e.members=p.members||[];e.profile=p; if(!e.groups.size)e.groups.add(p.id==='directory-chamber'?'economy':'governance');
 }
 for(const [id,name,kind,paper,description,group] of newer){const p=byPaper.get(paper);if(!p)continue;put({id:'lead-'+id,name,kind,description,date:p.edition,groups:group.split(' ')});rows.get('lead-'+id).papers.push(p);}
 const all=[...rows.values()].sort((a,b)=>a.name.localeCompare(b.name));
 const memberCount=all.reduce((n,e)=>n+e.members.length,0);
 const cards=all.map(e=>{
  const title=esc(e.name),kind=esc(e.kind),description=esc(e.description||'Dated research label; exact responsibility remains unverified.');
  const profile=e.profile?'<p>'+esc(e.profile.work)+' — dated '+esc(profiles.checked)+'. Current roles may differ.</p>':'';
  const members=e.members.length?'<h3>People named in the dated public role profile</h3><ul>'+e.members.map(([n,r])=>'<li>'+esc(n)+' — '+esc(r)+'</li>').join('')+'</ul>':'';
  const official=safe(e.source)?'<p>'+link(e.source,'Original or official source')+'</p>':'';
  const relations=e.relations.length?'<h3>Documented links and report associations</h3><ul>'+e.relations.map(r=>'<li>'+(r.target?link(ent(r.target),r.label):esc(r.label))+': '+esc(r.description)+' ('+esc(r.date||'date not recorded')+')'+(safe(r.url)?' · '+link(r.url,'Source'):'')+'</li>').join('')+'</ul>':'';
  const related=e.issues.length?'<details><summary>Related dated issues ('+e.issues.length+')</summary><ul>'+e.issues.map(i=>'<li>'+link(record(i.id),i.title)+' — '+esc(i.role)+'; '+esc(i.state)+'</li>').join('')+'</ul></details>':'';
  const reading=e.papers.map(p=>'<p>'+link(p.url,p.title)+'</p>').join('');
  return '<article class="qp-entity-reader" data-entity-card id="'+esc(e.id)+'"><p class="micro">'+kind+' · '+esc(e.date||'date not recorded')+'</p><h2>'+title+'</h2><p>'+description+'</p>'+official+profile+members+reading+relations+related+'</article>';
 }).join('');
 const picks=subjects.map(s=>{const ids=groups[s.slug]||[];const list=all.filter(e=>ids.some(g=>e.groups.has(g)));return '<section id="subject-'+esc(s.slug)+'"><h3>'+link('/v2/kos/'+s.slug+'.html',s.title)+'</h3><p>'+list.length+' dated entity / stakeholder labels for related issue groups; not proof of direct involvement in every subtopic.</p><ul class="qp-entity-links">'+list.map(e=>'<li>'+link(ent(e.id),e.name)+'</li>').join('')+'</ul></section>';}).join('');
 const page='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Who and what is involved in Pueblo? | Q Pueblo</title><link rel="stylesheet" href="/v2/site.css"><script defer src="/v2/entity-directory.js"></script></head><body><a class="skip" href="#main">Skip to content</a><header class="site"><div class="wrap nav-inner"><a class="brand" href="/"><img src="/assets/pueblo-mark.webp" alt="" width="57" height="48">Q Pueblo</a><nav class="nav-links" aria-label="Main navigation">'+link('/','Home')+' '+link('/v2/kos/index.html','Topics')+' '+link('/v2/library.html','Search research')+'</nav></div></header><main id="main" class="wrap story-shell"><h1>Who and what is involved in Pueblo?</h1><p>Explore public offices, institutions, businesses, projects and stakeholder labels connected to dated research. Shared topics are not proof of control, affiliation or wrongdoing.</p><p>'+all.length+' source entries and '+memberCount+' dated public-role mentions; overlapping names and grouped labels are not a unique-person or legal-entity count. This is a starting directory, not a complete regional census.</p><label for="entity-find">Find a name, role or issue</label><input id="entity-find" type="search" placeholder="Try PEDCO, roads or a public office" autocomplete="off"><p id="entity-result-status" role="status"></p><ul class="qp-entity-links" id="entity-quick-results" aria-label="Matching names" hidden></ul><p><a href="#entity-subjects">Browse by topic</a> · <a href="#entity-records">Browse every record</a></p><section id="entity-subjects"><h2>Who is connected to each subject?</h2>'+picks+'</section><section id="entity-records"><h2>All available entity records</h2>'+cards+'</section><p>Source editions: November 13–30, 2026. Original documents and corrections take precedence. For missing names, '+link('/#contact-pueblo','share a public source')+'.</p></main></body></html>';
 write('v2/who-what.html',page);
 for(const s of subjects){
  const route='v2/kos/'+s.slug+'.html',html=read(route),ids=groups[s.slug]||[],list=all.filter(e=>ids.some(g=>e.groups.has(g)));
  const panel='<section class="qp-entity-context" id="who-involved"><h2>Who is involved?</h2><p>'+list.length+' dated entity or stakeholder labels from related issue groups. These are research associations, not verified responsibility for every case.</p><ul class="qp-entity-links">'+list.slice(0,6).map(e=>'<li>'+link(ent(e.id),e.name)+'</li>').join('')+'</ul><p>'+link('/v2/who-what.html#subject-'+s.slug,'See all connected names and roles')+'</p></section>';
  if(!html.includes('id="scope"'))throw Error('Missing subject scope: '+s.slug);
  write(route,html.replace('</h1>','</h1><nav class="qp-reading-shortcuts" aria-label="Jump to information"><a href="#scope">Topics and answers</a> <a href="#who-involved">Who is involved?</a> '+link('/v2/library.html','Search research')+'</nav>').replace('</main>',panel+'</main>'));
 }
 for(const route of ['index.html','v2/index.html']){
  const html=read(route),needle='<section class="section wrap qp-resident-needs"';
  if(!html.includes(needle))throw Error('Missing resident navigation: '+route);
  const form=html.match(/<form id="subject-jump-form"[^>]*>[\s\S]*?<\/form>/)?.[0];
  if(!form)throw Error('Missing direct topic selector: '+route);
  const intro=html.match(/<section class="hero" aria-label="Q Pueblo identity and introduction">[\s\S]*?<\/section>/)?.[0];
  if(!intro)throw Error('Missing homepage introduction: '+route);
  const welcome='<section class="hero qp-welcome-scene" aria-label="Q Pueblo identity and introduction"><div class="wrap hero-intro qp-compact-welcome"><div><p class="eyebrow">Pueblo and Southern Colorado · Independent public information</p><h1>Know Pueblo. Help shape its future.</h1><p>From our neighborhoods and the Arkansas River to our steelmaking heritage, Pueblo’s story is still being written. The decisions we make today shape the lives of our families and the opportunities of generations to come.</p><p>Q Pueblo brings together local history, everyday needs, public money, community voices and the choices ahead. Discover what is happening, why it matters, who is involved and what the records show.</p><p class="qp-home-mission">As technology changes our world, we can learn together and make informed choices, with people in control. <a href="#ai-future">Explore Pueblo’s future.</a></p></div></div></section>';
  const direct='<section class="wrap qp-first-discovery" aria-label="Find a Pueblo subject">'+form.replace('Choose a subject','Find a topic')+'<nav class="qp-reading-shortcuts" aria-label="Find information directly">'+link('/v2/kos/index.html','All topics')+' '+link('/v2/who-what.html','Who & what is involved?')+' '+link('/v2/library.html','Search research')+'</nav></section>';
  write(route,html.replace(form,'').replace(intro,welcome).replace(needle,direct+needle));
 }
 console.log('QP_ENTITY_NAVIGATION '+JSON.stringify({entries:all.length,memberMentions:memberCount,sourceAssociations:graph.coverage.associations,subjectPages:subjects.length}));
}
