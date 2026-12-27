// Derived public-estate continuity checks; no autonomous fetching, merging or publishing.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {projectLinks} from './project-public-links.mjs';
const policy=createRequire(import.meta.url)('../public/v2/public-link-policy.js');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const decode=s=>s.replace(/&amp;/g,'&').replace(/&#39;|&apos;/g,"'").replace(/&quot;/g,'"');
const digest=s=>createHash('sha256').update(s).digest('hex');
const link=(u,t)=>'<a href="'+esc(u)+'">'+esc(t)+'</a>';
const base='https://qpueblo.pages.dev';
export function reconcileHomes(queue,available,library){
 const docs=new Map(library.map(x=>[x.id,x])), records=[],ids=new Set();
 const assignments=new Map((queue.homeAssignments||[]).map(r=>[r.intakeId,r.homeRoutes]));
 const exists=u=>typeof u==='string'&&u.startsWith('/')&&!u.startsWith('//')&&available.has(new URL(u,base).pathname.slice(1));
 const add=(id,kind,title,explicit=[],fallback=[],parent=null)=>{
  assert(!ids.has(id),'Duplicate continuity identity: '+id);ids.add(id);
  const routes=[...new Set(explicit)],homes=routes.filter(exists),missing=routes.filter(u=>!exists(u));
  const candidates=[...new Set(fallback)].filter(exists).filter(u=>!homes.includes(u));
  records.push({id,kind,title,parent,homes,candidates,missing,state:homes.length?'READING_HOME_PRESENT':candidates.length?'CANDIDATE_HOME_REVIEW':'DORMANT_NO_HOME',verification:'Not factual verification or claim completion'});
 };
 for(const r of queue.historical||[])add('historical:'+r.id,'historical',r.title,[docs.get('historical:'+r.id)?.url].filter(Boolean));
 for(const r of queue.graph||[])add('connected:'+r.id,'connected',r.title,[docs.get('connected:'+r.id)?.url].filter(Boolean));
 for(const r of queue.routes||[])add('route:'+r.route,'route',r.title,['/'+r.route]);
 for(const edition of queue.intakeAmendments||[])for(const r of edition.records||[]){
  const candidates=[...(r.relatedRouteCandidates||[]).map(u=>u.startsWith('/')?u:'/'+u),...(r.candidateIssueIds||[]).flatMap(id=>[docs.get('historical:'+id)?.url,docs.get('connected:'+id)?.url].filter(Boolean)),...(r.subjects||[]).map(s=>'/v2/kos/'+s+'.html')];
  add('intake:'+r.intakeId,r.kind||'shard',r.title,[...(r.homeRoutes||[]),...(assignments.get(r.intakeId)||[])],candidates,r.parentIntakeId?'intake:'+r.parentIntakeId:null);
 }
 for(const r of records)if(r.parent)assert(ids.has(r.parent),'Missing splinter parent: '+r.id);
 return records;
}
export function duplicateGroups(records){
 const groups=new Map();
 for(const r of records){if(typeof r.text!=='string'||!r.text.trim())continue;const hash=digest(r.text.normalize('NFC').replace(/\r\n/g,'\n'));if(!groups.has(hash))groups.set(hash,[]);groups.get(hash).push(r.id);}
 return [...groups].filter(([,ids])=>ids.length>1).map(([sha256,ids])=>({sha256,ids:ids.sort(),disposition:'REVIEW_ONLY_PRESERVE_IDENTITIES'}));
}
export function compareSnapshots(previous,current){
 if(!previous||previous.schema!=='qp.research-continuity.v1')return {state:'BASELINE_NOT_AVAILABLE',added:null,changed:null,removed:null,unchanged:null};
 const a=new Map(previous.fingerprints.map(x=>[x.id,x.sha256])),b=new Map(current.fingerprints.map(x=>[x.id,x.sha256]));
 const added=[],changed=[],removed=[],unchanged=[];
 for(const [id,hash] of b){if(!a.has(id))added.push(id);else if(a.get(id)===hash)unchanged.push(id);else changed.push(id);}
 for(const id of a.keys())if(!b.has(id))removed.push(id);
 return {state:added.length||changed.length||removed.length?'RESEARCH_CONTENT_CHANGED':'SAME_RESEARCH_FINGERPRINTS',added,changed,removed,unchanged};
}
export function projectResearchContinuity({stageRoot,read,write,paths,sourceCommit,queue}){
 const load=p=>JSON.parse(read(p)), available=new Set(paths), library=load('v2/library-index.v1.json');
 const records=reconcileHomes(queue,available,library.documents);
 const papers=[...load('v2/research-papers.v1.json').papers,...load('v2/research/knowledge-editions.v1.json').papers,...load('v2/research/aspen-acres-packets.v1.json').papers];
 assert.equal(new Set(papers.map(p=>p.id)).size,papers.length,'Repeated paper identity');
 const pdf=load('v2/pdfs/manifest.json'),pdfs=new Map(pdf.entries.map(e=>[e.id,e]));
 const papersWithoutPdf=papers.filter(p=>!pdfs.has(p.id)).map(p=>p.id);
 const links=new Map();let nonPublicOrPermission=0;
 function source(raw,home,title){
  if(typeof raw!=='string'||!/^https:\/\//i.test(raw))return;
  const u=decode(raw), result=policy.classify(u);
  if(result.status==='block'||result.reason==='permission-or-redirect-review'){nonPublicOrPermission++;return;}
  const url=new URL(u);if(url.hostname==='qpueblo.pages.dev')return;
  if(!links.has(u))links.set(u,{url:u,host:url.hostname,homes:new Set(),titles:new Set()});
  links.get(u).homes.add(home);if(typeof title==='string'&&title.trim())links.get(u).titles.add(title.trim());
 }
 // Already public anchors only, plus references in registered public paper editions.
 for(const p of paths.filter(p=>p.endsWith('.html')))for(const m of read(p).matchAll(/<a\b[^>]*\bhref\s*=\s*(["'])([^"']+)\1/gi))source(m[2],'/'+p);
 for(const p of papers)for(const s of p.sources||[])source(s.url,p.url,s.title);
 const list=[...links.values()].map(x=>({...x,homes:[...x.homes].sort(),titles:[...x.titles].sort()})).sort((a,b)=>a.host.localeCompare(b.host)||a.url.localeCompare(b.url));
 const hosts=new Map();for(const s of list){if(!hosts.has(s.host))hosts.set(s.host,[]);hosts.get(s.host).push(s);}
 const duplicates=duplicateGroups(papers), fingerprints=[
  ...papers.map(p=>({id:p.id,sha256:digest(JSON.stringify([p.edition,p.status,p.text,p.sources]))})),
  ...records.map(r=>({id:r.id,sha256:digest(JSON.stringify(r))})),
  ...list.map(s=>({id:'source:'+digest(s.url),sha256:digest(JSON.stringify(s))})),
  {id:'entity-directory',sha256:digest(read('v2/who-what.html'))}
 ].sort((a,b)=>a.id.localeCompare(b.id));
 assert.equal(new Set(fingerprints.map(x=>x.id)).size,fingerprints.length,'Repeated fingerprint identity');
 const count=state=>records.filter(r=>r.state===state).length;
 const explicitMissing=records.filter(r=>r.kind==='shard'||r.kind==='splinter').flatMap(r=>r.missing.map(route=>({id:r.id,route})));
 assert.equal(explicitMissing.length,0,'Explicit shard reading home missing from staged release');
 const receipt={schema:'qp.research-continuity.v1',sourceCommit,boundary:'Public repository and staged site only. Homes are navigational; URLs are not freshly checked online. No private intake, factual certification or automatic publication.',counts:{queueRecords:records.length,readingHome:count('READING_HOME_PRESENT'),candidateHome:count('CANDIDATE_HOME_REVIEW'),dormant:count('DORMANT_NO_HOME'),papers:papers.length,pdfs:pdf.entries.length,papersWithoutPdf:papersWithoutPdf.length,sourceLinks:list.length,sourceHosts:hosts.size,nonPublicOrPermissionOccurrences:nonPublicOrPermission,entityCards:(read('v2/who-what.html').match(/data-entity-card\b/g)||[]).length,duplicateTextGroups:duplicates.length},fingerprints,duplicateGroups:duplicates,papersWithoutPdf,homeAssignments:records.map(({id,kind,parent,homes,candidates,state})=>({id,kind,parent,homes,candidates,state})),homeGaps:records.filter(r=>r.state!=='READING_HOME_PRESENT'||r.missing.length).map(({id,kind,state,missing})=>({id,kind,state,missing})),editionBoundary:'Original dates and source hashes retained; same text or topic does not merge identities. Earlier approved release remains rollback evidence.'};
 // The public source directory indexes only navigable public URLs. No restricted queue text.
 const rows=[...hosts].map(([host,items])=>'<details><summary>'+esc(host)+' ('+items.length+' links)</summary><ul>'+items.map(s=>'<li>'+link(s.url,s.titles[0]||(new URL(s.url).pathname==='/'?host:new URL(s.url).pathname.slice(0,180)))+'<p class="micro">Used in '+s.homes.length+' public reading locations'+(s.homes.find(h=>available.has(new URL(h,base).pathname.slice(1)))?' · '+link(s.homes.find(h=>available.has(new URL(h,base).pathname.slice(1))),'Open a related reading'):'')+'</p></li>').join('')+'</ul></details>').join('');
 const url='/v2/research-sources.html',title='Research sources and connections';
 const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+' | Q Pueblo</title><link rel="stylesheet" href="/v2/site.css"><script defer src="/v2/public-link-policy.js"></script></head><body><a class="skip" href="#main">Skip to content</a><header class="site"><div class="wrap nav-inner"><a class="brand" href="/">Q Pueblo</a><nav aria-label="Navigation">'+link('/','Home')+' · '+link('/v2/library.html','Research library')+' · '+link('/v2/who-what.html','Organizations')+'</nav></div></header><main id="main" class="wrap story-shell"><h1>'+title+'</h1><p>Find the original public links used in Q Pueblo research, grouped by website. A listed link is not an endorsement or proof that its information is current. External sites may change or require access.</p><p>'+list.length+' distinct source and resource URLs across '+hosts.size+' websites. '+receipt.counts.entityCards+' dated organization and stakeholder entries. '+papers.length+' registered research editions; '+pdf.entries.length+' PDF editions. These are overlapping collections, not a count of unique investigations.</p><p>'+link('/v2/who-what.html','Explore people, organizations and projects')+' · '+link('/v2/pdfs/index.html','Browse research PDFs')+' · '+link('/v2/records-access.html','Understand evidence gaps')+'</p><h2>Browse original public websites</h2>'+rows+'<p>Excluded navigation destinations are not added here. Original research and evidence dates are preserved; this directory does not perform live external link checks.</p></main></body></html>\n';
 write(url.slice(1),projectLinks(html).html);
 write('v2/research-sources.v1.json',JSON.stringify({schema:'qp.public-research-sources.v1',boundary:'Public navigation URLs; original availability and authority not freshly verified.',sources:list},null,2)+'\n');
 const card='<section class="section wrap" id="research-source-directory"><h2>Sources, people and research</h2><p>'+link(url,'Browse the original public links')+' · '+link('/v2/who-what.html','People, organizations and projects')+' · '+link('/v2/pdfs/index.html','Research PDFs')+'</p></section>';
 for(const route of ['index.html','v2/index.html','v2/library.html','v2/who-what.html']){
  const h=read(route);assert(!h.includes('id="research-source-directory"'));
  if(route==='index.html'||route==='v2/index.html'){const re=/<section\b[^>]*id="contact-pueblo"[^>]*>/;assert(re.test(h));write(route,h.replace(re,m=>card+m));}
  else {assert(h.includes('</main>'));write(route,h.replace('</main>',card+'</main>'));}
 }
 const entry={id:'route:research-sources',title,url,collections:['pages'],edition:'2026-12-12',editionMeaning:'Directory introduced December 12; derived each build from dated public sources',status:'Public source index; external availability not reverified',recordIds:[],text:'Browse public original sources, source links, organizations, projects, institutions, research evidence and PDFs. Dated links are not a current verification.'};
 assert(!library.documents.some(d=>d.id===entry.id||d.url===url));library.documents.push(entry);
 const pages=library.collections.find(x=>x.id==='pages');if(pages)pages.count=library.documents.filter(x=>x.collections?.includes('pages')).length;
 write('v2/library-index.v1.json',JSON.stringify(library)+'\n');
 write('v2/research-continuity.v1.json',JSON.stringify(receipt,null,2)+'\n');
 console.log('QP_RESEARCH_CONTINUITY '+JSON.stringify(receipt.counts));
 return receipt;
}
