import {projectPublicLinks} from './project-public-links.mjs';
import {projectQ10Visuals} from './project-q10-visual.mjs';
import {projectSemanticTopicQuality} from './project-semantic-topic-quality.mjs';
import {auditReadingEstate} from './audit-reading-estate.mjs';
import {artworkNames,restoreHomepageTiles} from './project-tile-restoration.mjs';
import {projectReadableDestinations} from './project-readable-destinations.mjs';
import {projectEntityNavigation} from './project-entity-navigation.mjs';
import {projectFreshness} from './project-freshness.mjs';
import {projectPublicLanguage} from './project-public-language.mjs';
// Q Pueblo CLEAN v2-only static release builder and migration verifier.
// Never deploys. Old release remains an independent rollback artifact.
// Candidate contains NO legacy public HTML, directories or research database.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {assertRetainedHistoricalEdition} from './publication-edition.mjs';
import {validateApproval} from './publication-approval.mjs';
import {cleanHistoricPage} from './clean-historical-reader.mjs';
import {projectHomepage,top10TileArt,financeTileArt} from './project-homepage.mjs';
import {projectKnowledge} from './project-public-knowledge.mjs';
import {restorePublicTools} from './restore-public-tools.mjs';
import {projectAnswerDelivery} from './project-answer-delivery.mjs';
import {projectAnswerExtensions} from './project-answer-extensions.mjs';
import {projectIntelligenceCompletion,createPaper} from './project-intelligence-completion.mjs';
import {projectStoryPresentation} from './project-story-publication.mjs';
import {projectIllustratedStories} from './project-illustrated-stories.mjs';
import {projectLocalArt} from './project-local-story-art.mjs';
import {projectBudgetEvidence} from './project-financial-story.mjs';
import {projectInformationHub} from './project-information-hub.mjs';

const ROOT=path.resolve('public');
const arg=key=>{const i=process.argv.indexOf(key);return i<0?null:process.argv[i+1]};
const candidate=process.argv.includes('--candidate');
const sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const out=path.resolve(arg('--out')||'clean-v2-stage');
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
const fileHashes=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(x=>{
 const p=path.join(dir,x.name);
 if(x.isSymbolicLink())throw Error('Symlink prohibited from release');
 return x.isDirectory()?fileHashes(p):[{path:path.relative(out,p).replaceAll(path.sep,'/'),sha256:hash(fs.readFileSync(p))}];
});
const write=(file,data)=>{
 const p=path.join(out,file);fs.mkdirSync(path.dirname(p),{recursive:true});
 fs.writeFileSync(p,data);
};
const read=file=>fs.readFileSync(path.join(out,file),'utf8');
if(!/^[a-f0-9]{40}$/.test(sha))throw Error('Exact commit required');
if(fs.existsSync(out)&&fs.readdirSync(out).length)throw Error('Stage output must be an empty directory');
if(out===process.cwd())throw Error('Output cannot replace checkout');
if(out===ROOT||out.startsWith(ROOT+path.sep))throw Error('Release output cannot modify public source tree');
if(!candidate&&execFileSync('git',['status','--porcelain','--untracked-files=all'],{encoding:'utf8'}).trim())throw Error('Approved release requires exact clean source checkout');
let approval=null;
if(!candidate){
 const file=arg('--approval');
 if(!file)throw Error('Explicit exact-revision publication authorization required');
 approval=JSON.parse(fs.readFileSync(file,'utf8'));
 validateApproval(approval,sha,JSON.parse(fs.readFileSync('public/v2/now-2027.json','utf8')));
}
fs.mkdirSync(out,{recursive:true});
fs.cpSync('public/v2',path.join(out,'v2'),{recursive:true,dereference:false});
const art=['pueblo-mark.webp','pueblo-riverwalk-hero.webp','pueblo-riverwalk-hero-mobile.webp','q-pueblo-approved-logo.jpg','pueblo-entry-art.webp','pueblo-report-art.webp','qp-community-budget-perspectives.svg','ptdio-pueblo-infrastructure.svg'];
for(const asset of art){
 const from=path.join(ROOT,'assets',asset);
 if(!fs.existsSync(from))throw Error('Required Pueblo artwork absent: '+asset);
 write('assets/'+asset,fs.readFileSync(from));
}

const subjectArt=["elections","government","future","budgets","water-energy","utility-rates","community-action","economy","housing","healthcare","winter-housing","education-health","safety","legal-accountability","transport","agriculture","wildfire-recovery","state-federal","learning","heritage","industrial-investment","passenger-rail","research-tools","twin","surveillance"];
if(new Set(subjectArt).size!==25)throw Error('Twenty-five unique subject art files required');
for(const id of subjectArt){
 const relative='subject-icons/'+id+'.webp';
 const from=path.join(ROOT,'assets',relative);
 if(!fs.existsSync(from)||fs.statSync(from).size<1000)throw Error('Subject tile art missing: '+relative);
 write('assets/'+relative,fs.readFileSync(from));
}
// These files are already public illustrations; original rights and public-use rules remain unchanged.
// Dedicated original editorial illustrations for the two separate news entrances.
for(const name of ['qp-news-media','qp-community-pulse','qp-free-resources','qp-ai-safety',...Object.values(top10TileArt).map(x=>x.asset),...Object.values(financeTileArt),'qp-atlas-preview-sheet']){
 const relative='story-tiles/'+name+'.webp';const from=path.join(ROOT,'assets',relative);
 if(!fs.existsSync(from)||fs.statSync(from).size<1000)throw Error('Missing dedicated artwork '+relative);
 write('assets/'+relative,fs.readFileSync(from));
}


// Explicit public-only registry; no raw observations or private records.
write('data/qp-public-technology-observatory-2026-12-05.json',fs.readFileSync('public/data/qp-public-technology-observatory-2026-12-05.json'));
write('_headers',fs.readFileSync('public/_headers'));
// Retain old PUBLIC reference URLs without old scripts, style, forms or data
// fetches. These newly rendered noindex pages are historical, not current.
const historical=[],archiveSkipped=[];
const readingContext={documents:JSON.parse(read('v2/library-index.v1.json')).documents,graph:JSON.parse(fs.readFileSync(path.join(ROOT,'data/qp-three-hop-2026-11-13.json'),'utf8')),groups:JSON.parse(fs.readFileSync(path.join(ROOT,'data/qp-priority-navigation-2026-11-19.json'),'utf8')).groups};
for(const name of fs.readdirSync(ROOT).filter(x=>/^[a-z0-9][a-z0-9_.-]+\.html$/.test(x)&&
  !['index.html','404.html'].includes(x)).sort()){
 try{
  const original=fs.readFileSync(path.join(ROOT,name),'utf8');
  const archival=cleanHistoricPage(name,original,{context:readingContext});
  write(name,archival.html);
  historical.push({route:archival.originalRoute,
   originalContentSha256:archival.originalHash,
   oldByteCount:Buffer.byteLength(original),
   migratedBodyCharacters:archival.bodyCharacters,
   externalReferences:archival.externalSourceLinkCount,
   truncated:archival.truncated,
   archiveState:'HISTORICAL_PUBLIC_FILE_NOT_CURRENT_VERIFIED'});
 }catch{
  archiveSkipped.push(name);
 }
}
// Migrate the one previously public deep research page at its historical URL.
const oldResearchDir=path.join(ROOT,'research');
if(fs.existsSync(oldResearchDir)&&fs.statSync(oldResearchDir).isDirectory()){
 for(const name of fs.readdirSync(oldResearchDir).filter(x=>/^[a-z0-9][a-z0-9_.-]+\.html$/.test(x)).sort()){
  const oldPath='research/'+name;
  try{
   const original=fs.readFileSync(path.join(oldResearchDir,name),'utf8');
   const archival=cleanHistoricPage(oldPath,original,{context:readingContext});
   write(oldPath,archival.html);
   historical.push({route:'/'+oldPath,originalContentSha256:archival.originalHash,
    oldByteCount:Buffer.byteLength(original),
    migratedBodyCharacters:archival.bodyCharacters,
    externalReferences:archival.externalSourceLinkCount,
    truncated:archival.truncated,
    archiveState:'HISTORICAL_PUBLIC_FILE_NOT_CURRENT_VERIFIED'});
  }catch{archiveSkipped.push(oldPath);}
 }
}
// Keep the former public homepage readable at the documented historical URL.
try{
 const oldHome=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
 const homeArchive=cleanHistoricPage('legacy-home.html',oldHome,{context:readingContext});
 write('legacy-home.html',homeArchive.html);
 historical.push({route:'/legacy-home.html',sourceOriginalRoute:'/',
  originalContentSha256:homeArchive.originalHash,
  oldByteCount:Buffer.byteLength(oldHome),
  migratedBodyCharacters:homeArchive.bodyCharacters,
  externalReferences:homeArchive.externalSourceLinkCount,
  truncated:homeArchive.truncated,
  archiveState:'HISTORICAL_PUBLIC_FILE_NOT_CURRENT_VERIFIED'});
}catch{archiveSkipped.push('old-home-to-legacy-home.html');}
write('historical-archive-receipt.json',JSON.stringify({
 schema:'qp.clean-v2.historical-public-text-migration.v1',sourceCommit:sha,
 routes:historical,skipped:archiveSkipped,legacyJSImported:0,
 legacyCSSImported:0,publicArchiveCurrentClaimAuthorization:false
},null,2)+'\n');

// Preserve only explicitly linked, previously public raw source datasets.
// No executable legacy JS or private/unchecked directory crawl is allowed.
const sourceDataFiles=[],blockedSourceData=[];
const refs=new Set();
for(const e of fileHashes(path.join(out,'v2')).filter(x=>x.path.endsWith('.html'))){
 const body=read(e.path);
 for(const m of body.matchAll(/\b(?:href|src)=[\"'](\/data\/[a-zA-Z0-9._-]+\.(?:json|csv|txt))[\"']/g))
  refs.add(m[1].slice(1));
 // Explicit historical research download referenced by the data-center analysis.
 // Preserve the previously public source, not a directory of legacy working files.
 if(/\bhref=["']\/energy-governance-supplement-2026\.md["']/.test(body))
  refs.add('energy-governance-supplement-2026.md');
}
for(const name of [...refs].sort()){
 const original=path.join(ROOT,name);
 try{
  if(!fs.existsSync(original)||!fs.statSync(original).isFile()||
     fs.statSync(original).size>1200000)throw Error('Missing/big data');
  const bytes=fs.readFileSync(original);
  const asText=bytes.toString('utf8');
  if(/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|sk-proj-[A-Za-z0-9]|ghp_[A-Za-z0-9]/.test(asText))
   throw Error('Possible credential');
  if(name.endsWith('.json'))JSON.parse(asText);
  write(name,bytes);
  sourceDataFiles.push({route:'/'+name,sha256:hash(bytes),originalPublicPath:name,
   state:'ORIGINAL_PUBLIC_DATA_RECORD_NOT_REVERIFIED'});
 }catch{blockedSourceData.push(name);}
}
write('source-data-migration-receipt.json',JSON.stringify({
 schema:'qp.clean-v2.public-data-preservation.v1',sourceCommit:sha,
 files:sourceDataFiles,blocked:blockedSourceData,
 privateContentImported:false,executableLegacyFilesImported:false
},null,2)+'\n');
// Preserve the complete original KOS subject page, not an abbreviated directory alias.
if(!fs.existsSync(path.join(out,'v2/kos/kos.html')))throw Error('KOS subject page missing from release');
// Resolve relative links that previously expected the legacy public root.
// Leave genuine v2 navigation unchanged.
for(const f of fileHashes(path.join(out,'v2')).filter(x=>x.path.endsWith('.html'))){
 const current=read(f.path);
 const patched=current.replace(/href=[\"']\.\.\/([a-zA-Z0-9._-]+\.html)([?#][^\"']*)?[\"']/g,(full,filename,suffix='')=>{
  const old=path.join(ROOT,filename);
  const newV2=path.join(ROOT,'v2',filename);
  if(fs.existsSync(old)&&!fs.existsSync(newV2))
   return 'href="/'+filename+suffix+'"';
  return full;
 });
 if(patched!==current)write(f.path,patched);
}
// Resolve the legacy download alias to the living edition while retaining all historical bytes.
// Do not import executable legacy assets or expose an unreviewed directory.
const jailLegacy='municipal-jail-amendment-2026-11-24.md';
const jailCurrent='v2/research/municipal-jail-2026-11-24.txt';
assertRetainedHistoricalEdition(fs.readFileSync(path.join(ROOT,jailLegacy)),fs.readFileSync(path.join(out,jailCurrent)));
for(const f of fileHashes(path.join(out,'v2')).filter(x=>x.path.endsWith('.html'))){
 const current=read(f.path); const patched=current.replaceAll('href="/'+jailLegacy+'"','href="/'+jailCurrent+'"');
 if(patched!==current)write(f.path,patched);
}
// Preserve the legacy source texts and add navigation only in the public projection.
for(const legacy of ['be-ready-pueblo.html','report-aspen-recovery.html','report-aspen-recovery-costs.html','now.html']){
 if(!fs.existsSync(path.join(out,legacy)))continue;
 const page=read(legacy);
 const block='<section><h2>Aspen Acres: Beyond the Fire</h2><p>Explore the major regional historical event, ongoing recovery, preparedness and AI learning.</p><p><a href="/v2/research/aspen-acres.html">Open the complete historical investigation</a></p></section>';
 write(legacy,page.replace('</main>',block+'</main>'));
}
// Add a consistent Qified product entry to published subject and reading pages.
for(const f of fileHashes(path.join(out,'v2')).filter(x=>/^(?:v2\/kos\/|v2\/read\/)[a-z0-9-]+\.html$/.test(x.path)&&!['v2/kos/ask.html','v2/kos/index.html','v2/kos/sources.html'].includes(x.path))){
 const page=read(f.path);
 const heading=page.match(/<h1[^>]*>([^<]+)<\/h1>/i)?.[1]||'Pueblo research';
 const label=heading.replaceAll('&amp;','&').replaceAll('&#39;',"'").replaceAll('&quot;','"');
 const href='/v2/kos/ask.html?q='+encodeURIComponent(label.slice(0,180))+'#qified';
 const section='<section class="kos-wider" aria-label="Qified products"><h2>Qified products</h2><p>Open the available research or make a source-linked product. Use LEAP to prepare for a measurable, achievable outcome; research gaps remain explicit.</p><p><a href="'+href+'">Make a Qified product about this subject</a> · <a href="/v2/leap.html">Prepare a LEAP</a></p></section>';
 write(f.path,page.replace('</main>',section+'</main>'));
}
// Static archive navigation fallback: exact identities from the existing public index.
const staticRecordGroups={'issues.html':'historical:','connections.html':'connected:','governance-entities.html':'entity:'};
const escapeReading=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
for(const [route,prefix] of Object.entries(staticRecordGroups)){
 if(!fs.existsSync(path.join(out,route)))continue;
 const records=readingContext.documents.filter(d=>d.id.startsWith(prefix)).sort((a,b)=>a.title.localeCompare(b.title));
 const block='<section><h2>Browse available public records</h2><p>Earlier indexed records, not necessarily current findings. '+records.length+' entries in this collection.</p><ul>'+records.map(d=>'<li><details class="qp-kos-popout"><summary>'+escapeReading(d.title)+'</summary><p>'+escapeReading(d.status||'Review status not recorded')+' · Edition: '+escapeReading(d.edition||'Not recorded')+'</p>'+'<p>This is a historical research entry, not an authored finding.</p>'+'<p><a href="'+escapeReading(d.url)+'">Read exact record</a> · <a href="/v2/kos/ask.html?q='+encodeURIComponent(d.title.slice(0,180))+'&amp;record='+encodeURIComponent(d.id)+'#qified">Make a Qified product</a></p></details></li>').join('')+'</ul></section>';
 write(route,read(route).replace('</main>',block+'</main>'));
}
// Keep old research dates intact and surface the newer existing editorial watch.
const watch=JSON.parse(read('v2/now-2027.json'));
if(fs.existsSync(path.join(out,'updates.html'))){
 const block='<section><h2>Newer published regional watch</h2><p>Editorial edition '+escapeReading(watch.asOf)+'; not a live feed or a recheck of the archived ledger.</p><ul>'+watch.items.map(i=>'<li><a href="/v2/now.html#issue-'+escapeReading(i.slug)+'">'+escapeReading(i.title)+'</a></li>').join('')+'</ul></section>';
 write('updates.html',read('updates.html').replace('</main>',block+'</main>'));
}
if(fs.existsSync(path.join(out,'report-county-budget-2027.html'))){
 const block='<section><h2>Review status and newer coverage</h2><p>The original report’s November 15, 2026 recheck deadline has passed. Its figures have not been fully reverified for this release. The November 21 regional watch includes a newer dated budget summary. The official county budget directory was checked on November 23, 2026: it lists preliminary budget materials and presentations; its adopted-budget section did not list a document. This directory check does not verify every figure in the earlier report or establish that no adoption has occurred.</p><p><a href="/v2/now.html#issue-county-budget-2027">Read newer budget coverage</a> · <a href="/v2/research/county-budget-recovery-2026.html">Read the full fiscal recovery research paper and LEAP model</a> · <a href="https://county.pueblo.org/budget-and-finance-department/2027-budget">Official county budget directory</a></p></section>';
 write('report-county-budget-2027.html',read('report-county-budget-2027.html').replace('<section class="archive-text">',block+'<section class="archive-text">'));
}
if(fs.existsSync(path.join(out,'topics.html'))){
 const block='<p>The eight earlier cross-system learning entryways and the ten historical issue-library categories are different organizational schemes. The current Q Pueblo homepage has 26 topic entrances.</p>';
 write('topics.html',read('topics.html').replace('<section class="archive-text">',block+'<section class="archive-text">'));
}
// Bring the actual existing public research into the reader and KOS before release verification.
const knowledgeReceipt=projectKnowledge({sourceRoot:ROOT,stageRoot:out,read,write,additionalAuthoredPapers:[createPaper()]});
restorePublicTools({sourceRoot:ROOT,stageRoot:out,read,write});
projectInformationHub({read,write});
projectIntelligenceCompletion({read,write});
projectAnswerDelivery({stageRoot:out,read,write});
projectAnswerExtensions({stageRoot:out,read,write,graph:readingContext.graph,sourceRoot:ROOT});
projectStoryPresentation({stageRoot:out,read,write});
projectBudgetEvidence({read,write});
projectIllustratedStories({stageRoot:out,read,write});
write('v2/site.css',read('v2/site.css')+'\n'+read('v2/answer-delivery.css'));
// Normalize actual Home controls without rewriting deep navigation or provenance.
for(const f of fileHashes(path.join(out,'v2')).filter(x=>x.path.endsWith('.html')&&x.path!=='v2/index.html')){
 const page=read(f.path);
 const patched=page.replace(/(<a class="qp-home-link" href=")\/v2\/index\.html(")/g,'$1/$2').replace(/<a class="brand" href="\/v2\/index\.html"/g,'<a class="brand" href="/" aria-label="Q Pueblo home"');
 if(patched!==page)write(f.path,patched);
}
const homepageWatch=JSON.parse(read('v2/now-2027.json'));
if(JSON.stringify(homepageWatch.items.map(x=>x.id))!==JSON.stringify(homepageWatch.featuredIssueIds))throw Error('Featured order mismatch');
const projection=projectHomepage(read('v2/index.html'),JSON.parse(read('v2/entry-stories.v1.json')).entries,homepageWatch.items);
write('v2/tile-keywords.v1.json',JSON.stringify(projection.keywords)+'\n');
write('v2/index.html',projection.html);
const original=projection.html;
const count=(phrase)=>original.split(phrase).length-1;
if(count('data-entry-card')!==26||count('data-subject-card')!==25)throw Error('Release tile inventory differs from approved 1 + 25 structure');
if(fs.readdirSync(path.join(out,'v2/read')).some(x=>x.startsWith('issue-')))throw Error('Summary release may not contain standalone issue report files');
const rootHome=original
 .replace(/(href|src)="\.\/([^"]*)"/g,'$1="/v2/$2"')
 .replace(/(href|src)="\.\.\/([^"]*)"/g,'$1="/$2"')
;
write('index.html',rootHome);
write('404.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Research page not yet migrated — Q Pueblo</title><link rel="stylesheet" href="/v2/site.css"></head><body><main id="main" class="wrap story-shell"><h1>This research page is being updated</h1><p>The new Q Pueblo site is a separate rebuild. This historical URL is not yet mapped to a verified replacement; the previous edition is preserved separately for recovery.</p><p><a href="/v2/library.html">Search the approved public research library</a> or <a href="/v2/index.html">browse all 25 Pueblo subjects</a>.</p></main></body></html>');
write('robots.txt','User-agent: *\nAllow: /\nSitemap: https://qpueblo.pages.dev/sitemap.xml\n');
projectPublicLanguage({stageRoot:out,read,write});
projectFreshness({stageRoot:out,read,write});
projectLocalArt({read,write,copy:relative=>write('assets/'+relative,fs.readFileSync(path.join(ROOT,'assets',relative))),htmlRoutes:()=>fileHashes(out).filter(x=>x.path.endsWith('.html')).map(x=>x.path)});
projectEntityNavigation({sourceRoot:ROOT,read,write});
projectReadableDestinations({read,write,paths:fileHashes(out).map(x=>x.path)});
// Current-action links must never send readers to a preserved participation archive.
for(const file of fileHashes(out).filter(x=>x.path==='index.html'||(x.path.startsWith('v2/')&&x.path.endsWith('.html')))){
 const html=read(file.path);
 const patched=html.replace(/href=["'](?:\/|\.\.\/|\.\/)?participate\.html(?:#[^"']*)?["']/gi,'href="/#contact-pueblo"');
 if(patched!==html)write(file.path,patched);
}
for(const [route,anchor,label] of [
 ['v2/kos/recreation.html','sports','Find local sports, leagues, races and activities'],
 ['v2/kos/culture.html','arts','Find local artists, performances, churches and festivals'],
 ['v2/kos/economy.html','shopping','Find local shops, specialty markets and restaurants'],
 ['v2/read/subject-recreation.html','sports','Find local sports, leagues and races'],
 ['v2/read/subject-culture.html','arts','Find art, faith, entertainment and festivals']
]){
 const html=read(route);
 if(!html.includes('</main>'))throw Error('Missing current subject main: '+route);
 write(route,html.replace('</main>','<section aria-label="Local activity directory"><h2>Find local activities and services</h2><p><a href="/v2/community-life.html#'+anchor+'">'+label+'</a> · <a href="/v2/community-life.html">Browse the complete community directory</a>.</p></section></main>'));
}
if(!read('index.html').includes('id="contact-pueblo"'))throw Error('Current contact destination missing');
projectSemanticTopicQuality({read,write});
// Permanent subject crosswalk: the investigation is not a news-only item.
{
 const href='/v2/research/dignity-after-death-2026-12-04.html';
 const block='<section class="qp-living-research-link" aria-labelledby="death-care-research-title"><h2 id="death-care-research-title">Funeral services and public accountability</h2><p><a href="'+href+'">Dignity After Death — living investigation</a> · <a href="'+href+'#family-help">Family assistance and cremation records</a></p></section>';
 for(const route of ['v2/kos/healthcare.html','v2/kos/law.html','v2/read/subject-healthcare.html','v2/read/subject-law.html']){
  const page=read(route);
  if(!page.includes('</main>'))throw Error('Missing permanent subject route '+route);
  if(!page.includes('href="'+href+'"'))write(route,page.replace('</main>',block+'</main>'));
 }
}
// Cultural discovery is an additive resident guide, not a new ranked issue or live feed.
{
 const atlas='/v2/cultural-atlas.html';
 const tile='<a class="subject-tile story-entry qp-extra-entrance" href="'+atlas+'"><img class="art" src="/v2/cultural-atlas-art.svg" alt="" width="192" height="192" loading="lazy" decoding="async"><span class="tile-body"><strong class="tile-title">Discover Pueblo — art &amp; culture</strong><span class="tile-question">Find murals, sculptures, artists, neighborhood walks and cultural events.</span></span></a>';
 for(const route of ['index.html','v2/index.html']){
  const page=read(route);
  const marker=/<div class="qp-priority-subjects"><a class="qp-resource-entrance[^"]*"[^>]*>[\s\S]*?<\/a>/;
  if(!marker.test(page))throw Error('Cultural atlas resident tile anchor missing: '+route);
  if(page.includes('href="'+atlas+'"'))throw Error('Duplicate cultural atlas entrance: '+route);
  write(route,page.replace(marker,m=>m+tile));
 }
 for(const route of ['v2/community-life.html','v2/kos/culture.html','v2/read/subject-culture.html','v2/everyday-resources.html','v2/research/pueblo-living-heritage-2026-12-03.html']){
  const page=read(route);
  if(!page.includes('</main>'))throw Error('Cultural atlas related route missing main: '+route);
  write(route,page.replace('</main>','<section aria-label="Discover local art"><h2>Discover Pueblo’s public art and living culture</h2><p><a href="'+atlas+'">Explore murals, artists, cultural events, neighborhood art walks and heritage sources</a>.</p></section></main>'));
 }
 const registry=JSON.parse(read('v2/data/qp-cultural-discovery-2026-12-04.json'));
 const all=[...registry.records,...registry.events];
 if(new Set(all.map(x=>x.id)).size!==all.length||all.some(x=>!x.source.startsWith('https://')||!x.title)||!read('v2/cultural-atlas.html').includes('id="contribute"'))throw Error('Cultural atlas registry failed validation');
}

// Extend the existing living heritage archive with a dated research edition, not a competing category.
{
 const history='/v2/research/pueblo-prohibition-history-2026-12-04.html';
 const block='<section aria-label="Pueblo Prohibition history"><h2>Pueblo during Prohibition: the economy beneath the Steel City</h2><p>Explore legitimate businesses, organized crime, the Baxter Bridge source trail, flood recovery, labor and cultural history. Original case records remain unverified.</p><p><a href="'+history+'">Read the expanded story, research and evidence packet</a></p></section>';
 for(const route of ['v2/research/pueblo-living-heritage-2026-12-03.html','v2/cultural-atlas.html','v2/kos/history.html','v2/read/subject-history.html','v2/economic-heritage.html','v2/kos/culture.html','v2/kos/safety.html','v2/kos/governance.html']){
  const page=read(route);
  if(!page.includes('</main>')||page.includes('href="'+history+'"'))throw Error('Historical research integration anchor missing or duplicate: '+route);
  write(route,page.replace('</main>',block+'</main>'));
 }
 const packet=JSON.parse(read('v2/data/qp-pueblo-prohibition-2026-12-04.json'));
 for(const field of ['claims','sources','lanes','gaps']){
  const items=packet[field];
  if(!Array.isArray(items)||new Set(items.map(x=>x.id)).size!==items.length)throw Error('Historical packet identity check: '+field);
 }
 const ids=new Set(packet.sources.map(x=>x.id));
 if(packet.sources.some(x=>!x.url.startsWith('https://'))||[...packet.claims,...packet.lanes,...packet.gaps].some(x=>(x.sources||x.sourceIds).some(id=>!ids.has(id))))throw Error('Historical packet source closure');
}

// Bessemer: active resident research, not a ranked issue or approved development.
{
 const route='/v2/research/bessemer-creativity-hub.html';
 const data='/data/qp-bessemer-creativity-hub-2026-11-30.json';
 const packet=JSON.parse(read(data.slice(1)));
 if(packet.id!=='QP-CD-BESSEMER-ARTS-20261130'||packet.status!=='community_proposal_unapproved'||!read(route.slice(1)).includes('id="connections"'))throw Error('Bessemer proposal evidence boundary missing');
 const tile='<a class="subject-tile story-entry qp-extra-entrance" href="'+route+'"><img class="art" src="/assets/local-story-art/economic-downtown.webp" alt="" width="384" height="384" loading="lazy" decoding="async"><span class="tile-body"><strong class="tile-title">Bessemer Creativity Hub</strong><span class="tile-question">Could a historic building become a creative hub?</span></span></a>';
 for(const p of ['index.html','v2/index.html']){
  const page=read(p),marker=/<a class="subject-tile story-entry qp-extra-entrance" href="\/v2\/cultural-atlas\.html">[\s\S]*?<\/a>/;
  if(!marker.test(page)||page.includes('href="'+route+'"'))throw Error('Bessemer homepage tile anchor missing or duplicate: '+p);
  write(p,page.replace(marker,m=>m+tile));
 }
 const block='<section aria-label="Bessemer neighborhood creative economy"><h2>Bessemer Creativity Hub</h2><p>A community-originated proposal for the Swartz Building, linked to neighborhood access, historic preservation, public finance, youth learning and environmental feasibility. This is not an approved development or live Twin observation.</p><p><a href="'+route+'">Read the proposal, evidence, illustrative operating costs and connected research</a>.</p></section>';
 for(const p of ['v2/cultural-atlas.html','v2/community-life.html','v2/kos/culture.html','v2/read/subject-culture.html','v2/read/subject-housing.html','v2/read/subject-money.html','v2/read/subject-education.html','twin.html','museums-culture.html','bessemer-creativity-hub.html']){
  const page=read(p);
  if(!page.includes('</main>'))throw Error('Bessemer navigation anchor missing: '+p);
  if(!page.includes('href="'+route+'"'))write(p,page.replace('</main>',block+'</main>'));
 }
}

// Canonical public financial reading: build from existing records, not a competing report.
{
 const county='/v2/research/county-budget-recovery-2026.html',workforce='/v2/research/county-fiscal-workforce-2026-12-04.html';
 const fiscal=read(county.slice(1)),work=read(workforce.slice(1));
 if(!fiscal.includes('id="analysis-4"')||!work.includes('id="community-perspectives"'))throw Error('Financial reading anchors missing');
 const lead='<section id="county-december-crosswalk" class="qp-knowledge-reading"><h2>What the county budget means for Pueblo</h2><p>As of the December 4 research edition, the County is trying to close a projected General Fund gap while protecting essential services. The October preliminary proposal calls for $9.81 million in reductions, including about $4.89 million in the Sheriff’s Office. The reported annual surplus after reductions is $1.26 million. A 1% shortfall in proposed resources would leave only about $33,300 of that margin if costs stayed unchanged.</p><p>These are proposed figures, not audited savings. The union reported 22 targeted full-time patrol and detention positions and offered $1.775 million in concessions. An offer is not a signed agreement or net savings. City police recruitment may help retain workers locally, but it does not automatically replace lost County patrol or detention capacity. Overtime, staffing, training and service coverage determine the actual regional effect.</p><p>The projected opening balance depends on $7 million in anticipated asset-sale receipts and $15 million in anticipated financing. Neither receipt is established by the proposal. Debt payments, restricted funds, lower grant resources and recurring operating costs must be distinguished. A budget surplus is not cash in the bank.</p><p>Residents may face changes in service availability, employment and household stability. The actual effects are not yet measured. The December 10 adoption hearing is the next scheduled decision point; the final appropriation, staffing implementation, financing receipts and 2025 audit remain unresolved in this edition.</p><p><a href="'+county+'#analysis-4">Budget scenarios and financial evidence</a> · <a href="'+workforce+'">Debt, jobs and service continuity</a> · <a href="'+workforce+'#community-perspectives">Residents’ questions and alternatives</a> · <a href="https://county.pueblo.org/budget-and-finance-department/2027-budget">Official budget records and meeting calendar</a> · <a href="https://www.koaa.com/news/pueblo-county-police-union-offers-1-775m-in-concessions-to-save-22-deputy-jobs">Reported union proposal</a> · <a href="/v2/community-resources.html">Find local assistance</a></p></section>';
 const target='v2/kos/money.html';let page=read(target);
 if(!page.includes('<section class="qp-topic-answer"'))throw Error('Public money answer anchor missing');
 page=page.replace('<section class="qp-topic-answer"',lead+'<section class="qp-topic-answer"');
 write(target,page);
 // Every related subject leads to the same substantive reading; no copied reports.
 for(const route of ['v2/kos/safety.html','v2/kos/economy.html','v2/kos/governance.html','v2/read/subject-money.html','v2/read/subject-safety.html']){
  let page=read(route);
  if(!page.includes('</main>'))throw Error('Missing related subject: '+route);
  const ref='<p class="qp-connected-reading"><a href="/v2/kos/money.html#county-december-crosswalk">How County debt, staffing, jobs and services connect</a> — December 4 evidence, financial pressures, alternatives and unresolved decisions.</p>';
  write(route,page.replace('</main>',ref+'</main>'));
 }
}

// December 6 dated regional maintenance edition. No historical edition dates are rewritten.
{
 const ledger={
  "schema": "qp.regional-maintenance-edition.v1",
  "asOf": "2026-12-06",
  "scope": "Dated public-source review; not exhaustive or live. Statuses distinguish reported events, official resources, scheduled events and unresolved outcomes.",
  "records": [
    {
      "id": "county-budget",
      "jurisdiction": "Pueblo County",
      "subject": "Money and services",
      "eventDate": "2026-12-04",
      "status": "reported; final appropriation pending",
      "summary": "County officials face a reported shortfall of nearly $10 million and have announced spending cuts and layoffs. The December 10 hearing is the next reported budget decision.",
      "next": "Reconcile adopted appropriations, fund restrictions, debt, actual cash receipts and service levels. Do not treat projected savings as audited.",
      "sources": [
        "https://www.koaa.com/news/local-news/in-your-community/pueblo/pueblo-county-faces-nearly-10-million-budget-shortfall-commissioners-announce-layoffs-and-spending-cuts",
        "https://county.pueblo.org/budget-and-finance-department/2027-budget"
      ]
    },
    {
      "id": "sheriff-workforce",
      "jurisdiction": "Pueblo County",
      "subject": "Public safety and jobs",
      "eventDate": "2026-12-03",
      "status": "reported union offer; not agreement",
      "summary": "The employee union reports 22 full-time patrol and detention positions targeted and proposes $1.775 million in concessions. Other reported staffing totals use different populations.",
      "next": "Request position-level totals by funded, vacant, filled and separated roles; distinguish concessions, net savings, overtime and capacity.",
      "sources": [
        "https://krdo.com/news/2026/12/03/pueblo-county-budget-public-comment/",
        "https://www.aol.com/articles/pueblo-county-sheriffs-office-cut-002042000.html"
      ]
    },
    {
      "id": "city-budget",
      "jurisdiction": "City of Pueblo",
      "subject": "Money and services",
      "eventDate": "2026-11-24",
      "status": "reported council action",
      "summary": "A late-November meeting transcript reports passage of the 2027 city budget on reconsideration. The city and county budgets are separate.",
      "next": "Retrieve signed city ordinances, adopted schedules and fund-level reconciliation before updating calculator baselines.",
      "sources": [
        "https://coloradorecord.org/pueblo/meetings/46d081be-235d-4caa-881a-1e833d677333",
        "https://www.pueblo.us/92/Finance"
      ]
    },
    {
      "id": "police-recruitment",
      "jurisdiction": "City and County of Pueblo",
      "subject": "Public safety and jobs",
      "eventDate": "2026-12-04",
      "status": "reported recruitment invitation",
      "summary": "City and county officials encouraged affected Sheriff's Office employees to apply to the city police department.",
      "next": "Track official application window, eligibility, hires, city vacancies and residual county coverage separately.",
      "sources": [
        "https://krdo.com/news/2026/12/04/pueblo-sheriff-layoffs-police-hiring/"
      ]
    },
    {
      "id": "police-transition",
      "jurisdiction": "City of Pueblo",
      "subject": "Public safety and governance",
      "eventDate": "2026-12-02",
      "status": "reported future retirement",
      "summary": "Police Chief Chris Noeller announced retirement effective January 18, 2027.",
      "next": "Track appointment authority, interim leadership and actual effective dates.",
      "sources": [
        "https://krdo.com/news/top-stories/2026/12/02/pueblo-police-chief-chris-noeller-announces-retirement/"
      ]
    },
    {
      "id": "jail-agreement",
      "jurisdiction": "City and County of Pueblo",
      "subject": "Public safety and governance",
      "eventDate": "2026-12-01",
      "status": "reported postponed agreement",
      "summary": "A proposed municipal detention agreement was postponed until the incoming sheriff takes office. City officials and the incoming sheriff expressed differing views about timing.",
      "next": "Obtain agreement text, votes, bed capacity, legal obligations, costs and diversion alternatives. No future agreement presumed.",
      "sources": [
        "https://krdo.com/news/2026/12/01/city-of-pueblo-holds-press-conference-following-postponed-vote-to-jail-low-level-criminal-offenders-2/"
      ]
    },
    {
      "id": "crime-center",
      "jurisdiction": "City of Pueblo",
      "subject": "Technology and privacy",
      "eventDate": "2026-12-03",
      "status": "reported grant; procurement not reconciled",
      "summary": "Reporting on police leadership describes a $1 million state grant to expand the Real-Time Crime Center.",
      "next": "Obtain award and contracts; distinguish Genetec, Flock and other vendors; track purpose, retention, access, audit and effectiveness.",
      "sources": [
        "https://www.koaa.com/news/pueblo-police-chief-announces-retirement-after-30-years-with-department"
      ]
    },
    {
      "id": "electric-rates",
      "jurisdiction": "Black Hills Colorado service territory",
      "subject": "Utilities and affordability",
      "eventDate": "2026-12-04",
      "status": "reported hearing; proposed rates",
      "summary": "The December 2 Pueblo PUC hearing occurred. Reporting describes a requested $26.7 million annual revenue increase and illustrative 14.7% or 8.8% bill impacts depending on refunds. These are not final rates.",
      "next": "Retrieve docket, tariff, usage assumptions and final order; update household scenarios separately from actual bills.",
      "sources": [
        "https://www.koaa.com/news/local-news/in-your-community/pueblo/colorado-regulators-hear-public-pushback-on-black-hills-energys-proposed-8-8-rate-hike",
        "https://gooddaypueblo.com/local-news/editions/12-05-2026",
        "https://www.blackhillsenergy.com/billing-and-payments/rates-and-regulatory-information/colorado-rates-and-regulatory-information"
      ]
    },
    {
      "id": "pueblo-west-rates",
      "jurisdiction": "Pueblo West Metropolitan District",
      "subject": "Utilities and affordability",
      "eventDate": "2026-12-14",
      "status": "scheduled; not decided",
      "summary": "Formal consideration of proposed 2027 domestic water and sewer rates is scheduled for December 14 at 5:30 p.m.",
      "next": "Check final resolutions, rate schedule, fixed fees and customer class. Keep Pueblo West separate from Pueblo Water.",
      "sources": [
        "https://www.sdaco.org/transparency-notice?notice=a2xVw0000048HNsIAM",
        "https://pueblowestmetro.us/1639/Water-Sewer-Rates"
      ]
    },
    {
      "id": "coco-tax",
      "jurisdiction": "Front Range Passenger Rail District; Wheat Ridge",
      "subject": "Transport and taxes",
      "eventDate": "2026-12-07",
      "status": "scheduled board meeting; disputed timing",
      "summary": "Wheat Ridge announces January 1, 2027 collection of the 0.333% district tax. Reporting identifies July 2027 in the financing plan. A district meeting is scheduled December 7.",
      "next": "Compare signed resolutions, statutory authority, financing plan, state collection notices and Pueblo-specific instructions. Do not declare the change unlawful without legal evidence.",
      "sources": [
        "https://www.ci.wheatridge.co.us/AlertCenter.aspx?AID=Effective-January-1-2027-the-combined-sa-306",
        "https://www.frprdistrict.com/board-meetings",
        "https://krdo.com/news/2026/11/04/ballot-issue-7a-passes/"
      ]
    },
    {
      "id": "little-leaf",
      "jurisdiction": "City of Pueblo; airport industrial park",
      "subject": "Jobs and development",
      "eventDate": "2026-11-24",
      "status": "reported approval; implementation unverified",
      "summary": "A meeting transcript reports approval of a $6,169,600 incentive agreement with Little Leaf Farms and projected employment exceeding 200 jobs. The project is not equivalent to Ecoasis or Cloudbreak.",
      "next": "Obtain executed agreement, milestones, land records, water and energy requirements, clawbacks and verified job counts.",
      "sources": [
        "https://coloradorecord.org/pueblo/meetings/46d081be-235d-4caa-881a-1e833d677333"
      ]
    },
    {
      "id": "airport-zoning",
      "jurisdiction": "City of Pueblo",
      "subject": "Land and infrastructure",
      "eventDate": "2026-12-14",
      "status": "scheduled hearing",
      "summary": "A meeting summary lists a December 14 hearing on the airport west annexation area rezoning.",
      "next": "Confirm official agenda, ordinances, parcel identities and outcome; do not equate rezoning with completed construction.",
      "sources": [
        "https://coloradorecord.org/pueblo/development/pueblo-memorial-airport-west-annexation-area"
      ]
    },
    {
      "id": "county-resources",
      "jurisdiction": "Pueblo County",
      "subject": "Housing, food and household help",
      "eventDate": "2026-12-06",
      "status": "official resource directory; availability not verified",
      "summary": "County directories provide housing and utility assistance information. LEAP addresses home heating costs for eligible households; it is distinct from Q's planning method.",
      "next": "Check eligibility, actual funding, application status and provider hours; never promise assistance.",
      "sources": [
        "https://www.pueblocounty.gov/human-services-department/housing-programs",
        "https://pueblocounty.gov/human-services/colorado-leap-program",
        "https://county.pueblo.org/board-county-commissioners-office/what-we-are-working"
      ]
    },
    {
      "id": "library-budget",
      "jurisdiction": "Pueblo City-County Library District",
      "subject": "Education and culture",
      "eventDate": "2026-12-08",
      "status": "reported scheduled hearing",
      "summary": "A public notice lists a proposed budget hearing on December 8 at 3:30 p.m. at Rawlings Library.",
      "next": "Confirm agenda, any adoption date, service impacts and final budget.",
      "sources": [
        "https://www.noticeregistry.com/colorado/notice/public-hearing-pueblo-246012"
      ]
    },
    {
      "id": "schools",
      "jurisdiction": "Pueblo School Districts 60 and 70",
      "subject": "Education and governance",
      "eventDate": "2026-10",
      "status": "official state decision; follow-up pending",
      "summary": "The state education board remanded a Pueblo School for the Arts and Sciences charter application to D60 for reconsideration in October.",
      "next": "Check current D60 and D70 board packets, enrollment, school changes and student resources; do not infer December decisions.",
      "sources": [
        "https://ed.cde.state.co.us/newsbureau/newsrelease/sbe-remands-pueblo-application",
        "https://www.pueblod60.org/",
        "https://www.district70.org/"
      ]
    },
    {
      "id": "wastewater-health",
      "jurisdiction": "Pueblo County",
      "subject": "Public health and data",
      "eventDate": "2026-12-06",
      "status": "official dashboard; latest values not retrieved",
      "summary": "PDPHE maintains an aggregate wastewater dashboard for several substances, including fentanyl and naloxone.",
      "next": "Retrieve dated measurements and methodology; wastewater signals are not counts of individual users or proof of neighborhood criminal activity.",
      "sources": [
        "https://county.pueblo.org/public-health-department/substance-use-wastewater-dashboard"
      ]
    },
    {
      "id": "regional-pfas",
      "jurisdiction": "Colorado Springs area — regional comparator, not Pueblo",
      "subject": "Housing and water",
      "eventDate": "2026-12-04",
      "status": "reported concerns; local applicability unverified",
      "summary": "Circle Drive mobile-home residents raised rent, maintenance and PFAS concerns. This is a regional comparison, not evidence of contamination in Pueblo.",
      "next": "Check Pueblo-specific water-system monitoring and official notices independently; do not transfer locations or exposure claims.",
      "sources": [
        "https://www.koaa.com/news/local-news/in-your-community/southeast-side/circle-drive-tenants-seek-solutions-to-rent-water-issues",
        "https://pikespeakbulletin.org/news/the-rent-eats-first-residents-of/"
      ]
    },
    {
      "id": "public-health-budget",
      "jurisdiction": "Pueblo County",
      "subject": "Health and public money",
      "eventDate": "2026-12-22",
      "status": "reported scheduled hearing",
      "summary": "A public notice lists a hearing on the proposed 2027 public health budget.",
      "next": "Confirm official agency notice, adopted budget and service impacts.",
      "sources": [
        "https://www.noticeregistry.com/colorado/city/pueblo?subcategory=Bid+Notice"
      ]
    },
    {
      "id": "heritage",
      "jurisdiction": "City of Pueblo",
      "subject": "Culture and public assets",
      "eventDate": "2026-11",
      "status": "reported continuing dispute",
      "summary": "Meeting summaries describe public discussion over the Heritage Center property and its nonprofit occupants.",
      "next": "Obtain appraisals, agreements, current property status and decision records; distinguish proposed sale from completed conveyance.",
      "sources": [
        "https://www.openpublica.com/pueblo-colorado/meetings",
        "https://coloradorecord.org/pueblo/meetings"
      ]
    },
    {
      "id": "ai-law",
      "jurisdiction": "Colorado; QPueblo applicability review",
      "subject": "AI, privacy and governance",
      "eventDate": "2026-12-06",
      "status": "enacted law; final rules not established in this review",
      "summary": "Colorado SB26-189 addresses automated decision-making technology. The Attorney General describes related rulemaking and chatbot safety protections; the listed October comment deadline has passed.",
      "next": "Retrieve final rules and effective dates before relying on them; map actual QPueblo capabilities, human oversight and public data boundaries. No compliance certification.",
      "sources": [
        "https://leg.colorado.gov/bills/sb26-189",
        "https://coag.gov/ai/"
      ]
    }
  ],
  "dates": [
    {
      "date": "2026-12-07",
      "title": "Rail board meeting, 9 a.m.",
      "recordId": "coco-tax"
    },
    {
      "date": "2026-12-08",
      "title": "Library budget hearing, 3:30 p.m.",
      "recordId": "library-budget"
    },
    {
      "date": "2026-12-10",
      "title": "County budget hearing",
      "recordId": "county-budget"
    },
    {
      "date": "2026-12-14",
      "title": "Pueblo West water and sewer rates, 5:30 p.m.",
      "recordId": "pueblo-west-rates"
    },
    {
      "date": "2026-12-14",
      "title": "Airport-area zoning hearing",
      "recordId": "airport-zoning"
    },
    {
      "date": "2026-12-22",
      "title": "Public health budget hearing",
      "recordId": "public-health-budget"
    },
    {
      "date": "2027-01-18",
      "title": "Announced police chief retirement",
      "recordId": "police-transition"
    }
  ],
  "coverageGaps": [
    "Current provider hours, eligibility and capacity",
    "Complete city and county adopted budgets and audit records",
    "All school, fire, special district and nonprofit meeting outcomes",
    "Individual procurement contracts, payments and project milestones",
    "Full link, calculator, and KOS regression testing",
    "Final Colorado AI rules and actual Q10 applicability"
  ],
  "automationActive": false
};
 const route='v2/december-regional-update-2026-12-06.html', href='/'+route;
 const data='v2/data/qp-regional-maintenance-2026-12-06.json';
 const e=escapeReading;
 if(new Set(ledger.records.map(x=>x.id)).size!==ledger.records.length||ledger.records.some(x=>!x.sources.length||x.sources.some(s=>!s.startsWith('https://')))||ledger.dates.some(x=>!ledger.records.some(r=>r.id===x.recordId)))throw Error('December maintenance evidence closure');
 write(data,JSON.stringify(ledger,null,2)+'\n');
 const cards=ledger.records.map(x=>'<section id="'+e(x.id)+'"><h2>'+e(x.subject)+' — '+e(x.id.replaceAll('-',' '))+'</h2><p><strong>'+e(x.jurisdiction)+'</strong> · '+e(x.eventDate)+' · '+e(x.status)+'</p><p>'+e(x.summary)+'</p><p><strong>What still needs checking:</strong> '+e(x.next)+'</p><ul>'+x.sources.map((s,i)=>'<li><a href="'+e(s)+'">Source '+(i+1)+'</a></li>').join('')+'</ul></section>').join('');
 const calendar='<section id="calendar"><h2>Upcoming decision and implementation dates</h2><p>Check the original notice before attending; these are not completed decisions.</p><ul>'+ledger.dates.map(x=>'<li>'+e(x.date)+' — <a href="#'+e(x.recordId)+'">'+e(x.title)+'</a></li>').join('')+'</ul></section>';
 const gaps='<section><h2>Coverage still missing</h2><ul>'+ledger.coverageGaps.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul><p>QPueblo is an independent, evolving research service, not a government service or an emergency alert feed.</p></section>';
 const page='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>December 6 Pueblo regional update | Q Pueblo</title><link rel="stylesheet" href="/v2/site.css"></head><body><a class="skip" href="#main">Skip to content</a><header class="site"><div class="wrap nav-inner"><a class="brand" href="/">Q Pueblo</a><nav aria-label="Main navigation"><a href="/v2/now.html">Updates</a> · <a href="/v2/library.html">Research library</a> · <a href="/v2/community-resources.html">Find help</a></nav></div></header><main class="wrap story-shell" id="main"><h1>What is changing in Pueblo?</h1><p><strong>December 6, 2026 regional edition.</strong> Public decisions, household costs, jobs, health and local technology. Earlier stories retain their dates; this is a source-linked snapshot, not a live feed or a complete audit.</p><p><a href="/'+data+'">Download source and status ledger (JSON)</a> · <a href="/v2/kos/ask.html">Explore related research with Q</a></p>'+calendar+cards+gaps+'</main><footer class="site-footer"><div class="wrap"><a href="/#contact-pueblo">Suggest a correction</a></div></footer></body></html>';
 write(route,page);
 const links=[['index.html',''],['v2/index.html',''],['v2/now.html',''],['v2/kos/money.html','#county-budget'],['v2/kos/safety.html','#sheriff-workforce'],['v2/kos/governance.html','#ai-law'],['v2/kos/economy.html','#little-leaf'],['v2/kos/healthcare.html','#wastewater-health'],['v2/read/subject-housing.html','#county-resources'],['v2/read/subject-education.html','#schools'],['v2/kos/culture.html','#heritage'],['v2/community-resources.html','#county-resources'],['v2/research/county-budget-recovery-2026.html','#county-budget'],['v2/research/county-fiscal-workforce-2026-12-04.html','#sheriff-workforce']];
 for(const [target,anchor] of links){
  const html=read(target);
  if(!html.includes('</main>')||html.includes('href="'+href+anchor+'"'))throw Error('December update integration target missing or duplicate: '+target);
  const note='<section class="qp-connected-reading" aria-label="December regional update"><h2>December 6 regional update</h2><p><a href="'+href+anchor+'">Read the latest dated research and decision calendar</a>. Includes newer developments, sources and unresolved questions.</p></section>';
  // Keep the homepage tile layout unchanged; current updates get the link immediately after the heading.
  if(target==='index.html'||target==='v2/index.html'){
   const marker='<section class="section wrap" id="regional-priorities"';
   if(!html.includes(marker))throw Error('Current developments homepage anchor missing: '+target);
   write(target,html.replace(marker,note+marker));
  }else write(target,target==='v2/now.html'&&html.includes('</h1>')?html.replace('</h1>','</h1>'+note):html.replace('</main>',note+'</main>'));
 }
}

// Whole-child resident hub: public-source navigation and a separate aggregate research agenda.
{
 const packet={
  "schema": "qp.whole-child.v1",
  "edition": "2026-12-06",
  "scope": "Pueblo County and relevant Colorado resources, prenatal through age 17 with a separate 18–24 transition lane",
  "status": "dated_resource_review_not_live_service_availability",
  "ages": [
    {
      "age": "Pregnancy to 2",
      "groups": [
        "baby",
        "care",
        "health",
        "needs",
        "caregivers"
      ]
    },
    {
      "age": "3–5",
      "groups": [
        "care",
        "disability",
        "play",
        "health"
      ]
    },
    {
      "age": "6–10",
      "groups": [
        "school",
        "play",
        "safety",
        "environment"
      ]
    },
    {
      "age": "11–13",
      "groups": [
        "school",
        "teens",
        "health",
        "play",
        "safety"
      ]
    },
    {
      "age": "14–17",
      "groups": [
        "teens",
        "school",
        "health",
        "safety"
      ]
    },
    {
      "age": "18–24 transition",
      "groups": [
        "teens",
        "disability",
        "needs"
      ]
    }
  ],
  "groups": [
    {
      "id": "urgent",
      "title": "Get help now",
      "summary": "For immediate danger call 911. For mental health crisis call or text 988. Report suspected abuse or neglect to 1-844-264-5437. Safe2Tell is for anonymous safety concerns, not a substitute for emergency response.",
      "links": [
        {
          "name": "County child welfare",
          "url": "https://county.pueblo.org/human-services-department/child-welfare"
        },
        {
          "name": "Pueblo mental health resources",
          "url": "https://pueblocounty.gov/public-health-department/mental-health"
        },
        {
          "name": "Safe2Tell",
          "url": "https://safe2tell.org/"
        }
      ]
    },
    {
      "id": "baby",
      "title": "Pregnancy, babies and toddlers",
      "summary": "Find prenatal and postpartum support, WIC, breastfeeding, safe sleep, immunizations, developmental screening and early intervention. Ask a qualified clinician about medical concerns; resource links are not diagnosis.",
      "links": [
        {
          "name": "Pueblo childhood resources",
          "url": "https://pueblocounty.gov/public-health-department/pueblo-county-childhood-resources"
        },
        {
          "name": "Colorado Bluesky early intervention, birth to three",
          "url": "https://coloradobluesky.org/early-intervention/"
        },
        {
          "name": "Child Health Plan Plus",
          "url": "https://hcpf.colorado.gov/child-health-plan-plus"
        }
      ]
    },
    {
      "id": "care",
      "title": "Childcare and preschool",
      "summary": "Look for licensed providers, check records and current openings, ask about hours, fees, infant care and assistance. Universal preschool and childcare subsidies have different eligibility rules.",
      "links": [
        {
          "name": "PCC child care finder",
          "url": "https://pueblocc.edu/ChildCare"
        },
        {
          "name": "Colorado Shines provider search",
          "url": "https://decl.my.salesforce-sites.com/search"
        },
        {
          "name": "Universal Preschool",
          "url": "https://upk.colorado.gov/"
        },
        {
          "name": "County child care assistance",
          "url": "https://www.pueblocounty.gov/human-services-department/colorado-child-care-assistance-program"
        },
        {
          "name": "Early Childhood Council",
          "url": "https://pueblocc.edu/ChildhoodCouncil"
        }
      ]
    },
    {
      "id": "school",
      "title": "Schools, learning and educational rights",
      "summary": "Find enrollment, school meals, attendance support, transportation, gifted learning, charter and alternative education, homeschooling information, literacy and graduation pathways. Verify requirements with the applicable district.",
      "links": [
        {
          "name": "District 60 family resources",
          "url": "https://www.pueblod60.org/parent-and-family-resources"
        },
        {
          "name": "District 70 student services",
          "url": "https://www.district70.org/district-information/district-departments/student-services"
        },
        {
          "name": "Colorado education data and tools",
          "url": "https://ed.cde.state.co.us/data-and-reporting-tools"
        }
      ]
    },
    {
      "id": "disability",
      "title": "Disability, development and special healthcare needs",
      "summary": "Ask about Child Find, evaluations, IEPs, Section 504 accommodations, assistive technology, speech and occupational therapy, respite and adult-care transitions. Eligibility is determined by the relevant agency.",
      "links": [
        {
          "name": "District 60 Child Find",
          "url": "https://www.pueblod60.org/departments/exceptional-student-services-ess/child-find"
        },
        {
          "name": "District 70 Exceptional Student Services",
          "url": "https://www.district70.org/district-information/district-departments/exceptional-student-services"
        },
        {
          "name": "Pueblo HCP care coordination",
          "url": "https://www.pueblocounty.gov/public-health-department/hcp"
        },
        {
          "name": "Early intervention",
          "url": "https://coloradobluesky.org/early-intervention/"
        }
      ]
    },
    {
      "id": "health",
      "title": "Physical, dental and emotional health",
      "summary": "Find pediatric and preventive care, dental and vision services, health coverage, mental health support, youth substance-use prevention, age-appropriate sexual health information and crisis assistance.",
      "links": [
        {
          "name": "Pueblo childhood resources",
          "url": "https://pueblocounty.gov/public-health-department/pueblo-county-childhood-resources"
        },
        {
          "name": "County mental health resources",
          "url": "https://pueblocounty.gov/public-health-department/mental-health"
        },
        {
          "name": "D60 mental health resources",
          "url": "https://www.pueblod60.org/departments/student-support-services/mental-health"
        },
        {
          "name": "Child Health Plan Plus",
          "url": "https://hcpf.colorado.gov/child-health-plan-plus"
        }
      ]
    },
    {
      "id": "needs",
      "title": "Food, housing and family finances",
      "summary": "Explore WIC, food assistance, school meals, clothing, diapers, housing, utilities and transportation. Students without stable housing may have school enrollment and support protections. Poverty is not by itself proof of neglect.",
      "links": [
        {
          "name": "County family programs",
          "url": "https://www.pueblocounty.gov/human-services-department/family-programs"
        },
        {
          "name": "Pueblo child programs",
          "url": "https://pueblocounty.gov/human-services-department/child-programs"
        },
        {
          "name": "D60 homeless and unaccompanied youth education",
          "url": "https://www.pueblod60.org/departments/federal-programs/mckinney-vento"
        },
        {
          "name": "D70 student services",
          "url": "https://www.district70.org/district-information/district-departments/student-services"
        },
        {
          "name": "Colorado 211",
          "url": "https://www.211colorado.org/"
        }
      ]
    },
    {
      "id": "safety",
      "title": "Safety, family stability and youth rights",
      "summary": "Cover abuse prevention, child welfare, kinship and foster care, adoption, bullying, violence prevention, youth justice, safe transportation, drowning prevention and online safety. Do not investigate individual cases in the public site.",
      "links": [
        {
          "name": "County child welfare",
          "url": "https://county.pueblo.org/human-services-department/child-welfare"
        },
        {
          "name": "Foster care and adoption",
          "url": "https://www.pueblocounty.gov/human-services-department/foster-care-and-adoption"
        },
        {
          "name": "CASA of Pueblo",
          "url": "https://www.casaofpueblo.org/"
        },
        {
          "name": "D60 justice-engaged youth support",
          "url": "https://www.pueblod60.org/departments/school-culture-wellness-safety/child-welfare-and-justice"
        },
        {
          "name": "Safe2Tell",
          "url": "https://safe2tell.org/"
        }
      ]
    },
    {
      "id": "environment",
      "title": "Healthy homes and neighborhoods",
      "summary": "Explore lead, water, air quality, wildfire smoke, extreme temperatures, safe housing, parks and safe routes to school. Contact public health for testing guidance; do not infer a child's exposure from a map.",
      "links": [
        {
          "name": "Pueblo lead program",
          "url": "https://county.pueblo.org/public-health-department/lead-program"
        },
        {
          "name": "EPA Colorado Smelter",
          "url": "https://www.epa.gov/co-smelter"
        },
        {
          "name": "EPA cleanup progress",
          "url": "https://www.epa.gov/co-smelter/site-progress"
        }
      ]
    },
    {
      "id": "play",
      "title": "Play, creativity, sports and belonging",
      "summary": "Find after-school clubs, free and low-cost learning, reading, art, music, science, museums, recreation, swimming lessons, outdoor activities and opportunities to build friendships. Confirm cost, age limits and availability with organizers.",
      "links": [
        {
          "name": "Boys and Girls Clubs",
          "url": "https://www.bgcpckids.org/Programs"
        },
        {
          "name": "Pueblo Library",
          "url": "https://www.pueblolibrary.org/"
        },
        {
          "name": "Library teen resources",
          "url": "https://www.pueblolibrary.org/teen-resources"
        },
        {
          "name": "City recreation",
          "url": "https://www.pueblo.us/326/Recreation"
        },
        {
          "name": "County recreation center",
          "url": "https://www.pueblocounty.gov/parks-recreation-department/pueblo-county-recreation-center"
        },
        {
          "name": "Pueblo Zoo",
          "url": "https://www.pueblozoo.org/visit"
        }
      ]
    },
    {
      "id": "teens",
      "title": "Teen years, technology and future pathways",
      "summary": "Explore puberty, relationships, consent, identity, supportive adults, digital literacy, cyberbullying, gaming, AI, financial education, apprenticeships and college. Young adults ages 18–24 have distinct service eligibility; no child profile or tracking.",
      "links": [
        {
          "name": "Library teen resources",
          "url": "https://www.pueblolibrary.org/teen-resources"
        },
        {
          "name": "D60 family resources",
          "url": "https://www.pueblod60.org/parent-and-family-resources"
        },
        {
          "name": "Pueblo Workforce Center",
          "url": "https://www.pueblocounty.gov/human-services-department/colorado-workforce-center"
        },
        {
          "name": "Pueblo Community College",
          "url": "https://pueblocc.edu/"
        }
      ]
    },
    {
      "id": "caregivers",
      "title": "Parents, grandparents and caregivers",
      "summary": "Find parenting resources, kinship support, respite, caregiver wellbeing, family benefits, child support, and assistance caring for children with complex needs.",
      "links": [
        {
          "name": "Children First",
          "url": "https://pueblocc.edu/ChildrenFirst"
        },
        {
          "name": "County childhood resources",
          "url": "https://pueblocounty.gov/public-health-department/pueblo-county-childhood-resources"
        },
        {
          "name": "County family programs",
          "url": "https://www.pueblocounty.gov/human-services-department/family-programs"
        },
        {
          "name": "Pueblo HCP",
          "url": "https://www.pueblocounty.gov/public-health-department/hcp"
        }
      ]
    },
    {
      "id": "pets",
      "title": "Children, pets and animals",
      "summary": "Explore animal companionship, humane education, safe interactions with animals, veterinary and pet food support, family emergency planning and outdoor learning. Do not handle unfamiliar or sick wildlife.",
      "links": [
        {
          "name": "Pueblo Zoo",
          "url": "https://www.pueblozoo.org/visit"
        },
        {
          "name": "Humane Society of the Pikes Peak Region",
          "url": "https://www.hsppr.org/"
        }
      ]
    }
  ],
  "research": [
    {
      "id": "population",
      "title": "Child population and economic security",
      "question": "County age cohorts, births, child poverty, housing instability and insurance; compare consistent periods and denominators.",
      "source": "https://coloradokids.org/kids-count-in-colorado/",
      "status": "research_pending_quantitative_baseline"
    },
    {
      "id": "capacity",
      "title": "Childcare supply and affordability",
      "question": "Licensed capacity by provider type, actual staffing, vacancies, price, age coverage, CCCAP access and travel time. A November 2026 secondary analysis reported 36 licensed slots per 100 young children; independently reproduce before making planning estimates.",
      "source": "https://data.colorado.gov/Early-childhood/Colorado-Licensed-Child-Care-Facilities-Report/a9rr-k8mu",
      "status": "research_pending_quantitative_baseline"
    },
    {
      "id": "education",
      "title": "Education access and outcomes",
      "question": "Enrollment, attendance, mobility, graduation, student supports, staffing, budgets, facilities and school transportation. Preserve school and district definitions.",
      "source": "https://ed.cde.state.co.us/data-and-reporting-tools",
      "status": "research_pending_quantitative_baseline"
    },
    {
      "id": "wellbeing",
      "title": "Youth mental and physical wellbeing",
      "question": "Use fall 2025 Healthy Kids Colorado Survey and other aggregate sources. Local estimates require sufficient samples; do not attribute survey outcomes to individuals.",
      "source": "https://ed.cde.state.co.us/shs/cdchealthyschoolsgrant",
      "status": "research_pending_quantitative_baseline"
    },
    {
      "id": "environment",
      "title": "Environmental exposure and prevention",
      "question": "Track remediation, lead testing access, public health reports, housing quality, air and water; do not map identifiable children or infer individual exposure.",
      "source": "https://www.epa.gov/co-smelter",
      "status": "research_pending_quantitative_baseline"
    },
    {
      "id": "protection",
      "title": "Child protection and family support",
      "question": "Measure aggregate referrals, response timeliness, placements, reunification, kinship support and service availability. Separate allegations, findings and outcomes; protect identities.",
      "source": "https://county.pueblo.org/human-services-department/child-welfare",
      "status": "research_pending_quantitative_baseline"
    },
    {
      "id": "disability",
      "title": "Disability access and transitions",
      "question": "Track assessment and service access, staffing, wait times and transitions using public aggregate reports. Do not publish individual IEP or health records.",
      "source": "https://www.district70.org/district-information/district-departments/exceptional-student-services",
      "status": "research_pending_quantitative_baseline"
    },
    {
      "id": "play",
      "title": "Youth activities and safe access",
      "question": "Track age eligibility, fees, hours, transit access and scholarships from organizer records. Do not promise places or availability.",
      "source": "https://www.pueblo.us/326/Recreation",
      "status": "research_pending_quantitative_baseline"
    },
    {
      "id": "funding",
      "title": "Child impact of public decisions",
      "question": "Trace city, county, school, state and federal program budgets and actual outcomes. Distinguish appropriations, payments, capacity and impact; examine changes to transport, housing, food, health, childcare and recreation.",
      "source": "https://county.pueblo.org/budget-and-finance-department/2027-budget",
      "status": "research_pending_quantitative_baseline"
    }
  ],
  "ideas": [
    {
      "name": "Childcare access planner",
      "description": "Compare age, hours, licensed capacity and travel; actual availability must be confirmed.",
      "status": "proposal"
    },
    {
      "name": "Family cost calculator",
      "description": "Model childcare, housing, transport and food expenses without storing household details.",
      "status": "proposal"
    },
    {
      "name": "Child-impact review",
      "description": "For each public decision, identify affected age groups, service changes, costs, accessibility and measured outcomes.",
      "status": "proposal"
    },
    {
      "name": "Free and low-cost activities guide",
      "description": "Filter by age, cost, season, accessibility and organizer; verify listings before use.",
      "status": "proposal"
    },
    {
      "name": "Safe routes to school",
      "description": "Analyze public sidewalks, crossings and transit at infrastructure level without tracking children's journeys.",
      "status": "proposal"
    },
    {
      "name": "Environmental health guide",
      "description": "Connect public monitoring, lead testing and remediation resources.",
      "status": "proposal"
    },
    {
      "name": "Youth opportunity pathways",
      "description": "Connect reading, creative arts, mentoring, career exploration and learning.",
      "status": "proposal"
    },
    {
      "name": "Family-pet stability",
      "description": "Explore pet food support, temporary fostering and pet-inclusive emergency preparedness.",
      "status": "proposal"
    }
  ],
  "limits": [
    "No personal records or profiling of children",
    "No intake of child disclosures, private messages or medical files",
    "No maps of vulnerable individuals or confidential facilities",
    "No automated diagnosis, risk prediction, eligibility decision or case management",
    "No unsupervised youth social features",
    "Aggregate indicators only; suppress small cells and protect against reidentification",
    "Source review date is not a provider availability check",
    "No automatic publication or live monitoring"
  ],
  "maintenance": {
    "resourceReview": "monthly and on material changes",
    "criticalContacts": "verify before each release",
    "indicators": "on source release",
    "schoolCalendar": "each term",
    "childImpact": "on material public decisions"
  }
};
 const route='v2/children-families.html', href='/'+route, data='v2/data/qp-whole-child-2026-12-06.json', e=escapeReading;
 const ids=new Set(packet.groups.map(g=>g.id));
 if(ids.size!==packet.groups.length||packet.ages.some(x=>x.groups.some(g=>!ids.has(g)))||packet.groups.some(x=>x.links.some(l=>!l.url.startsWith('https://')))||packet.research.some(x=>!x.source.startsWith('https://')))throw Error('Whole-child source and navigation closure');
 write(data,JSON.stringify(packet,null,2)+'\n');
 const groupLinks=packet.groups.map(g=>'<li><a href="#'+e(g.id)+'">'+e(g.title)+'</a></li>').join('');
 const ageLinks=packet.ages.map(a=>'<details><summary>'+e(a.age)+'</summary><ul>'+a.groups.map(id=>'<li><a href="#'+id+'">'+e(packet.groups.find(g=>g.id===id).title)+'</a></li>').join('')+'</ul></details>').join('');
 const groups=packet.groups.map(g=>'<section id="'+e(g.id)+'"><h2>'+e(g.title)+'</h2><p>'+e(g.summary)+'</p><ul>'+g.links.map(l=>'<li><a href="'+e(l.url)+'">'+e(l.name)+'</a></li>').join('')+'</ul></section>').join('');
 const research=packet.research.map(x=>'<details><summary>'+e(x.title)+'</summary><p>'+e(x.question)+'</p><p><a href="'+e(x.source)+'">Original data or agency source</a>. Quantitative baseline not yet verified for this edition.</p></details>').join('');
 const ideas=packet.ideas.map(x=>'<li><strong>'+e(x.name)+'</strong> — '+e(x.description)+'</li>').join('');
 const limits=packet.limits.map(x=>'<li>'+e(x)+'</li>').join('');
 write(route,'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Growing Up in Pueblo — Children and Families | Q Pueblo</title><link rel="stylesheet" href="/v2/site.css"></head><body><a class="skip" href="#main">Skip to content</a><header class="site"><div class="wrap nav-inner"><a class="brand" href="/">Q Pueblo</a><nav aria-label="Main navigation"><a href="/v2/community-resources.html">Find help</a> · <a href="/v2/library.html">Research library</a></nav></div></header><main class="wrap story-shell" id="main"><h1>Growing Up in Pueblo</h1><p>Every child deserves safety, care, learning, play and opportunities. Find resources for children, teenagers, parents, grandparents and caregivers — from pregnancy through the transition to adulthood.</p><p><strong>Resource edition: December 6, 2026.</strong> Dated guide, not a live directory, medical advice, emergency service or eligibility decision. Confirm hours, fees, openings and eligibility directly.</p><p><a href="#urgent">Get urgent help</a> · <a href="#ages">Explore by age</a> · <a href="#needs-nav">Find help by need</a> · <a href="#observatory">Understand what affects children</a></p><section id="ages"><h2>Explore by age</h2>'+ageLinks+'</section><section id="needs-nav"><h2>What do you need?</h2><ul>'+groupLinks+'</ul></section>'+groups+'<section id="observatory"><h2>Whole-child observatory: how is Pueblo doing?</h2><p>Track population needs, service capacity, access, public decisions and outcomes separately. No individual profiles or rankings.</p>'+research+'</section><section id="ideas"><h2>Ideas worth exploring</h2><p>These are proposed tools and initiatives, not operational programs.</p><ul>'+ideas+'</ul></section><section><h2>Privacy and evidence boundaries</h2><ul>'+limits+'</ul><p><a href="/'+data+'">Download dated public source and research registry (JSON)</a> · <a href="/v2/kos/ask.html">Explore existing public research</a></p></section></main><footer class="site-footer"><div class="wrap"><a href="/#contact-pueblo">Suggest a resource or correction (do not send private child information)</a></div></footer></body></html>');
 const block='<section class="qp-connected-reading" aria-label="Children and families"><h2>Growing Up in Pueblo</h2><p>From pregnancy and early childhood to the teen years: health, school, childcare, family support, safety, play and future opportunities.</p><p><a href="'+href+'">Explore children and family resources</a>.</p></section>';
 for(const target of ['index.html','v2/index.html','v2/community-resources.html','v2/community-life.html','v2/everyday-resources.html','v2/read/subject-education.html','v2/read/subject-social.html','v2/kos/healthcare.html','v2/kos/governance.html','v2/kos/safety.html']){
  const page=read(target);
  if(!page.includes('</main>')||page.includes('href="'+href+'"'))throw Error('Whole-child route missing or duplicate '+target);
  // Preserve approved artwork and fixed tile inventory. Add a prominent text entrance before the resource tile family on home.
  if(target==='index.html'||target==='v2/index.html'){
   const marker=/<section\b[^>]*\bid="resident-needs"[^>]*>[\s\S]*?<\/h2>/;
   if(!marker.test(page))throw Error('Resident needs homepage anchor missing: '+target);
   write(target,page.replace(marker,m=>m+'<p class="qp-connected-reading"><strong>Growing Up in Pueblo:</strong> <a href="'+href+'">Find children and family resources, by age or need.</a></p>'));
  }else write(target,page.replace('</main>',block+'</main>'));
 }
}

// Consolidated QPulse / QLife / QDiscovery public reading entrances.
{
 const packet={
  "schema": "qp.regional-discovery-portfolios.v1",
  "edition": "2026-12-06",
  "scope": "Dated research and resource navigation; no live feeds or verified capacity.",
  "movement": [
    {
      "id": "permits",
      "title": "Building activity",
      "summary": "City of Pueblo and Boone permits versus county jurisdiction; avoid combining trades, complaints and permits as unique homes.",
      "sources": [
        "https://socobd.com/",
        "https://pueblopermits.com/"
      ]
    },
    {
      "id": "housing",
      "title": "Housing and real estate",
      "summary": "Compare closed sales with asking prices, active inventory, market time, price changes and foreclosures; distinguish metro and county boundaries.",
      "sources": [
        "https://puebloco-search.gsacorp.io/",
        "https://www.realtor.com/research/data/",
        "https://www.pueblocounty.gov/treasurers-department/public-trustee"
      ]
    },
    {
      "id": "land",
      "title": "Land, ownership and development",
      "summary": "Track recorded deeds, parcels, plats, zoning and annexations. Use institutional transactions and aggregate household trends; do not publish individual residential dossiers.",
      "sources": [
        "https://county.pueblo.org/clerk-and-recorder-department/recording",
        "https://www.pueblocounty.gov/information-technology/gis-data-reports",
        "https://www.pueblo.us/151/Planning-Zoning-Commission"
      ]
    },
    {
      "id": "commerce",
      "title": "Business formation and local sales",
      "summary": "Compare new business licenses, entity filings, dissolutions, sales-tax collections and economic activity; registration does not prove a business opened.",
      "sources": [
        "https://www.pueblo.us/Archive.aspx?AMID=78",
        "https://www.pueblo.us/Archive.aspx?AMID=104",
        "https://data.colorado.gov/Business/Business-Entities-in-Colorado/4ykn-tg5h/data_preview"
      ]
    },
    {
      "id": "jobs",
      "title": "Employment and wages",
      "summary": "Compare payroll employment, occupational wages and posted jobs; track public layoff notices and credential programs without treating postings as hires.",
      "sources": [
        "https://www.bls.gov/cew/",
        "https://www.pueblo.us/2820/Economic-Dashboard"
      ]
    },
    {
      "id": "utilities",
      "title": "Water, sewer, energy and transport",
      "summary": "Track taps, extensions, treatment capacity, utility approvals, road traffic, transit and occupancy. Confirm actual infrastructure commitments separately from development applications.",
      "sources": [
        "https://www.pueblowestmetro.us/1641/Water-Tap-Policy",
        "https://www.pacog.net/maps-gis",
        "https://waterdata.usgs.gov/"
      ]
    },
    {
      "id": "procurement",
      "title": "Contracts, grants and public investment",
      "summary": "Trace solicitations, amendments, awards, executed contracts, change orders, payments and completion. A bid is not a contract.",
      "sources": [
        "https://procurement.opengov.com/portal/pueblo",
        "https://www.open-contracting.org/data-standard/"
      ]
    },
    {
      "id": "discovery",
      "title": "Additional public records and research leads",
      "summary": "Cross-check local aggregators against original records, document date ranges, licensing and geographic scope. No automated data collection is active.",
      "sources": [
        "https://puebloledger.com/",
        "https://coloradorecord.org/pueblo/meetings",
        "https://data.colorado.gov/",
        "https://www.census.gov/data/developers.html"
      ]
    }
  ],
  "life": [
    {
      "id": "health",
      "title": "Healthcare and public health",
      "summary": "Access to primary, dental and mental health care, insurance, treatment capacity, maternal health and prevention.",
      "sources": [
        "https://www.pueblochc.org/",
        "https://www.pueblocounty.gov/public-health-department/community-health-assessment",
        "https://pueblocounty.gov/public-health-department/community-health-improvement-plan"
      ]
    },
    {
      "id": "food",
      "title": "Food and essential needs",
      "summary": "Food pantries, meals, housing, utility help, family benefits and transport. Confirm hours and eligibility directly.",
      "sources": [
        "https://pueblofoodmap.com/resources",
        "https://www.211colorado.org/",
        "https://www.pueblocounty.gov/human-services-department/all-human-services"
      ]
    },
    {
      "id": "family",
      "title": "Children and caregivers",
      "summary": "Prenatal through young adulthood, childcare, disability, education, safety, recreation and household stability. Use the dedicated children and families guide.",
      "sources": [
        "https://pueblocc.edu/ChildrenFirst",
        "https://pueblocounty.gov/public-health-department/pueblo-county-childhood-resources"
      ]
    },
    {
      "id": "older",
      "title": "Older adults, disability and independent living",
      "summary": "Track access, respite, transport, nutrition, accessible housing, social connection and caregiver support.",
      "sources": [
        "https://www.pueblocounty.gov/human-services-department/pueblo-area-agency-aging-paaa",
        "https://www.211colorado.org/"
      ]
    },
    {
      "id": "pets",
      "title": "Pets, animal welfare and family stability",
      "summary": "Find adoption, pet food, preventive veterinary services and alternatives to surrender. Track aggregate shelter outcomes and public contracts; never infer reasons from counts.",
      "sources": [
        "https://www.hsppr.org/",
        "https://coloradopetpantry.org/how-to-get-pet-food/pet-food-banks/",
        "https://pawspueblo.org/",
        "https://www.shelteranimalscount.org/"
      ]
    },
    {
      "id": "environment",
      "title": "One Health: people, animals and environment",
      "summary": "Study environmental monitoring, lead remediation, disease prevention and emergency preparedness. No individual health or household profiles.",
      "sources": [
        "https://www.epa.gov/co-smelter",
        "https://county.pueblo.org/public-health-department/substance-use-wastewater-dashboard",
        "https://www.cdc.gov/places/"
      ]
    },
    {
      "id": "community",
      "title": "Community opportunities and belonging",
      "summary": "Arts, recreation, libraries, youth activities, volunteering, accessible events and cultural history. Verify organizer schedules before attending.",
      "sources": [
        "https://www.pueblolibrary.org/",
        "https://www.pueblo.us/326/Recreation",
        "https://www.bgcpckids.org/Programs"
      ]
    },
    {
      "id": "measurement",
      "title": "Community wellbeing indicators",
      "summary": "Compare aggregate demand, staffed service capacity, utilization, accessibility and outcomes with consistent definitions. Missing data is not zero; suppress small cells.",
      "sources": [
        "https://data.hrsa.gov/topics/health-centers/uds",
        "https://www.census.gov/quickfacts/pueblocountycolorado",
        "https://civhc.org/"
      ]
    }
  ],
  "discovery": [
    {
      "id": "wages",
      "title": "Pueblo wage and purchasing-power gap",
      "next": "BLS QCEW; align county, period and industry.",
      "status": "lead_requires_source_reconciliation"
    },
    {
      "id": "lead",
      "title": "Bessemer and former smelter remediation",
      "next": "EPA Colorado Smelter; verify proposed versus final thresholds.",
      "status": "lead_requires_source_reconciliation"
    },
    {
      "id": "childcare",
      "title": "Childcare access and cost",
      "next": "Licensed capacity, staffing and actual vacancies separately; connect child hub.",
      "status": "lead_requires_source_reconciliation"
    },
    {
      "id": "housing",
      "title": "Housing vouchers and foreclosure trends",
      "next": "Housing authority and Public Trustee; aggregate only.",
      "status": "lead_requires_source_reconciliation"
    },
    {
      "id": "marina",
      "title": "Lake Pueblo marina ownership and public concessions",
      "next": "State park and concession records; verify public access and fee terms.",
      "status": "lead_requires_source_reconciliation"
    },
    {
      "id": "workforce",
      "title": "Workforce credentials and apprenticeships",
      "next": "PCC, CCCS and workforce agencies; verify grant and participation outcomes.",
      "status": "lead_requires_source_reconciliation"
    },
    {
      "id": "food",
      "title": "Food access geography",
      "next": "Public health and Pueblo Food Map; protect household privacy.",
      "status": "lead_requires_source_reconciliation"
    },
    {
      "id": "development",
      "title": "Economic-development procurement and PURA opportunities",
      "next": "City OpenGov and PURA; trace bid to award and implementation.",
      "status": "lead_requires_source_reconciliation"
    },
    {
      "id": "heritage",
      "title": "Archives, local artists and neighborhood history",
      "next": "Library, CSU Pueblo, historical society and historic newspapers; check rights.",
      "status": "lead_requires_source_reconciliation"
    },
    {
      "id": "health",
      "title": "Animal welfare and healthcare capacity",
      "next": "PACFA and provider annual reports; harmonize definitions and periods.",
      "status": "lead_requires_source_reconciliation"
    }
  ],
  "developmentStages": [
    "Land acquisition",
    "Application",
    "Approval",
    "Financing",
    "Infrastructure commitment",
    "Permits",
    "Inspections and occupancy",
    "Operation",
    "Measured outcomes"
  ],
  "maintenance": {
    "daily": "Review new public notices and material changes when staff or tools are available",
    "weekly": "Reconcile source status, new leads and existing investigations",
    "monthly": "Review aggregate indicators, resources and links",
    "eventTriggered": "Major decisions or verified corrections",
    "automationActive": false
  },
  "boundaries": [
    "No personal profiles, addresses of vulnerable people or child tracking",
    "No forecasts presented as observed facts",
    "No collection without source terms and privacy review",
    "No automatic publication or private Q10 activation",
    "Unverified quantitative chat figures remain research leads, not published baselines"
  ]
},e=escapeReading;
 const data='v2/data/qp-regional-discovery-portfolios-2026-12-06.json';
 if([...packet.movement,...packet.life].some(x=>!x.sources.length||x.sources.some(u=>!u.startsWith('https://'))))throw Error('Regional discovery source closure');
 write(data,JSON.stringify(packet,null,2)+'\n');
 const render=(route,title,intro,items,extra)=>{
  const sections=items.map(x=>'<section id="'+e(x.id)+'"><h2>'+e(x.title)+'</h2><p>'+e(x.summary)+'</p><ul>'+x.sources.map((u,i)=>'<li><a href="'+e(u)+'">Source '+(i+1)+' — '+e(new URL(u).hostname)+'</a></li>').join('')+'</ul></section>').join('');
  write(route,'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+e(title)+' | Q Pueblo</title><link rel="stylesheet" href="/v2/site.css"></head><body><a class="skip" href="#main">Skip to content</a><header class="site"><div class="wrap nav-inner"><a class="brand" href="/">Q Pueblo</a><nav aria-label="Main navigation"><a href="/v2/now.html">Updates</a> · <a href="/v2/library.html">Research library</a> · <a href="/v2/community-resources.html">Find help</a></nav></div></header><main class="wrap story-shell" id="main"><h1>'+e(title)+'</h1><p>'+e(intro)+'</p><p><strong>December 6, 2026 source-discovery edition.</strong> Dated guide, not a live feed, forecast or comprehensive audit. Source links are starting points; coverage and availability require confirmation.</p><nav aria-label="On this page"><ul>'+items.map(x=>'<li><a href="#'+e(x.id)+'">'+e(x.title)+'</a></li>').join('')+'</ul></nav>'+sections+extra+'<section><h2>Evidence and privacy</h2><ul>'+packet.boundaries.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul><p><a href="/'+data+'">Download the research and source registry</a> · <a href="/v2/kos/ask.html">Explore related research</a></p></section></main><footer class="site-footer"><div class="wrap"><a href="/#contact-pueblo">Suggest a correction</a></div></footer></body></html>');
 };
 const pulse='v2/where-pueblo-is-going.html',life='v2/people-pets-wellbeing.html';
 const leads='<section><h2>New investigations to follow</h2><p>These are leads, not completed findings.</p><ul>'+packet.discovery.map(x=>'<li><strong>'+e(x.title)+'</strong>: '+e(x.next)+'</li>').join('')+'</ul></section>';
 render(pulse,'Where Pueblo Is Going','Follow permits, property sales, business activity, land use, jobs, infrastructure and public investment. Understand what each signal can and cannot tell us.',packet.movement,'<section><h2>From proposal to actual outcomes</h2><ol>'+packet.developmentStages.map(x=>'<li>'+e(x)+'</li>').join('')+'</ol><p>Development can stall or change at any stage. Compare reporting boundaries before calculating trends.</p></section>'+leads);
 render(life,'People, Pets &amp; Wellbeing'.replace('&amp;','&'),'Find resources and explore how Pueblo responds to household needs, health, animal care and community wellbeing.',packet.life,'<section><h2>Children and families</h2><p><a href="/v2/children-families.html">Growing Up in Pueblo — explore by age or need</a>.</p><h2>How Pueblo could respond</h2><p>Explore mobile clinics, pet food support, temporary fostering, accessible transport, community gardens, caregiver respite and intergenerational learning. These are proposals to assess, not programs guaranteed to exist.</p></section>');
 const links=[
 ['index.html',pulse,life],['v2/index.html',pulse,life],
 ['v2/now.html',pulse,life],['v2/kos/economy.html',pulse],['v2/kos/money.html',pulse],['v2/kos/governance.html',pulse],
 ['v2/community-resources.html',life],['v2/everyday-resources.html',life],['v2/community-life.html',life],['v2/kos/healthcare.html',life],['v2/read/subject-social.html',life],
 ['v2/december-regional-update-2026-12-06.html',pulse,life],['v2/children-families.html',life]];
 for(const [target,...routes] of links){
  const page=read(target);
  const note='<p class="qp-connected-reading">'+routes.map(x=>'<a href="/'+x+'">'+(x===pulse?'Where Pueblo Is Going — development and economic signals':'People, Pets &amp; Wellbeing — resources and community health')+'</a>').join(' · ')+'</p>';
  if(routes.some(x=>page.includes('href="/'+x+'"')))throw Error('Duplicate discovery navigation '+target);
  if(target==='index.html'||target==='v2/index.html'){
   const marker=/<section\b[^>]*\bid="resident-needs"[^>]*>[\s\S]*?<\/h2>/;
   if(!marker.test(page))throw Error('Discovery homepage anchor missing '+target);
   write(target,page.replace(marker,m=>m+note));
  }else{
   if(!page.includes('</main>'))throw Error('Discovery navigation anchor missing '+target);
   write(target,page.replace('</main>',note+'</main>'));
  }
 }
}

// Index the public resident resource guides from their exact staged readings.
// Do not conflate source directory entries, services, or provider identities.
{
 const indexPath='v2/library-index.v1.json';
 const index=JSON.parse(read(indexPath));
 const guides=[
  ['v2/where-pueblo-is-going.html','Where Pueblo Is Going — economic and development signals','2026-12-06','Public-source discovery guide; data ingestion and quantitative reconciliation pending'],
  ['v2/people-pets-wellbeing.html','People, Pets & Wellbeing in Pueblo','2026-12-06','Dated resource navigation; capacity and outcome baselines pending'],
  ['v2/children-families.html','Growing Up in Pueblo — Children and Families','2026-12-06','Whole-child resource navigation and aggregate research agenda; provider capacity unverified'],
  ['v2/december-regional-update-2026-12-06.html','What is changing in Pueblo? December 6 regional update','2026-12-06','Dated public-source review; reported decisions, scheduled events and unresolved evidence'],
  ['v2/research/county-budget-recovery-2026.html','Pueblo County budget: evidence, debt and recovery','2026-12-04','Preliminary budget; dated amendments and conditional scenarios, not audited savings'],
  ['v2/research/county-fiscal-workforce-2026-12-04.html','Pueblo County debt, layoffs and public safety','2026-12-04','Reported workforce changes and alternatives; actual outcomes unresolved'],
  ['v2/research/bessemer-creativity-hub.html','Bessemer Creativity Hub — Swartz Building and neighborhood revitalization','2026-11-30','Community-originated proposal; no property control, funding or development approval established'],
  ['v2/research/authorization-integrity-2026-12-04.html','When security interrupts legitimate work','2026-12-04','Source-linked public education; not a live security audit'],
  ['v2/research/pueblo-prohibition-history-2026-12-04.html','Pueblo during Prohibition: the economy beneath the Steel City','2026-12-04','Developing historical research; original court records not retrieved'],
  ['v2/cultural-atlas.html','Discover Pueblo: art, culture and living heritage','2026-12-04','Source-linked cultural discovery edition; not a complete inventory or live calendar'],
  ['v2/research/public-asset-intelligence-2026-12-04.html','Public buildings, property taxes and lifecycle costs','2026-12-04','Dated research candidate; costs and tax incidence not fully reconciled'],
  ['v2/community-life.html','Things to do, eat, see and create in Pueblo','2026-12-03','Dated organizer-linked directory; not a live calendar'],
  ['v2/everyday-resources.html','Enjoy, learn, find help and connect in Pueblo','2026-12-03','Initial living resource guide; check provider terms, hours and availability'],
  ['v2/community-resources.html','Find local help in Pueblo County','2026-12-01','Dated community assistance directory; eligibility and availability must be confirmed']
 ];
 for(const [input,title,edition,status] of guides){
  const html=read(input),id='route:'+input,url='/'+input;
  if(!index.documents.some(d=>d.url===url)){
   const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]||html;
   const text=main.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,' ').trim();
   index.documents.push({id,title,url,collections:['pages','living'],edition,editionMeaning:'Dated public resource edition',status,recordIds:[],text,input,inputSHA256:hash(html)});
  }
 }
 for(const collection of index.collections)collection.count=index.documents.filter(d=>d.collections.includes(collection.id)).length;
 write(indexPath,JSON.stringify(index)+'\n');
}
// Restore the existing tile family after all resident and research entrances have been integrated.
for(const name of artworkNames){
 const relative='story-tiles/qp-'+name+'.webp';
 const file=path.join(ROOT,'assets',relative);
 if(!fs.existsSync(file)||fs.statSync(file).size<1000)throw Error('Missing dedicated restoration art '+relative);
 write('assets/'+relative,fs.readFileSync(file));
}
for(const route of ['index.html','v2/index.html'])write(route,restoreHomepageTiles(read(route)));
projectQ10Visuals({read,write,sourceRoot:ROOT});
auditReadingEstate({stageRoot:out,read,write});
const livePaths=fileHashes(out).filter(x=>x.path.endsWith('.html')).map(x=>x.path);
projectPublicLinks({routes:livePaths,read,write});
const searchVisiblePaths=livePaths.filter(p=>(p.startsWith('v2/')&&p!=='v2/index.html')||p==='index.html');
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+searchVisiblePaths.map(p=>'<url><loc>https://qpueblo.pages.dev/'+(p==='index.html'?'':p)+'</loc></url>').join('')+'</urlset>\n');
const available=new Set(fileHashes(out).map(x=>'/'+x.path));
const issues=[];
for(const file of livePaths){
 const html=read(file);
 for(const m of html.matchAll(/\b(?:href|src)=["']([^"'<>]+)["']/g)){
  const href=m[1].replaceAll('&amp;','&');
  if(href.startsWith('#')||/^(mailto:|tel:|https:\/\/)/.test(href))continue;
  if(href.startsWith('//')||/^(?:javascript:|data:)/.test(href)){
   issues.push({page:file,href,problem:'UNSAFE_REFERENCE'});continue;
  }
  let link;
  try{link=new URL(href,'https://qpueblo.pages.dev/'+file)}catch{
   issues.push({page:file,href,problem:'MALFORMED_REFERENCE'});continue;
  }
  const target=decodeURIComponent(link.pathname);
  if(target==='/'||target==='/index.html')continue;
  if(!available.has(target))issues.push({page:file,href,problem:'LEGACY_OR_MISSING_TARGET'});
 }
}

// Search results and scripted navigation are part of the published user
// experience; looking only at HTML would falsely clear legacy dependencies.
const library=JSON.parse(read('v2/library-index.v1.json'));
for(const doc of library.documents||[]){
 if(typeof doc.url!=='string')continue;
 if(doc.url.startsWith('//')||/^(?:javascript:|data:)/.test(doc.url)){
  issues.push({page:'v2/library-index.v1.json',href:doc.url,problem:'UNSAFE_SEARCH_TARGET'});
  continue;
 }
 if(!doc.url.startsWith('/'))continue;
 const target=new URL(doc.url,'https://qpueblo.pages.dev').pathname;
 if(!available.has(decodeURIComponent(target))){
  issues.push({page:'v2/library-index.v1.json',href:doc.url,problem:'LEGACY_SEARCH_RESULT_TARGET'});
 }
}
for(const file of fileHashes(out).filter(x=>x.path.startsWith('v2/')&&x.path.endsWith('.js'))){
 const js=read(file.path);
 for(const m of js.matchAll(/["'](\/[a-zA-Z0-9/_-]+\.html(?:\?[^"']*)?(?:#[^"']*)?)["']/g)){
  const target=new URL(m[1],'https://qpueblo.pages.dev').pathname;
  if(!available.has(decodeURIComponent(target)))
   issues.push({page:file.path,href:m[1],problem:'LEGACY_SCRIPT_ROUTE'});
 }
}
const unique=[...new Map(issues.map(x=>[x.page+'|'+x.href+'|'+x.problem,x])).values()];
const status=unique.length===0?'CLEAN_REFERENCE_CLOSURE':'MIGRATION_REVIEW_REQUIRED';
const missingCounts=new Map();
for(const i of unique){
 const kind=i.problem;
 const dest=(i.href||'').split(/[?#]/)[0];
 const key=kind+' :: '+dest;
 missingCounts.set(key,(missingCounts.get(key)||0)+1);
}
const repeated=[...missingCounts.entries()].sort((a,b)=>b[1]-a[1]).slice(0,30);
console.log(JSON.stringify({migrationAuditSample:true,
 uniqueReferences:unique.length,uniqueDestinations:missingCounts.size,
 topMissingDestinations:repeated.map(([destination,occurrences])=>({destination,occurrences}))}));

const migration={schema:'qp.clean-v2.migration-readiness.v1',sourceCommit:sha,
 count:unique.length,status,issues:unique,oldPublicTreeCopied:false,
 legacyTextOnlyPagesMigrated:historical.length,legacySourceFilesSkipped:archiveSkipped,
 rawPublicDataFilesPreserved:sourceDataFiles.length,rawPublicDataFilesBlocked:blockedSourceData,
 sourceDataReceipt:'source-data-migration-receipt.json',
 archivalReceipts:'historical-archive-receipt.json',originalReleasePreservedSeparately:true};
write('clean-migration-readiness.json',JSON.stringify(migration,null,2)+'\n');
if(!candidate&&unique.length)throw Error('Clean site contains '+unique.length+' unresolved links; approval blocked');
const releaseId='QP-V2-CLEAN-'+sha.slice(0,10);
write('release-manifest.json',JSON.stringify({
 schema:'qp.clean-v2.static-release.v1',releaseId,commit:sha,approvalRecorded:!candidate,
 publicationTarget:'existing qpueblo Cloudflare Pages',homepageTiles:26,subjectTiles:25,subjectSubcategories:176,featuredIssues:10,
 secondaryIssues:0,standaloneIssueReports:0,oldFrontendIncluded:false,archivalTextOnlyPages:historical.length,migrationStatus:status
},null,2)+'\n');
write('deployment-revision.json',JSON.stringify({
 commit:sha,releaseId,target:'qpueblo',mode:candidate?'REVIEW_CANDIDATE_NOT_APPROVED':approval?.schema==='qp.owner-directed-release.v1'?'OWNER_DIRECTED_RELEASE':approval?.schema==='qp.owner-provisional-publication.v1'?'OWNER_AUTHORIZED_PROVISIONAL':'HUMAN_APPROVAL_RECORDED'
},null,2)+'\n');
const files=fileHashes(out).sort((a,b)=>a.path.localeCompare(b.path));
const approvalRecordSha256=approval?hash(JSON.stringify(approval)):null;
write('publication-package.json',JSON.stringify({
 schema:'qp.exact-static-package.v1',commit:sha,releaseId,target:'qpueblo',
 publicationApproved:!candidate,approvalRecordSha256,cleanRebuild:true,
 archivalTextOnlyPages:historical.length,files
},null,2)+'\n');
console.log(JSON.stringify({
 schema:'qp.clean-v2.stage-receipt.v1',releaseId,commit:sha,
 cleanRebuild:true,legacyFilesCopied:false,migrationStatus:status,
 unresolvedReferences:unique.length,packageFiles:files.length,
 historicalTextOnlyPages:historical.length,archivalSourceErrors:archiveSkipped.length,
 publicationApproved:!candidate
}));
