// Packages the exact committed public tree; never contacts Cloudflare or publishes.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {validateApproval} from './publication-approval.mjs';
const arg=name=>{const i=process.argv.indexOf(name);return i>=0?process.argv[i+1]:null;};
const candidate=process.argv.includes('--candidate');
const sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const out=path.resolve(arg('--out')||'publication-stage');
if(out===process.cwd()||path.relative(out,process.cwd()).startsWith('..')===false)throw Error('Output cannot contain the checkout');
if(fs.existsSync(out)&&fs.readdirSync(out).length)throw Error('Output must be an empty directory');
const dirty=execFileSync('git',['status','--porcelain','--untracked-files=all'],{encoding:'utf8'}).trim();
if(dirty)throw Error('Commit all release inputs before preparing the exact revision');
let approval=null;
if(!candidate){
 const file=arg('--approval');if(!file)throw Error('An exact-revision editorial approval record is required; --candidate creates a non-approved review bundle');
 approval=JSON.parse(fs.readFileSync(file,'utf8'));
 validateApproval(approval,sha,JSON.parse(fs.readFileSync('public/v2/now-2027.json','utf8')));
}
fs.mkdirSync(out,{recursive:true});
fs.cpSync('public',out,{recursive:true,dereference:false});
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{
 const p=path.join(dir,e.name);if(e.isSymbolicLink())throw Error('Symlink in public package');
 if(/^(?:\.env.*|\.dev.vars.*|\.git|functions|_worker\.js|wrangler\..*)$|\.(?:key|pem)$/.test(e.name))throw Error('Disallowed deploy item '+e.name);
 return e.isDirectory()?walk(p):[p];
});
walk(out);
// Preserve the former landing page and all legacy URLs. The promoted root uses
// absolute v2 asset/link paths; legacy child pages still resolve unchanged.
fs.copyFileSync(path.join(out,'index.html'),path.join(out,'legacy-home.html'));
let home=fs.readFileSync(path.join(out,'v2/index.html'),'utf8');
home=home.replace(/(href|src)="\.\/([^\"]*)"/g,'$1="/v2/$2"').replace(/(href|src)="\.\.\/([^\"]*)"/g,'$1="/$2"').replace('https://qpueblo.pages.dev/v2/','https://qpueblo.pages.dev/');
fs.writeFileSync(path.join(out,'index.html'),home);
// Root-relative script fetches are required when the homepage is at /.
const releaseId='QP-V2-'+sha.slice(0,12);
const oldManifest=JSON.parse(fs.readFileSync(path.join(out,'release-manifest.json'),'utf8'));
const legacyReleaseId=oldManifest.releaseId;
oldManifest.previousReleaseId=legacyReleaseId;oldManifest.releaseId=releaseId;
oldManifest.legacyPresentation=oldManifest.presentation;
oldManifest.presentation={edition:'story-first-v2',entryways:26,subjectGuides:25,subjectSubcategories:176,datedIssueStories:0,featuredDevelopments:10,archiveSearch:'full public reading text plus separate registry metadata',humanDecisionAuthority:true,reviewState:candidate?'REVIEW_CANDIDATE_NOT_APPROVED':approval?.schema==='qp.owner-provisional-publication.v1'?'OWNER_AUTHORIZED_PROVISIONAL':'HUMAN_APPROVAL_RECORDED'};
oldManifest.presentationUpdated=JSON.parse(fs.readFileSync(path.join(out,'v2/now-2027.json'),'utf8')).asOf;
fs.writeFileSync(path.join(out,'release-manifest.json'),JSON.stringify(oldManifest,null,2)+'\n');
const checker=path.join(out,'release-check.js');
fs.writeFileSync(checker,fs.readFileSync(checker,'utf8').replaceAll(legacyReleaseId,releaseId).replace("['index.html', 'Get to Know Pueblo', 'text']","['index.html', 'Know Pueblo. Help shape its future.', 'text']").replace('const assets = [',"const assets = [\n    ['v2/library.html', 'Search Pueblo research', 'text'],\n    ['v2/reconciliation.html', 'Research collections and open gaps', 'text'],\n    ['v2/read/issue-county-budget-2027.html', 'id=\"sources\"', 'text'],"));
const checkHTML=path.join(out,'release-check.html');
fs.writeFileSync(checkHTML,fs.readFileSync(checkHTML,'utf8').replaceAll(legacyReleaseId,releaseId));
fs.writeFileSync(path.join(out,'deployment-revision.json'),JSON.stringify({commit:sha,releaseId,target:'qpueblo',mode:candidate?'REVIEW_CANDIDATE_NOT_APPROVED':approval?.schema==='qp.owner-provisional-publication.v1'?'OWNER_AUTHORIZED_PROVISIONAL':'HUMAN_APPROVAL_RECORDED'},null,2)+'\n');
const files=walk(out).map(file=>({path:path.relative(out,file).split(path.sep).join('/'),sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')})).sort((a,b)=>a.path.localeCompare(b.path));
// The package itself is publicly readable. Keep full reviewer attestations
// in the durable GitHub control revision; publish only a non-reversible digest.
const approvalRecordSha256=approval?crypto.createHash('sha256').update(JSON.stringify(approval)).digest('hex'):null;
const manifest={schema:'qp.exact-static-package.v1',commit:sha,releaseId,target:'qpueblo',publicationApproved:!candidate,approvalRecordSha256,files};
fs.writeFileSync(path.join(out,'publication-package.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({commit:sha,files:files.length,out,publicationApproved:!candidate}));
