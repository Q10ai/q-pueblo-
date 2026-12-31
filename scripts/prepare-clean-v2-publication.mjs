import {projectDocumentaryArt} from './project-documentary-art.mjs';
import {projectSubjectArt,projectEditorialStoryArt} from './project-subject-art.mjs';
import {projectResidentSourceReview,residentReviews} from './project-resident-source-review.mjs';
import {projectResidentTrust} from './project-resident-trust.mjs';
import {projectYearEndEvidence,edition as yearEndEdition} from './project-year-end-evidence.mjs';
import {projectTacoHome} from './project-taco-home.mjs';
import {projectGuidedPathways,projectJanuaryPlanning} from './project-guided-pathways.mjs';
import {projectResearchContinuity} from './project-research-continuity.mjs';
import {projectCivicGovernance} from './project-civic-governance.mjs';
import {sweepPublicReading} from './sweep-public-reading.mjs';
import {projectPlainReading} from './project-plain-reading.mjs';
import {projectShareablePdfs} from './project-shareable-pdfs.mjs';
import {organizePublicSubjects} from './project-topic-organization.mjs';
import {projectPublicLinks,projectReviewedFallbacks} from './project-public-links.mjs';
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
const residentSourceReceipt=projectResidentSourceReview({read,write});
const residentExpected=Object.keys(residentReviews).sort();
const residentActual=JSON.parse(read('v2/data/community-resources-2026-12-26.json')).sourceReview?.reviewedRecords;
if(residentExpected.length<35||residentSourceReceipt.records!==residentExpected.length||JSON.stringify(residentActual)!==JSON.stringify(residentExpected)||residentSourceReceipt.renderedCards<residentSourceReceipt.records)throw Error('Resident source projection incomplete');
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
for(const name of ['qp-news-media','qp-community-pulse','qp-free-resources','qp-ai-safety','qp-find-help-rawlings',...Object.values(top10TileArt).map(x=>x.asset),...Object.values(financeTileArt),'qp-atlas-preview-sheet']){
 const relative='story-tiles/'+name+'.webp';const from=path.join(ROOT,'assets',relative);
 if(!fs.existsSync(from)||fs.statSync(from).size<1000)throw Error('Missing dedicated artwork '+relative);
 write('assets/'+relative,fs.readFileSync(from));
}


// Explicit, source-credited local photography allowlist. Preserve only reviewed image bytes.
for(const [name,expected] of [["rawlings","16236a34e9d98cf3e50443dbd902ef52d3e038f3f8b353bd312bde8b129708d1"],["cityhall","211feba761f51addf136bde2cee8edf7253ea01b8f5eb936e970ea20ad470adc"],["fair","6baa12a1d414a76fc8d3c2ccdc9654ffccc9caaaf18cb35718867188afa85687"],["court","1e425839b253d9e62328823b05dc6cc635e38fa44fc3f3bdc53d83636faadbb9"],["steel","6a59af096d35751b0af028f01c1cfa66f29e8f90df9de3fb38b3db36b7ce4e46"],["hospital","dd1f70fff563d920ccf616aafcf80056e934a856a4ec5e081b55ea111681fdcc"],["depot","397c6f9af01b8e6acf0d130e971f60680937a84d0e9965f3ea6e828db3249273"],["bridge","f4b4cdc6d4ec80a20c4cb0583e9135f8052bc310fcda28c8a82722ff70002174"],["fire","649e13973c2338a4b4a2e077b94e6ff7a9310048b96a2ff58e5091f29054218e"],["lake","6c5d3d3cd11a1e831044b61a7c01aceb114c813f4dca463c63d5db06412a49ae"],["satellite","b90f8aa38ce08c7ac13bda3c5fa104bcc8804ed1115bb51eff3e79cfeb2535ee"],["csulibrary","4d60fa09bb211d91b88ac219138150e3225e18601f5e5a1f46205cb8c81c427e"],["riverwalk","77cb50f4eb14bbc101a54cfc0138a3923753907d57d8571c94a98eb48d0e16c0"],["university","2953466c7cc535e18d61618ab207fe6b58a3ca525c534cd15a592712331d9276"],["federal","430df901fa1f95899667263e3ed8fa88b595bf2570afecc9584ea7231d41b19e"],["downtown","33118b11f9f81c81c297f5a960a53102f201a5a5f572a61975d62d12b7f3bd8c"]]){
 const relative='pueblo-photographs/'+name+'.webp';const from=path.join(ROOT,'assets',relative);
 if(!fs.existsSync(from))throw Error('Reviewed Pueblo photograph absent: '+relative);
 const bytes=fs.readFileSync(from);if(hash(bytes)!==expected)throw Error('Reviewed Pueblo photograph digest mismatch: '+relative);
 write('assets/'+relative,bytes);
}


// Independently authored, source-attributed illustrations matching the original header.
// Keep documentary photographs as source-reference assets; original artwork remains visible in the reader.
for(const [name,expected] of [["bridge","64fa33a73489e012b7598abcd35ffe5168ccbae8ff5c07d2af2fe8f3a32e8c76"],["cityhall","2dea925dc98635388e282e4ca61b10907840849eb76c9f5166263416afb54526"],["court","5ff5a37131a5183adb4e13d8c1fb0c03e8dabe629626f89dea12f8c17f06f4eb"],["csulibrary","ea3a2a32ccbc9ca0e4a7afdab4dfb4966dee6cc839c4674d592503f238759cfe"],["depot","8ab3ce3ab7facdf0915ee18a32f35e57f88ebbee2b54e73974ceeb726763d3be"],["downtown","18bf5687344783c96da63c672b412fd7dd8dad4b99ed5a726c9b92366ae5c1f6"],["fair","e890b09ca729905449f8b124436af2675e9b3a32ef2540e8526d7db6cc96da4d"],["federal","83e76778fcb4ddf6463ff04ee848228f148e2779192aeb4673565c555ccd8ee7"],["fire","9e3eb19f69dc4c51e7b289071f5a69533ad9916bd6a18f8b035cc0edb40e6cb1"],["hospital","439f046bdec03adb1f1a1c4e6a23d1beddd1922a21f5ec0e102a629ccfd45b8a"],["lake","381cdd5cb2eb9db603cb479df64f59c56d086ed0a387b00c31d2257094b4ed9b"],["rawlings","78a6c4bad6c8288a75158bd061de41b8fdca960a17f377e81530cee8fec477a8"],["riverwalk","97f7faa47adf11189f965aaefb10a309015ee8e3bbf549b557febe2ce953c8d8"],["satellite","0f9334f17a111e28ab2b017939dc3d5f6dcd912985fa95dc47bf4612dc817353"],["steel","cd3ee32af5038cd4c4cff73b9745d7f18f446f2b8ca9a5aadac11d4774779683"],["university","1125ec4f5ab1edeb5f9506ee87bc08e21c1917f1a8ed1ed9fe1b5fd187105745"],["editorial-ai","f667535b480fedf0dbd3de0f21bf311283b71aae2ee287e95b9c320c09843603"],["editorial-cityhall","305dbbfd1136e7d2456d3212ac6553f854f3dd2abe575edd18bf232915612451"],["editorial-court","2ae48eb7e9ca145e3fb7e6960bba16c7b9ce07830e00f364589d35ebd749953f"],["editorial-depot","fee73f77747083e0f157cd8fb5282c87b0bad82130006f436815832dc8ec8190"],["editorial-health","a17d1a661897e4f43471843df2c5d305d5fbf55f428704856cf4169f210b1918"],["editorial-help","83567a5bdb9e38f6793f2136402fb9315cf2aafac4779a81d6e9e015200c72a2"],["editorial-housing","0566dd48849f538a1f3c0055b56eecb22772f0d664820cdeb6c5d8dc8d954dfa"],["editorial-lake","77f4183710640133b203b8b1122b423602fe157a9057237ed656475808e2465d"],["editorial-learning","d014dc7afd24b1b8ce60bd01e95d37dc0b406d7edff0a01d96d781f6433721d0"],["editorial-ledger","6878340096109219b0c066955f8b2dc138599fa36f52b5e907d1959c4da082cd"],["editorial-rawlings","f4b0cbe9438230dfa97dda0c377d9a16b80a44be7772d4c93d5d7c7c625db47e"],["editorial-riverwalk","d9ee6aad7329fa29868f54e4849bfef2c81433de92064b73b9eb7e3593af3ef6"],["editorial-steel","e3c869ec654a0acbad23bfa06bb3978193a0eb3f08f0a08cac8660d7a77ac53a"]]){
 const relative='pueblo-illustrations/'+name+'.webp';const from=path.join(ROOT,'assets',relative);
 if(!fs.existsSync(from))throw Error('Reviewed Pueblo illustration absent: '+relative);
 const bytes=fs.readFileSync(from);if(hash(bytes)!==expected)throw Error('Reviewed Pueblo illustration digest mismatch: '+relative);
 write('assets/'+relative,bytes);
}

// Header-style family and subject art; old art retained for rollback.
for(const [name,expected] of [["header-style-ai-20261231","891df83668f590baebf33000f7f38fd193c7c3aaea1c9cc94288ec0bb452cdbc"],["header-style-bus-20261231","9adce40666cfd909a2e178cb8f5fc3b008a88cbaaf46005625b7ea119b54b2da"],["header-style-carousel-20261231","f0507932e21e460b02c85b3f5defac988f55678fe9a4e5b77fbd6299b84a3584"],["header-style-chieftain-20261231","e5f1df2d0b4205f399fcd694f30951cabc768046fe47234e07e0ebc05439ee12"],["header-style-chile-20261231","923ee159f65d9102f981334a8bd3f4ae0a78c94fe07342bbe51f86dfac7a79d8"],["header-style-cityhall-20261231","c64339bd2628c9bd22078fb604ecb5894797c54075bb353ecd2210dabe78823d"],["header-style-court-20261231","ef6c2210a32697abc9f54175cb1e151a54cac4fab84c08a8868609dfc1647350"],["header-style-depot-20261231","bd5d74c4f404cdb7b840ac0ca5ec9df2f1f874e1cdd8bee8699e8807c425efc9"],["header-style-federal-20261231","5d3f63b7c7c531684cb56d9ab09e6f3dc6fe23ed93a15f9c6bde211c75ce1011"],["header-style-fire-20261231","ebb7f26672c02076278d5f6f3f31843a896fe4272468c426c029349d73e35ed7"],["header-style-health-20261231","bcf7d31c7787b950a248f685f383fae9afcf8816c1b254c13dea17a43a634447"],["header-style-help-20261231","dd0abfbaf593c51eb2fcc7bfabca5f75b42f41c11d6eef02a5a611d0ab0a7310"],["header-style-housing-20261231","95ee783fea824ef94f5884688130a05808a2ed2bcdb943d1458e142ef9f33171"],["header-style-lake-20261231","32ea5568ec02da0f0724125420d2d3043816648653980d3d03edec0f4833d6e9"],["header-style-ledger-20261231","4522ab168a964ad46b481c3a861e371b3439d630e2b6cac2a1fa1c2facf4ac92"],["header-style-neighborhood-20261231","5421e57cd882464a02b7613988faa7ddb0e357a2af3606a39ecdb1966887ab4d"],["header-style-pcc-20261231","1a8ecf656583b1d5218ee736e392d2a25ed150b0ef976470b2143d27361a5e1c"],["header-style-rawlings-20261231","95aea800ec204f5e43cb5765e3cc6f1f19c9f5c82413924597626a6980a655ab"],["header-style-rights-20261231","04b4d2a0e0e93be6c1226835bec248c007efaebf02a12f9c46644e06db7b9ed6"],["header-style-river-20261231","8ee9cfe5cb3237fba801dcac02ce885998bb764311b869e0ddffc78a10d16197"],["header-style-riverwalk-20261231","3bb0e15121ccb497f06f72c72ea226d3aad5d6db96f889e5b29da5596e6aebbf"],["header-style-rosemount-20261231","b38408103c89e84499b9028d5fcfd16ddbe6ebe81bdb0ed8e919014a09fb414f"],["header-style-steel-20261231","07945ce2102f6925de34d27c79c5f294a5f765f5ea16d20f2ff618dfcffc1c7e"],["header-style-utilities-20261231","10a6afba60a345babbf15ddf1e7911cc10e603e34ac0dd279d2e73b39858708a"]]){
 const relative="pueblo-illustrations/"+name+".webp",bytes=fs.readFileSync(path.join(ROOT,"assets",relative));
 if(hash(bytes)!==expected)throw Error("Header-style illustration digest mismatch: "+relative);
 write("assets/"+relative,bytes);
}

const heatIllustration="assets/pueblo-illustrations/header-style-recovered-heat-20261231.webp";
const heatBytes=fs.readFileSync(path.join(ROOT,heatIllustration));
if(hash(heatBytes)!=="aa30c59de175b7028696fad98de48fcb1a567158553bdba65cb727d53be8f929")throw Error("Heat reuse art digest mismatch");
write(heatIllustration,heatBytes);

// Explicit public-only registry; no raw observations or private records.
write('data/qp-public-technology-observatory-2026-12-05.json',fs.readFileSync('public/data/qp-public-technology-observatory-2026-12-05.json'));
write('_headers',fs.readFileSync('public/_headers'));
write('.well-known/security.txt',fs.readFileSync('public/.well-known/security.txt'));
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
// Restore previously public catalog entries as static HTML, without importing legacy JS.
if(fs.existsSync(path.join(out,'sources.html'))){
 const raw=fs.readFileSync(path.join(ROOT,'data/q-pueblo-public-catalog-2026-11-08.js'),'utf8');
 const catalog=JSON.parse(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1));
 const sources=catalog.sources;
 if(!Array.isArray(sources)||sources.length!==catalog.stats.publicSourceLinks||new Set(sources.map(s=>s.id)).size!==sources.length)throw Error('Historical source inventory mismatch');
 const rows=sources.map(s=>{
  const url=new URL(s.url);
  if(!['https:','http:'].includes(url.protocol)||url.username||url.password)throw Error('Invalid public catalog URL: '+s.id);
  return '<li><a href="'+escapeReading(s.url)+'" rel="noopener noreferrer">'+escapeReading(s.title)+'</a> — '+escapeReading(s.publisher)+' · '+escapeReading(s.type)+' · Source date: '+escapeReading(s.asOf)+' · '+escapeReading(s.id)+'</li>';
 }).join('');
 const block='<section id="historical-source-inventory"><h2>Historical public source inventory</h2><p>'+sources.length+' public links from the November 8, 2026 catalog; source dates are historical metadata, not current verification. Links may have changed.</p><ol>'+rows+'</ol></section>';
 write('sources.html',read('sources.html').replace('</main>',block+'</main>'));
}
for(const [route,title,entries] of [
 ['follow-money.html','Read the current public-money research',[
 ['/v2/research/county-money-ledger-2026-12-05.html','County debt and public services'],
 ['/v2/research/county-fiscal-workforce-2026-12-04.html','County budget and workforce'],
 ['/v2/fiscal-recovery-2026-11-28.html','Fiscal recovery options'],
 ['/v2/research/black-hills-energy-2026-12-04.html','Electricity rates and household costs'],
 ['/v2/kos/money.html','Public money research and original records']]],
 ['qify.html','Browse public research without interactive tools',[
 ['/v2/library.html','Published research library'],
 ['/v2/now.html','Current regional research'],
 ['/sources.html','Historical source library'],
 ['/v2/records-access.html','Evidence and public records']]]
]){
 if(!fs.existsSync(path.join(out,route)))continue;
 const block='<section><h2>'+escapeReading(title)+'</h2><p>These links work without JavaScript. Historical records remain dated; the linked research explains evidence and limitations.</p><ul>'+entries.map(([url,label])=>'<li><a href="'+escapeReading(url)+'">'+escapeReading(label)+'</a></li>').join('')+'</ul></section>';
 write(route,read(route).replace('</main>',block+'</main>'));
}
// Keep old research dates intact and surface the newer existing editorial watch.
const watch=JSON.parse(read('v2/now-2027.json'));
if(fs.existsSync(path.join(out,'updates.html'))){
 const block='<section><h2>Newer published regional watch</h2><p>Editorial edition '+escapeReading(watch.asOf)+'; not a live feed or a recheck of the archived ledger.</p><ul>'+watch.items.map(i=>'<li><a href="/v2/now.html#issue-'+escapeReading(i.slug)+'">'+escapeReading(i.title)+'</a></li>').join('')+'</ul></section>';
 write('updates.html',read('updates.html').replace('</main>',block+'</main>'));
}
if(fs.existsSync(path.join(out,'report-county-budget-2027.html'))){
 const block='<section><h2>Review status and newer coverage</h2><p>The original report’s November 15, 2026 recheck deadline has passed. Its figures have not been fully reverified for this release. The November 21 regional watch includes a newer dated budget summary. The official county budget directory was checked again on December 7, 2026: preliminary budget materials were listed, and no adopted document was located. The County’s adopted budget is now listed, and the December 15 adoption supersedes this historical review. See the adopted figures and source in the December 24 year-end record. A <a href="https://www.noticeregistry.com/colorado/notice/public-hearing-pueblo-233195">published hearing notice</a> identifies December 10 as the anticipated adoption hearing. This directory check does not verify every figure in the earlier report or establish that no adoption has occurred.</p><p><a href="/v2/now.html#issue-county-budget-2027">Read newer budget coverage</a> · <a href="/v2/research/county-budget-recovery-2026.html">Read the full fiscal recovery research paper and LEAP model</a> · <a href="https://county.pueblo.org/budget-and-finance-department/2027-budget">Official county budget directory</a></p></section>';
 write('report-county-budget-2027.html',read('report-county-budget-2027.html').replace('<section class="archive-text">',block+'<section class="archive-text">'));
}
if(fs.existsSync(path.join(out,'topics.html'))){
 const block='<p>The eight earlier cross-system learning entryways and the ten historical issue-library categories are different organizational schemes. The current Q Pueblo homepage has 26 topic entrances. The historical catalog includes 174 records; 150 denotes an earlier selection, not current topics.</p>';
 write('topics.html',read('topics.html').replace('<section class="archive-text">',block+'<section class="archive-text">'));
}
// Archive supplements are explicitly separate from the original fingerprinted text.
const legacyReviewDates={
 'report-csac-2027.html':'2026-11-16','report-budget-2026.html':'2026-11-16',
 'report-food-assistance.html':'2026-11-22','report-aspen-recovery-costs.html':'2026-11-21',
 'county-financial-transparency.html':'2026-12-02','county-audit-cost-and-delay.html':'2026-12-02',
 'county-commissioner-compensation.html':'2026-12-02','county-budget-explanation-reconciled.html':'2026-12-02','county-pension-and-workforce.html':'2026-12-02'
};
for(const [route,day] of Object.entries(legacyReviewDates)){
 if(!fs.existsSync(path.join(out,route)))continue;
 const block='<section aria-label="Evidence freshness"><h2>Historical evidence — review date passed</h2><p>Recorded review date: '+day+'. This archived edition has not been fully reverified. Its original source dates and limitations still apply.</p><p><a href="/v2/now.html">Check newer research</a> · <a href="/v2/records-access.html">Find original records</a></p></section>';
 write(route,read(route).replace('<section class="archive-text">',block+'<section class="archive-text">'));
}
if(fs.existsSync(path.join(out,'report-city-mill-levy-2026.html'))){
 const block='<section><h2>December 7 calculation note</h2><p>At full collection, $1,386,854,524 × 15.633 ÷ 1,000 = $21,680,696.77. The published net estimate of $21,280,697 is about $400,000 lower (1.845% of gross). The background paper identifies estimated uncollectible taxes; the exact allowance and conflicting fiscal-year labels still require clarification.</p></section>';
 write('report-city-mill-levy-2026.html',read('report-city-mill-levy-2026.html').replace('<section class="archive-text">',block+'<section class="archive-text">'));
}
// Bring the actual existing public research into the reader and KOS before release verification.
const budgetSupplement=projectBudgetEvidence({read,write});
const knowledgeReceipt=projectKnowledge({sourceRoot:ROOT,stageRoot:out,read,write,additionalAuthoredPapers:[createPaper(),budgetSupplement]});
restorePublicTools({sourceRoot:ROOT,stageRoot:out,read,write});
projectInformationHub({read,write});
projectIntelligenceCompletion({read,write});
projectAnswerDelivery({stageRoot:out,read,write});
projectAnswerExtensions({stageRoot:out,read,write,graph:readingContext.graph,sourceRoot:ROOT});
projectStoryPresentation({stageRoot:out,read,write});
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

// Index the public resident resource guides from their exact staged readings.
// Do not conflate source directory entries, services, or provider identities.
{
 const indexPath='v2/library-index.v1.json';
 const index=JSON.parse(read(indexPath));
 const guides=[
  ['v2/research/county-budget-recovery-2026.html','Pueblo County budget: evidence, debt and recovery','2026-12-04','Preliminary budget; dated amendments and conditional scenarios, not audited savings'],
  ['v2/research/county-fiscal-workforce-2026-12-04.html','Pueblo County debt, layoffs and public safety','2026-12-04','Reported workforce changes and alternatives; actual outcomes unresolved'],
  ['v2/research/bessemer-creativity-hub.html','Bessemer Creativity Hub — Swartz Building and neighborhood revitalization','2026-11-30','Community-originated proposal; no property control, funding or development approval established'],
  ['v2/research/authorization-integrity-2026-12-04.html','When security interrupts legitimate work','2026-12-04','Source-linked public education; not a live security audit'],
  ['v2/research/pueblo-prohibition-history-2026-12-04.html','Pueblo during Prohibition: the economy beneath the Steel City','2026-12-04','Developing historical research; original court records not retrieved'],
  ['v2/cultural-atlas.html','Discover Pueblo: art, culture and living heritage','2026-12-04','Source-linked cultural discovery edition; not a complete inventory or live calendar'],
  ['v2/research/public-asset-intelligence-2026-12-04.html','Public buildings, property taxes and lifecycle costs','2026-12-04','Dated research candidate; costs and tax incidence not fully reconciled'],
  ['v2/community-life.html','Things to do, eat, see and create in Pueblo','2026-12-03','Dated organizer-linked directory; not a live calendar'],
  ['v2/everyday-resources.html','Enjoy, learn, find help and connect in Pueblo','2026-12-03','Initial living resource guide; check provider terms, hours and availability'],
  ['v2/community-resources.html','Find local help in Pueblo County','2026-12-26','Dated help directory; selected public sources refreshed; eligibility and availability must be confirmed']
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
// Presentation recovery only: restore the approved logo on phones without changing the earlier tile layout.
for(const route of ['index.html','v2/index.html']){
 const html=read(route);
 const source='<source media="(max-width: 760px)" type="image/webp" srcset="/assets/pueblo-riverwalk-hero-mobile.webp">';
 if(html.split(source).length!==2)throw Error('Expected original mobile source: '+route);
 write(route,html.replace(source,'<source media="(max-width: 760px)" type="image/jpeg" srcset="/assets/q-pueblo-approved-logo.jpg" width="1536" height="1152">'));
}
auditReadingEstate({stageRoot:out,read,write});
// One public safety entrance. Keep the historical staffing report and all dated research reachable.
for(const route of ['index.html','v2/index.html']){
 let html=read(route),removed=0;
 html=html.replace(/<a\b[^>]*href="\/nov18-sheriff-workforce\.html"[^>]*>[\s\S]*?<\/a>/g,card=>{
  if(!/Sheriff staffing/i.test(card))return card;
  removed++;return '';
 });
 if(removed!==1)throw Error('Expected one redundant sheriff staffing entrance: '+route);
 write(route,html);
}
{
 const route='v2/kos/safety.html';let html=read(route);
 const anchor=/<article\b[^>]*id="topic-police-and-sheriff"[^>]*>(?:(?!<\/article>)[\s\S])*?<h3\b[^>]*>[\s\S]*?<\/h3>/;
 if(!anchor.test(html))throw Error('Missing police and sheriff subject');
 html=html.replace(anchor,m=>m+'<div id="city-police"><h4>Pueblo Police Department — City of Pueblo</h4><p>City police officers respond to calls, investigate crime and enforce traffic laws within the city. Their staffing and budget are separate from the county sheriff’s budget. In December 2026, city officials encouraged eligible county deputies affected by budget reductions to apply for city police jobs. Hiring is not guaranteed, and moving an officer to a city job does not replace a lost county position.</p><p><a href="https://www.pueblo.us/1589/Operations-Bureau">City police operations</a> · <a href="/v2/research/county-fiscal-workforce-2026-12-04.html#deputy-recruitment-20261204">December 4 recruitment research</a></p></div><div id="county-sheriff"><h4>Pueblo County Sheriff’s Office</h4><p>The Sheriff’s Office provides patrol and investigative services across unincorporated Pueblo County and operates the county detention facility. Our December 4 research examines budget reductions, staffing proposals, labor negotiations and possible effects on public services. Proposed savings are not the same as final spending or actual job losses. The final effects on staffing and service coverage were not established in that edition.</p><p><a href="/nov18-sheriff-workforce.html">Earlier sheriff staffing and labor agreement research</a> · <a href="/v2/research/county-fiscal-workforce-2026-12-04.html">County finances, staffing and recovery options</a></p><p><a href="https://www.pueblosheriff.com/182/Law-Enforcement">Sheriff’s law enforcement services</a> · <a href="https://www.pueblosheriff.com/31/Detention-Center">County detention center</a></p></div><h4>How the two agencies connect</h4><p>Both serve the Pueblo region, but their roles, budgets and staffing are not interchangeable. Our research follows each agency separately, including shared responsibilities and how changes in one can affect the other. For an emergency, call 911.</p>');
 write(route,html);
}

// Restore the existing dedicated rail illustration and common framed layout.
write('assets/story-tiles/qp-corrected-coco-rail.webp',fs.readFileSync(path.join(ROOT,'assets/story-tiles/qp-corrected-coco-rail.webp')));
for(const route of ['index.html','v2/index.html']){
 let html=read(route);
 const re=/<section\b[^>]*aria-label="Colorado Connector research"[^>]*>[\s\S]*?<\/section>/g;
 let count=0;
 html=html.replace(re,()=>{count++;return '<section class="section wrap" id="coco-research" aria-label="Colorado Connector research"><div class="qp-priority-subjects"><a class="subject-tile story-entry" href="/colorado-connector.html"><img class="art qp-dedicated-art" src="/assets/story-tiles/qp-corrected-coco-rail.webp" alt="" width="504" height="504" loading="lazy" decoding="async"><span class="tile-body"><strong class="tile-title">Colorado Connector — Follow the Money</strong><span class="tile-question">Explore rail taxes, Pueblo service and public spending.</span></span></a></div></section>';});
 if(count!==1)throw Error('Expected one Colorado Connector research entrance: '+route);
 write(route,html);
}
write('v2/site.css',read('v2/site.css')+'\n/* Keep the navigation gradient inside the shared opening frame. */\n#home header.site{background:transparent;box-shadow:none;border-bottom:0}\n#home header.site>.nav-inner{background:linear-gradient(100deg,#08152d,#25204a 53%,#503065);border-bottom:1px solid #d3ad70;max-width:1320px;box-sizing:border-box}\n#home #main #coco-research .qp-priority-subjects{margin:0;min-width:0;max-width:100%}\n');
// Consolidate participation into one homepage link and one accessible options page.
{
 const destination='/v2/connect.html';
 let options='';
 for(const route of ['index.html','v2/index.html']){
  let page=read(route);
  const pattern=/<section\b[^>]*id="contact-pueblo"[^>]*>[\s\S]*?<\/section>/g;
  let hits=0;
  page=page.replace(pattern,block=>{
   hits++;
   if(route==='index.html'){
    options=block.replace(/<details class="subject-tile story-entry qp-contact-tile">[\s\S]*?<\/details>/g,card=>{
     const title=card.match(/<strong class="tile-title">([\s\S]*?)<\/strong>/)?.[1];
     const guide=card.match(/<div class="qp-contact-guide">[\s\S]*<\/div>(?=<\/details>$)/)?.[0];
     if(!title||!guide)throw Error('Contact option missing title or editable draft');
     return '<details class="qp-contact-option"><summary>'+title+'</summary>'+guide+'</details>';
    }).replace('Choose a tile to prepare an editable message','Choose an option to prepare an editable message').replace('class="qp-community-grid qp-contact-grid"','class="qp-contact-options"');
    if((options.match(/class="qp-contact-option"/g)||[]).length!==6)throw Error('Preserve six contact options');
   }
   return '<section class="section wrap" id="contact-pueblo" aria-label="Connect with Q Pueblo"><p><a class="qp-connect-link" href="'+destination+'"><strong>Connect, Ask &amp; Contribute</strong><span>Questions, corrections, information and feedback</span></a></p></section>';
  });
  if(hits!==1)throw Error('Expected one contact entrance '+route);
  write(route,page);
 }
 write('v2/connect.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Connect, Ask &amp; Contribute | Q Pueblo</title><link rel="stylesheet" href="/v2/site.css"><script defer src="/v2/rrr-entry.js"></script></head><body id="qp-connect-page"><a class="skip" href="#main">Skip to content</a><header class="site"><div class="wrap nav-inner"><a class="brand" href="/">Q Pueblo</a><nav aria-label="Main navigation"><a href="/">Home</a> · <a href="/v2/kos/ask.html">Ask Q</a></nav></div></header><main id="main" class="wrap story-shell">'+options.replace('<h2 id="contact-pueblo-title">','<h1 id="contact-pueblo-title">').replace('contribute</h2>','contribute</h1>')+'</main></body></html>');
 write('v2/site.css',read('v2/site.css')+'\n#home #contact-pueblo{padding:.75rem 0}#home #contact-pueblo p{margin:0}#home .qp-connect-link{display:inline-flex;align-items:center;min-height:44px;font-weight:700}#qp-connect-page .qp-contact-options{display:grid;gap:.5rem}#qp-connect-page .qp-contact-option{border:1px solid #b69fca;border-radius:8px;padding:.65rem;background:#18253c;min-width:0}#qp-connect-page .qp-contact-option>summary{cursor:pointer;min-height:44px;display:list-item;font-weight:700;color:#ffe2a4;padding:.45rem}#qp-connect-page .qp-contact-guide{position:static;width:100%;max-width:100%;box-sizing:border-box;margin:0;padding:.6rem;overflow-wrap:anywhere}#qp-connect-page .qp-contact-guide :is(input,textarea){width:100%;max-width:100%;box-sizing:border-box}\n');
}


// Restore individual approved artwork from the preserved edition without changing the layout.
const recoveredArt=[
 ['#airport','Pueblo airport leases','qp-corrected-airport',504,'qp-research-picture'],
 ['#heritage','The stories beneath our city','qp-dimensional-heritage-stories',1024,'art'],
 ['#atlas','Historical Atlas maps','qp-dimensional-heritage-atlas',1024,'art'],
 ['#help','Find Help &amp; Take Part','qp-dimensional-discovery-help',1024,'art']
];
for(const [,label,name] of recoveredArt)write('assets/story-tiles/'+name+'.webp',fs.readFileSync(path.join(ROOT,'assets/story-tiles/'+name+'.webp')));
for(const route of ['index.html','v2/index.html']){
 let html=read(route);
 for(const [,label,name,size,cls] of recoveredArt){
  let hits=0;
  html=html.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g,block=>{
   if(!block.includes('qp-feature-tile')&&!block.includes('subject-tile'))return block;
   const title=block.match(/<strong\b[^>]*>([\s\S]*?)<\/strong>/)?.[1];
   if(title?.toLowerCase()!==label.toLowerCase())return block;
   const img=/<img\b[^>]*class="[^"]*(?:qp-research-picture|\bart\b)[^"]*"[^>]*>/;
   if(img.test(block)){hits++;return block.replace(img,'<img class="'+cls+' qp-dedicated-art" src="/assets/story-tiles/'+name+'.webp" width="'+size+'" height="'+size+'" alt="" loading="lazy" decoding="async">');}
   const art=/<span\b[^>]*class="[^"]*(?:qp-research-picture|\bart\b)[^"]*"[^>]*>/;
   const start=block.match(art);if(!start)throw Error('Artwork missing: '+label);
   const tags=/<\/?span\b[^>]*>/g;tags.lastIndex=start.index+start[0].length;let depth=1,end=-1;
   for(let t;t=tags.exec(block);){depth+=t[0].startsWith('</')?-1:1;if(depth===0){end=tags.lastIndex;break;}}
   if(end<0)throw Error('Artwork wrapper unclosed: '+label);
   hits++;return block.slice(0,start.index)+'<img class="'+cls+' qp-dedicated-art" src="/assets/story-tiles/'+name+'.webp" width="'+size+'" height="'+size+'" alt="" loading="lazy" decoding="async">'+block.slice(end);
  });
  if(hits!==1)throw Error('Expected one recovered artwork slot '+label+' '+hits);
 }
 // Keep the existing help entrance, with its secondary link pointing to the bottom contact entry.
 html=html.replace(/(<article class="support-card qp-discovery-card">)([\s\S]*?)(<\/article>)/g,(block,open,body,close)=>/Find Help &amp; Take Part/i.test(body)?open+body.replace(/href="\/#contact-pueblo"/g,'href="#contact-pueblo"')+close:block);
 // The single contact entry follows every other homepage section, immediately above the footer.
 const contact=/<section\b[^>]*id="contact-pueblo"[^>]*>[\s\S]*?<\/section>/;
 const entry=html.match(contact);if(!entry)throw Error('Single contact entrance absent '+route);
 html=html.replace(entry[0],'').replace('</main>',entry[0]+'</main>');
 html=html.replace('Each story should explain the evidence, responsible institutions, what is disputed, what remains unknown, practical effects and possible responses.','Our stories explain what the evidence tells us, what remains uncertain and how local decisions affect residents.');
 write(route,html);
}

write('v2/site.css',read('v2/site.css')+'\n#home #contact-pueblo .qp-connect-link{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.3rem;text-align:center;width:100%;min-height:64px;padding:.85rem 1rem;box-sizing:border-box;border:1px solid #d3ad70;border-radius:10px;background:#18253c;color:#fff4d9;text-decoration:none}#home #contact-pueblo .qp-connect-link span{font-size:.9rem;font-weight:400;color:#e1ecf4}#home #contact-pueblo .qp-connect-link:hover,#home #contact-pueblo .qp-connect-link:focus-visible{background:#2b3654;text-decoration:underline}\n');
organizePublicSubjects({read,write});
console.log(JSON.stringify({civicGovernance:projectCivicGovernance({read,write})}));
console.log(JSON.stringify({plainReading:projectPlainReading({read,write})}));
sweepPublicReading({stageRoot:out,read,write});
let livePaths=fileHashes(out).filter(x=>x.path.endsWith('.html')).map(x=>x.path);
projectPublicLinks({routes:livePaths,read,write});
const pdfReceipt=projectShareablePdfs({out,read,write});
console.log(JSON.stringify({shareablePdfLibrary:pdfReceipt}));
// December 12 regional connections: add dated public navigation without changing archived source editions.
{
 const url='/v2/research/regional-connections-2026-12-12.html';
 const id='regional-connections-20261212';
 const card='<section class="section wrap" id="'+id+'"><p class="eyebrow">December 12, 2026 · Developing research</p><h2><a href="'+url+'">What connects Pueblo’s decisions?</a></h2><p>Budget vote, Falcon hearing, data center rules, healthcare, shelter expansion and neighborhood development: see the dates, evidence gaps and shared effects.</p></section>';
 for(const route of ['index.html','v2/index.html']){
  const html=read(route),re=/<section\b[^>]*id="contact-pueblo"[^>]*>/;
  if(!re.test(html)||html.includes(id))throw Error('December update homepage insertion '+route);
  write(route,html.replace(re,m=>card+m));
 }
 for(const route of ['v2/now.html','v2/library.html','v2/research/ecoasis-2026-11-30.html','v2/research/project-falcon-2026-12-08.html','v2/research/county-budget-recovery-2026.html','v2/research/pediatric-medicaid-continuity-2026-12-01.html']){
  const html=read(route);
  if(!html.includes('</main>')||html.includes(id))throw Error('December update crosswalk '+route);
  write(route,html.replace('</main>',card+'</main>'));
 }
 const library=JSON.parse(read('v2/library-index.v1.json'));
 const entry={id:'route:regional-connections-2026-12-12',title:'What connects Pueblo’s decisions?',url,collections:['pages'],edition:'2026-12-12',editionMeaning:'Selected research and decision update; original sources retain their dates',status:'Developing research; reported decisions and evidence gaps distinguished',recordIds:[],text:'County budget adoption vote December 15; Falcon hearing December 14; Ecoasis and data center rules December 17; Pueblo Shelter groundbreaking December 16; Medicaid, Resource Exchange case management, Dillon Drive, Public Works leadership, state transition, Bessemer heritage, AI energy, institutional cooperation, shared water, schools, public costs and jobs. Dated research and original source links. No final outcomes asserted.'};
 if(library.documents.some(x=>x.id===entry.id||x.url===url))throw Error('Repeated December update search identity');
 library.documents.push(entry);
 const pages=library.collections.find(x=>x.id==='pages');if(pages)pages.count=library.documents.filter(x=>x.collections?.includes('pages')).length;
 write('v2/library-index.v1.json',JSON.stringify(library)+'\n');
}
// December 15 county budget evidence edition: connect existing research without rewriting history.
{
 const url="/v2/research/county-fiscal-accountability-2026-12-15.html", title="Pueblo County 2027: who bears the budget cuts, and how do we recover?";
 const card='<section aria-label="County fiscal accountability"><h2>December 15 county budget update</h2><p>The official directory now lists the adopted budget; final appropriations still need reconciliation. Compare leadership costs, workforce impacts, debt and service continuity.</p><p><a href="'+url+'">Read the county accountability report and data</a></p></section>';
 for(const route of ['v2/research/county-fiscal-workforce-2026-12-04.html','v2/research/county-money-ledger-2026-12-05.html','v2/research/county-budget-recovery-2026.html','v2/now.html','v2/kos/money.html','v2/kos/governance.html','v2/library.html','pueblo-2027-transition.html']){
  if(!fs.existsSync(path.join(out,route)))throw Error('County fiscal crosswalk missing '+route);
  const h=read(route);if(!h.includes('</main>')||h.includes('href="'+url+'"'))throw Error('County fiscal crosswalk invalid '+route);
  write(route,h.replace('</main>',card+'</main>'));
 }
 const library=JSON.parse(read('v2/library-index.v1.json'));
 const entry={id:'route:county-fiscal-accountability-2026-12-15',title,url,collections:['pages','living'],edition:'2026-12-15',editionMeaning:'Dated county budget hearing and adopted document listing',status:'Adopted document listed; final figures and vote reconciliation open',recordIds:[],text:read("v2/research/county-fiscal-accountability-2026-12-15.txt")};
 if(library.documents.some(d=>d.id===entry.id||d.url===url))throw Error('Duplicate county accountability reading');
 library.documents.push(entry);
 for(const c of library.collections)if(['pages','living'].includes(c.id))c.count=library.documents.filter(d=>d.collections?.includes(c.id)).length;
 write('v2/library-index.v1.json',JSON.stringify(library)+'\n');
}
// Connect current, source-qualified releases without restoring old executable pages.
{
 const records=[
  ['development-explorer','Regional Development Explorer','/development-explorer.html','Dated research leads; project status requires verification'],
  ['primary-jobs-2026','Primary jobs and public value','/primary-jobs-2026.html','Working report: local pay, benefits and costs'],
  ['county-revitalization-2026-12-21','Beyond Comanche: Pueblo County’s transition','/research/county-revitalization-2026-12-21.html','Formation reported in secondary sources; signed resolution not verified'],
  ['primary-jobs-calculator','Local jobs and spending calculator','/v2/research/primary-jobs-calculator.html','Hypothetical example, not a project forecast']
 ];
 const links='<section id="regional-development-dec21"><h2>Explore Pueblo’s economy and transition</h2><ul>'+records.map(([,title,url,status])=>'<li><a href="'+url+'">'+title+'</a> · '+status+'</li>').join('')+'</ul></section>';
 for(const route of ['v2/now.html','v2/library.html','reports-static.html']){
  const page=read(route);if(!page.includes('</main>'))throw Error('Regional links missing insertion point: '+route);
  write(route,page.replace('</main>',links+'</main>'));
 }
 const jobs=read('primary-jobs-2026.html');
 write('primary-jobs-2026.html',jobs.replace('</main>','<p><a href="/v2/research/primary-jobs-calculator.html">Open the local spending calculator</a></p></main>'));
 const aiPath='v2/read/subject-ai.html';
 const ai=read(aiPath), fragment=fs.readFileSync('rebuild/data/public-ai-reading.v1.html','utf8').trim();
 if(!ai.includes('</main>'))throw Error('Missing AI reading insertion point');
 write(aiPath,ai.replace('</main>',fragment+'</main>'));
 const library=JSON.parse(read('v2/library-index.v1.json'));
 const aiDoc=library.documents.find(d=>d.id==='subject:ai'&&d.url==='/'+aiPath);
 if(!aiDoc)throw Error('Missing canonical AI library record');
 aiDoc.text+=' Six local lessons: check original sources; compare artificial intelligence and institutional learning; protect personal information; distinguish proposed data-center rules from permits; keep people in charge; measure effort and energy honestly.';
 for(const [id,title,url,status] of records){
  if(!fs.existsSync(path.join(out,url.slice(1))))throw Error('Missing regional research destination: '+url);
  if(library.documents.some(d=>d.url===url))continue;
  library.documents.push({id:'route:'+id,title,url,collections:['pages'],edition:'2026-12-21',editionMeaning:'Indexed in the December 21 regional release',status,recordIds:[],text:title+' · '+status+' · economic development, jobs, labor, local public spending, Comanche transition'});
 }
 const flow=JSON.parse(read('v2/research-papers.v1.json')).papers.find(x=>x.id==='paper:follow-dollar-2026-12-22');
 if(!flow||!fs.existsSync(path.join(out,flow.url.slice(1))))throw Error('Missing registered economic circulation paper');
 if(!library.documents.some(x=>x.url===flow.url))library.documents.push({id:flow.id,title:flow.title,url:flow.url,collections:['pages'],edition:flow.edition,editionMeaning:flow.editionMeaning,status:flow.status,recordIds:[],text:flow.text});
 for(const route of ['v2/library.html','v2/read/subject-economy.html','v2/read/subject-money.html']){
  const page=read(route);if(!page.includes('</main>'))throw Error('Missing economic reading insertion point '+route);
  if(!page.includes('href="'+flow.url+'"'))write(route,page.replace('</main>','<p><a href="'+flow.url+'">Follow the Dollar: local economic circulation and household benefits</a></p></main>'));
 }
 const pages=library.collections.find(x=>x.id==='pages');if(pages)pages.count=library.documents.filter(x=>x.collections?.includes('pages')).length;
 write('v2/library-index.v1.json',JSON.stringify(library)+'\n');
}
// December 27 primary-source amendment: keep existing historical research editions intact.
{
 const link='/v2/research/council-dec28-2026.html';
 const card='<section id="dec27-agenda-primary-source" aria-label="December 28 primary-source update"><h2>December 28 evidence update: revised Council packet</h2><p>The revised 537-page official agenda packet (file 7498) was checked December 28; the earlier 524-page evidence is retained. S1 contains the nonbinding Falcon MOU; the $28.2344 million known-component scenario includes conditional debt support, while infrastructure estimates and unpriced land remain separate. RISE is an application-only proposal and the two camera measures are individual permits. At the December 28 agenda-stage review, no vote, execution or payment had been established.</p><p>December 29: the separately recovered official five-page agenda confirms the listed items; the Falcon override was reported 6–1 by <a href="https://www.koaa.com/news/local-news/in-your-community/pueblo/pueblo-city-council-overrides-mayors-project-falcon-veto-6-1">KOAA</a> and <a href="https://www.kktv.com/mayor-veto-of-project-falcon-overridden-by-pueblo-city-council-6-1">KKTV</a>. At that reporting checkpoint signed City action and other final votes remained unverified; no execution or payment was inferred. <a href="https://pueblo.granicus.com/DocumentViewer.php?file=pueblo_b91fb6935791c93c0589494cbe4d8f07.pdf&amp;view=1">Official agenda</a>.</p><p>Later December 29 official-source check: <a href="https://puebloco.portal.civicclerk.com/event/1692/overview">City motion record</a> now shows S1 approval 6–1 after the veto, M13 RISE application 7–0, M3 deputy appointment failed 1–6 and selected other votes. <a href="https://puebloco.portal.civicclerk.com/event/1692/files/report/20476">Ordinance 11335</a> includes signed disapproval but not completed post-veto signature fields. No executed agreement, loan award, appropriation by this MOU ordinance, payment or actual jobs verified. <a href="/v2/now.html#ye-dec28-council">Current motion-by-motion summary</a>.</p><p><a href="'+link+'">Read the dated agenda-stage paper and exact official source</a></p></section>';
 for(const route of ['project-falcon.html','v2/research/project-falcon-2026-12-08.html','v2/research/follow-dollar-2026-12-22.html','v2/kos/money.html','v2/kos/governance.html','v2/library.html','v2/research/pueblo-airport-hangar-2026-11-26.html','v2/leap.html']){
  const page=read(route);if(!page.includes('</main>')||page.includes('id="dec27-agenda-primary-source"'))throw Error('December agenda source crosswalk '+route);
  write(route,page.replace('</main>',card+'</main>'));
 }
}
projectResearchContinuity({stageRoot:out,read,write,paths:fileHashes(out).map(x=>x.path),sourceCommit:sha,queue:JSON.parse(fs.readFileSync('rebuild/research/2026-12-08-full-estate-completion-queue.json','utf8'))});
// Replace the flat conceptual drawing only in the public report projection; leave the original research page intact.
{
 const route='v2/research/data-centers-2026-11-30.html',html=read(route);
 const old=/<svg class="dc-art"[\s\S]*?<\/svg><p><small>Conceptual illustration, not a site rendering\.<\/small><\/p>/g;
 if([...html.matchAll(old)].length!==1)throw Error('Expected one original heat reuse concept drawing');
 write(route,html.replace(old,'<figure class="dc-concept-art"><img class="dc-art" src="/'+heatIllustration+'" width="1400" height="788" loading="lazy" decoding="async" alt="Illustrative cutaway of server racks linked by a heat exchanger and closed pipe loop to a greenhouse with plants."><figcaption><strong>One possible use of recovered heat:</strong> Server heat could be transferred through a heat exchanger to a nearby greenhouse where feasible. Hypothetical concept illustration, not an actual Pueblo site, engineering design, approved project or guaranteed outcome.</figcaption></figure>'));
}
projectTacoHome({read,write});
 // Register only the existing history projection's new reader pathway; not a new research record.
 {
  const path='v2/library-index.v1.json', library=JSON.parse(read(path));
  const entry={id:'route:time-machine',title:'Pueblo Time Travelers — Children’s Time Machine',url:'/v2/time-machine.html',collections:['pages'],edition:'2026-12-30',editionMeaning:'Learning projection of seven original source-attributed history stories dated November 14, 2026',status:'Educational adaptations; source recheck and additional historical periods pending',recordIds:[],text:'Explore Pueblo history by era and reading level. Seven existing source-attributed history stories include Indigenous borderlands, El Pueblo trading post, four communities, railroad and State Fair, steel industry, 1921 Pueblo Flood and Riverwalk; quizzes and activities. Other periods are clearly labeled research leads. No account.'};
  if(library.documents.some(d=>d.id===entry.id||d.url===entry.url))throw Error('Duplicate Time Machine route');
  library.documents.push(entry);
  const pages=library.collections.find(x=>x.id==='pages');if(pages)pages.count=library.documents.filter(d=>d.collections?.includes('pages')).length;
  write(path,JSON.stringify(library)+'\n');
 }

projectYearEndEvidence({read,write});
projectResidentTrust({read,write});
// Canonical metadata for the three reader-facing destinations confirmed live.
// Keep the existing .html routes and anchors; Cloudflare already redirects them
// to extensionless URLs. No wildcard redirect or invented organization markup.
for(const [route,slug,title,description] of [
 ['v2/now.html','v2/now','What’s Happening Now | Q Pueblo','Dated Pueblo government decisions, public hearings, budget records and source-linked updates.'],
 ['v2/connect.html','v2/connect','Connect, ask and contribute | Q Pueblo','Public corrections, questions, accessibility feedback and local research leads. No automatic submission.'],
 ['v2/public-trust.html','v2/public-trust','Public trust, disclosures and corrections | Q Pueblo','Understand evidence, corrections, privacy and unresolved ownership and funding disclosures.']
]){
 let page=read(route);
 const canonical='https://qpueblo.pages.dev/'+slug;
 const escMeta=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
 const metadata=(re,tag)=>{if(re.test(page))page=page.replace(re,tag);else page=page.replace('</head>',tag+'</head>');};
 metadata(/<link\b[^>]*\brel=["']canonical["'][^>]*>/i,'<link rel="canonical" href="'+canonical+'">');
 metadata(/<meta\b[^>]*\bname=["']description["'][^>]*>/i,'<meta name="description" content="'+escMeta(description)+'">');
 for(const [property,value] of [['og:type','website'],['og:title',title],['og:description',description],['og:url',canonical],['og:image','https://qpueblo.pages.dev/assets/pueblo-riverwalk-hero.webp']]){
  metadata(new RegExp('<meta\\b[^>]*\\bproperty=["\']'+property+'["\'][^>]*>','i'),'<meta property="'+property+'" content="'+escMeta(value)+'">');
 }
 metadata(/<meta\b[^>]*\bname=["']twitter:card["'][^>]*>/i,'<meta name="twitter:card" content="summary_large_image">');
 write(route,page);
}
// Give Spanish readers the current guide without rewriting the archived original.
{
 const route='es.html', original=read(route);
 if(original.includes('<main')&&!original.includes('current-spanish-guide'))write(route,original.replace(/<main\b[^>]*>/,m=>m+'<p id="current-spanish-guide" lang="es"><a href="/v2/es.html">Información actual, fechas importantes y ayuda en español</a></p>'));
 for(const route of ['index.html','v2/index.html']){
  let html=read(route);
  // A partial Spanish summary is not a translated equivalent of the homepage.
  html=html.replace(/<link\b[^>]*hreflang=["']es["'][^>]*>/gi,'');
  write(route,html);
 }
}
projectSubjectArt({read,write});
projectGuidedPathways({read,write,paths:fileHashes(out).map(x=>x.path)});
projectJanuaryPlanning({read,write,paths:fileHashes(out).map(x=>x.path),edition:yearEndEdition});
const documentaryReceipt=projectDocumentaryArt({read,write});
if(documentaryReceipt.length!==8)throw Error('Eight existing artwork placements with reference links required');
console.log('QP_HEADER_STYLE_ART '+JSON.stringify(projectEditorialStoryArt({read,write,paths:fileHashes(out).map(x=>x.path)})));
// Owner request: remove the incomplete Spanish-language entrance and brief
// panel from the current reader-facing site. Preserve archived source files,
// direct historical Spanish pages and provider language-access information.
{
 for(const route of ['index.html','v2/index.html','v2/community-resources.html']){
  let html=read(route);
  // Remove standalone partial-translation entrances, not external service links.
  const languageLink=/<a\b(?=[^>]*\bhref=["'](?:\/v2\/community-resources\.html#es-help|#es-help|\/v2\/es\.html|\/v2\/es|\/es\.html|\/es)["'])[^>]*>\s*(?:Español|Ayuda en español)\s*<\/a>/gi;
  html=html.replace(new RegExp(languageLink.source+'\\s*·\\s*','gi'),'').replace(new RegExp('\\s*·\\s*'+languageLink.source,'gi'),'').replace(languageLink,'');
  if(route==='v2/community-resources.html'){
   // Leave a nonvisible legacy bookmark target so existing incoming links work.
   const brief=/<section\b[^>]*\bid="es-help"[^>]*>[\s\S]*?<\/section>/g;
   if((html.match(brief)||[]).length!==1)throw Error('Expected one partial Spanish help section');
   html=html.replace(brief,'<span id="es-help" hidden></span>');
  }
  write(route,html);
 }
}

livePaths=fileHashes(out).filter(x=>x.path.endsWith('.html')).map(x=>x.path);
projectReviewedFallbacks({routes:livePaths,read,write});
const searchVisiblePaths=livePaths.filter(p=>(p.startsWith('v2/')&&p!=='v2/index.html')||p==='index.html');
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+searchVisiblePaths.map(p=>'<url><loc>https://qpueblo.pages.dev/'+(p==='index.html'?'':p)+'</loc></url>').join('')+'</urlset>\n');
const releaseId='QP-V2-CLEAN-'+sha.slice(0,10);
write('deployment-revision.json',JSON.stringify({
 commit:sha,releaseId,target:'qpueblo',mode:candidate?'REVIEW_CANDIDATE_NOT_APPROVED':approval?.schema==='qp.owner-directed-release.v1'?'OWNER_DIRECTED_RELEASE':approval?.schema==='qp.owner-provisional-publication.v1'?'OWNER_AUTHORIZED_PROVISIONAL':'HUMAN_APPROVAL_RECORDED'
},null,2)+'\n');
const available=new Set(fileHashes(out).map(x=>'/'+x.path));
const issues=[];
// Audit the actual generated anchors and same-origin absolute/canonical links;
// a deployed file alone does not establish that an internal research jump works.
const anchorSets=new Map(livePaths.map(file=>{
 const html=read(file).replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,'');
 return [file,new Set([...html.matchAll(/<[a-z][^>]*\b(?:id|name)=["']([^"']+)["']/gi)].map(m=>m[1]))];
}));
const resolvePublicPath=p=>{
 const q=p.replace(/^\//,'');
 return (q?[q,q.endsWith('/')?q+'index.html':q+'.html',q+'/index.html']:['index.html']).find(k=>available.has('/'+k));
};
for(const file of livePaths){
 const html=read(file).replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,'');
 for(const m of html.matchAll(/<(?:a|link)\b[^>]*\bhref=["']([^"'<>]+)["']/gi)){
  const href=m[1].replace(/&(?:amp|quot|apos|#39|#34|#38|#x27|#x22|#x26);/gi,v=>({'&amp;':'&','&quot;':'"','&apos;':"'",'&#39;':"'",'&#34;':'"','&#38;':'&','&#x27;':"'",'&#x22;':'"','&#x26;':'&'}[v.toLowerCase()]));let u;
  try{u=new URL(href,'https://qpueblo.pages.dev/'+file);}catch{continue;}
  if(u.origin!=='https://qpueblo.pages.dev')continue;
  const target=resolvePublicPath(decodeURIComponent(u.pathname));
  if(!target){issues.push({page:file,href,problem:'MISSING_SAME_ORIGIN_TARGET'});continue;}
  if(u.hash&&anchorSets.has(target)&&!u.hash.startsWith('#:~:text=')&&!anchorSets.get(target).has(decodeURIComponent(u.hash.slice(1))))issues.push({page:file,href,problem:'MISSING_INTERNAL_ANCHOR'});
 }
}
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
write('release-manifest.json',JSON.stringify({
 schema:'qp.clean-v2.static-release.v1',releaseId,commit:sha,approvalRecorded:!candidate,
 publicationTarget:'existing qpueblo Cloudflare Pages',homepageTiles:26,subjectTiles:25,subjectSubcategories:176,featuredIssues:10,
 secondaryIssues:0,standaloneIssueReports:0,oldFrontendIncluded:false,archivalTextOnlyPages:historical.length,migrationStatus:status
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
