// Owner-authorized UI maintenance release: validates a pinned source edition.
// This does not invent human editorial, fact-checking, or privacy certifications.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';

const approvedRollbackByPR=Object.freeze({124:'1cfb0f744eeb2ff57afaf599cdceeca46610b49d',125:'d51da73328a417c190cf3060ca3e1f0821554e9c',126:'9262b6613103b612ef3e7effbd261adc1fc8fc07',127:'d64ae01426db9078ef6608f9f5218413f26dc7e2',128:'2662544fa9ba5dd128f929e6aca7cc777b35d44e',129:'88dab8a9c32b01205f992d60fdca5119e8d4dcd7',130:'4e490d4ae454f6bd1a83c9992aa468a8afe6db60',131:'4e490d4ae454f6bd1a83c9992aa468a8afe6db60',132:'dd51271b43f022156f1a5f7a3cf3d379f9745159',136:'c030b374a94f12cad18f0fb0dcae15e13ae8d8be'});
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const isSha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
export function validateOwnerUIIntent(a){
 assert(a&&typeof a==='object'&&!Array.isArray(a),'Owner approval record required');
 const expected=['schema','sourceCommit','rollbackCommit','target','scope','decision','referencePR','approvedBy','approvedAt','oneTime','humanFactCheckCertification','privacyCertification'];
 assert.deepEqual(Object.keys(a).sort(),expected.sort(),'Unexpected owner approval fields');
 assert.equal(a.schema,'qp.owner-ui-maintenance-approval.v1');
 assert(isSha(a.sourceCommit),'Pinned source commit required');
 assert.equal(a.rollbackCommit,approvedRollbackByPR[a.referencePR],'Rollback must match the explicit last verified production edition for this review');
 assert.notEqual(a.sourceCommit,a.rollbackCommit);
 assert.equal(a.target,'qpueblo');
 assert.equal(a.scope,'PUBLIC_WEBSITE_PRESENTATION_AND_EXISTING_PUBLIC_RECORD_NAVIGATION');
 assert.equal(a.decision,'PUBLISH_WEBSITE_CORRECTIONS');
 assert([124,125,126,127,128,129,130,131,132,136].includes(a.referencePR),'Only explicitly approved owner UI corrections can use this handler');
 assert.equal(a.approvedBy,'Q10ai');
 assert.equal(a.oneTime,true);
 assert.equal(a.humanFactCheckCertification,false);
 assert.equal(a.privacyCertification,false);
 assert(([132,136].includes(a.referencePR)?/^2026-11-24T[0-9]{2}:[0-9]{2}:[0-9]{2}Z$/:/^2026-11-23T[0-9]{2}:[0-9]{2}:[0-9]{2}Z$/).test(a.approvedAt),'Approved date must be a UTC timestamp for this release');
 assert(Date.parse(a.approvedAt)<=Date.now()+300000,'Future-dated approval');
 return a;
}
export function finalizeOwnerUIRelease({intentPath,out}){
 const a=validateOwnerUIIntent(JSON.parse(fs.readFileSync(intentPath,'utf8')));
 const dir=path.resolve(out),read=p=>JSON.parse(fs.readFileSync(path.join(dir,p),'utf8'));
 const write=(p,obj)=>fs.writeFileSync(path.join(dir,p),JSON.stringify(obj,null,2)+'\n');
 const revision=read('deployment-revision.json'),release=read('release-manifest.json'),pkg=read('publication-package.json');
 const migration=read('clean-migration-readiness.json'),watch=read('v2/now-2027.json');
 assert.equal(revision.commit,a.sourceCommit);assert.equal(revision.target,'qpueblo');
 assert.equal(revision.mode,'REVIEW_CANDIDATE_NOT_APPROVED');
 assert.equal(pkg.commit,a.sourceCommit);assert.equal(pkg.target,'qpueblo');assert.equal(pkg.publicationApproved,false);assert.equal(pkg.cleanRebuild,true);
 assert.equal(migration.count,0,'Unresolved local links block publication');
 assert.equal(migration.oldPublicTreeCopied,false);
 assert.equal(watch.publicationMode,'TEN_SUMMARY_STREAM');
 assert.equal(watch.items.length,10);assert.equal(watch.secondaryItems.length,0);
 assert.equal(release.featuredIssues,10);assert.equal(release.standaloneIssueReports,0);assert.equal(release.homepageTiles,26);
 assert(pkg.files.length>=250,'Unexpectedly small public release package');
 for(const f of pkg.files){
  assert(!f.path.startsWith('/')&&!f.path.includes('..'),'Unsafe package path');
  const file=path.join(dir,f.path),stat=fs.lstatSync(file);
  assert(stat.isFile()&&!stat.isSymbolicLink(),'Non-regular package file');
  assert.equal(sha(fs.readFileSync(file)),f.sha256,'Package bytes changed before authorization: '+f.path);
 }
 for(const p of ['v2/record.html','v2/record.js','v2/rumor-mill.html','v2/reconciliation.html','v2/index.html',...(a.referencePR>=125?['v2/visuals.html','v2/visuals.js','v2/visuals.css']:[])]){
  assert(fs.existsSync(path.join(dir,p)),'Requested visitor correction absent: '+p);
 }
 if(a.referencePR>=126){
  const homepage=fs.readFileSync(path.join(dir,'v2/index.html'),'utf8');
  for(const marker of ['qp-top-masthead','qp-q10-service-card','id="q10-prompt-builder"','mailto:cindylearussell@gmail.com?subject=Q10ASI%20Tools']){
   assert(homepage.includes(marker),'User-requested Q Pueblo mobile and Q10 contact correction absent: '+marker);
  }
  assert(!homepage.includes('href="https://q10asi.com/tools/prompt-builder/"'),'Unpublished Q10 tool may not be presented as live');
 }
 if(a.referencePR>=127){
  const homepage=fs.readFileSync(path.join(dir,'v2/index.html'),'utf8');
  for(const marker of ['id="q10-prompt-builder"','id="qp-prompt-form"','id="qp-prompt-output"','id="qp-prompt-copy"','id="qp-prompt-open-destination"','src="./prompt-builder.js"','application/ld+json']){
   assert(homepage.includes(marker),'Requested working Q10ASI Prompt Builder absent: '+marker);
  }
  assert(fs.existsSync(path.join(dir,'v2/prompt-builder.js')),'Portable builder code must be present in deploy artifact');
  assert(!homepage.includes('is being prepared for q10asi.com'),'Old unavailable preview must not be published');
 }
 if(a.referencePR===129){
  const home=fs.readFileSync(path.join(dir,'v2/index.html'),'utf8');
  const css=fs.readFileSync(path.join(dir,'v2/site.css'),'utf8');
  assert(home.includes('class="qp-q10-service-card"')&&home.includes('qp-q10-tile-art'),'Services must use full-bleed picture tile');
  assert(css.includes('/assets/subject-icons/research-tools.webp')&&css.includes('/assets/subject-icons/future.webp'),'Artwork must match established Q Pueblo illustration family');
  assert(!home.includes('q10asi-tools-illustration.svg')&&!css.includes('ai-pueblo-illustration.svg'),'Rejected graphics may not be shipped');
 }
 if(a.referencePR===130){
  const home=fs.readFileSync(path.join(dir,'v2/index.html'),'utf8');
  const css=fs.readFileSync(path.join(dir,'v2/site.css'),'utf8');
  assert(home.includes('media="(max-width: 760px)"')&&home.includes('srcset="/assets/q-pueblo-approved-logo.jpg"'),'Mobile must use approved Q Pueblo logo, not panorama');
  assert(home.includes('<img src="/assets/pueblo-riverwalk-hero.webp"'),'Desktop panorama must stay unchanged');
  assert(fs.existsSync(path.join(dir,'assets/q-pueblo-approved-logo.jpg')),'Approved logo file must be included in production');
  assert(css.includes('height:auto;min-height:0;max-height:none')&&css.includes('header.site a.brand{display:none}'),'Mobile logo must fit without fixed banner height or duplicate brand');
 }
 if(a.referencePR===131||a.referencePR===132||a.referencePR===136){
  const home=fs.readFileSync(path.join(dir,'v2/index.html'),'utf8');
  const css=fs.readFileSync(path.join(dir,'v2/site.css'),'utf8');
  assert(home.includes('media="(max-width: 760px)"')&&home.includes('srcset="/assets/q-pueblo-approved-logo.jpg"'),'Approved mobile logo must be selected at phone widths');
  assert(home.includes('<img src="/assets/pueblo-riverwalk-hero.webp"'),'Keep desktop panorama unchanged');
  const asset=path.join(dir,'assets/q-pueblo-approved-logo.jpg');
  assert(fs.existsSync(asset)&&fs.statSync(asset).size>20000,'Approved mobile logo image must be inside the staged deployment');
  assert(css.includes('height:auto;min-height:0;max-height:none')&&css.includes('header.site a.brand{display:none}'),'Mobile header must fit and remove duplicate branding');
 }
 if(a.referencePR===132||a.referencePR===136){
  assert.equal(a.sourceCommit,a.referencePR===136?'c76c8d142edb9ce3a4d9aec6907a36a4ed36cf8f':'c030b374a94f12cad18f0fb0dcae15e13ae8d8be','This one-time approval is pinned to the reviewed candidate');
  const home=fs.readFileSync(path.join(dir,'v2/index.html'),'utf8');
  const css=fs.readFileSync(path.join(dir,'v2/site.css'),'utf8');
  for(const marker of ['id="home"','class="qp-evidence-links"','class="qp-support-art"','id="q10-contact"','aria-label="Read the story:'])assert(home.includes(marker),'Requested correction missing: '+marker);
  assert(css.includes('grid-column:span 5;min-height:200px'));
  assert(fs.existsSync(path.join(dir,'v2/qified-product-core.js')));
  assert(fs.existsSync(path.join(dir,'v2/tile-keywords.v1.json')));
 }
 if(a.referencePR===136){
  const home=fs.readFileSync(path.join(dir,'v2/index.html'),'utf8');
  const core=fs.readFileSync(path.join(dir,'v2/qified-product-core.js'),'utf8');
  const ui=fs.readFileSync(path.join(dir,'v2/kos-search-ui.js'),'utf8');
  assert(home.includes('https://www.kimi.com/')&&home.includes('https://chat.deepseek.com/'));
  assert(core.includes('recordContext')&&ui.includes('exactRequested'));
  assert(fs.readFileSync(path.join(dir,'v2/record.js'),'utf8').includes('Make a Qified product from this record'));
 }
 revision.mode='OWNER_AUTHORIZED_WEBSITE_CORRECTIONS';
 release.approvalRecorded=true;release.approvalKind='OWNER_UI_MAINTENANCE_ONLY';
 write('deployment-revision.json',revision);write('release-manifest.json',release);
 pkg.publicationApproved=true;
 pkg.approvalKind='OWNER_WEBSITE_CORRECTIONS';
 pkg.approvalRecordSha256=sha(JSON.stringify(a));
 pkg.humanFactCheckCertified=false;pkg.independentPrivacyReviewCertified=false;
 pkg.rollbackCommit=a.rollbackCommit;
 pkg.files=pkg.files.map(f=>({...f,sha256:sha(fs.readFileSync(path.join(dir,f.path)))}));
 write('publication-package.json',pkg);
 return {sourceCommit:a.sourceCommit,files:pkg.files.length,rollback:a.rollbackCommit,issueReportsPublished:0,independentReviewCertified:false};
}
if(process.argv[1]&&path.resolve(process.argv[1])===path.resolve(new URL(import.meta.url).pathname)){
 const value=k=>{const i=process.argv.indexOf(k);return i===-1?null:process.argv[i+1];};
 const intentPath=value('--intent');
 assert(intentPath,'Use --intent path [--out directory]');
 if(process.argv.includes('--validate'))console.log(JSON.stringify(validateOwnerUIIntent(JSON.parse(fs.readFileSync(intentPath,'utf8')))));
 else{const out=value('--out');assert(out,'--out required');console.log(JSON.stringify(finalizeOwnerUIRelease({intentPath,out})));}
}
