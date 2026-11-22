// Build a SAFE PUBLIC DEMONSTRATION from a ZERO-GAP clean publication candidate.
// This is not the production publisher and cannot create human approvals.
// Never copy Q10 private material, legacy application scripts, provider secrets
// or enabled paid API endpoints into a public preview.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const args=process.argv;
const stage=args[args.indexOf('--stage')+1];
const source=args[args.indexOf('--source-sha')+1];
if(!stage||!source||!/^[a-f0-9]{40}$/.test(source))throw Error('Explicit exact preview stage and source SHA required');
const root=path.resolve(stage);
const read=name=>JSON.parse(fs.readFileSync(path.join(root,name),'utf8'));
const pkg=read('publication-package.json'),migration=read('clean-migration-readiness.json');
if(pkg.commit!==source||pkg.publicationApproved!==false||pkg.cleanRebuild!==true||
 migration.sourceCommit!==source||migration.count!==0||
 migration.status!=='CLEAN_REFERENCE_CLOSURE'||migration.oldPublicTreeCopied!==false)
 throw Error('Preview package is not a zero-migration-gap, exact-source, nonpublication clean candidate');
const archive=read('historical-archive-receipt.json');
if(archive.legacyJSImported!==0||archive.legacyCSSImported!==0||archive.skipped.length)
 throw Error('Historical clean migration incomplete');
if(fs.existsSync(path.join(root,'functions'))||fs.existsSync(path.join(root,'_worker.js')))
 throw Error('No server Functions or Workers can ship in unreviewed public demo');
const files=[];
function visit(dir){
 for(const f of fs.readdirSync(dir,{withFileTypes:true})){
  if(f.isSymbolicLink())throw Error('Symlink not allowed');
  const full=path.join(dir,f.name);
  if(f.isDirectory())visit(full);else if(f.name.endsWith('.html'))files.push(full);
 }
}
visit(root);
const notice='<div role="note" aria-label="Q Pueblo public test build" style="background:#fff0bb;color:#1c1b22;padding:.55rem .8rem;font:600 14px/1.45 system-ui,sans-serif;text-align:center;border-bottom:2px solid #61468b;position:relative;z-index:2">Q PUEBLO PUBLIC TEST BUILD · For library technical review · Research is dated and may be unverified · Do not rely on this preview for decisions · <a style="color:#1b4678;text-decoration:underline" href="/v2/kos/sources.html">Source boundaries</a></div>';
for(const full of files){
 let html=fs.readFileSync(full,'utf8');
 if(!/<body\b/i.test(html)||!/<head\b/i.test(html))throw Error('HTML structural gate '+full);
 html=html.replace(/<head\b[^>]*>/i,m=>m+'<meta name="robots" content="noindex,nofollow,noarchive">');
 html=html.replace(/<body\b[^>]*>/i,m=>m+notice);
 fs.writeFileSync(full,html);
}
const headers=fs.readFileSync(path.join(root,'_headers'),'utf8');
fs.writeFileSync(path.join(root,'_headers'),headers+'\n/*\n  X-Robots-Tag: noindex, nofollow, noarchive\n');
fs.writeFileSync(path.join(root,'robots.txt'),'User-agent: *\nDisallow: /\n');
for(const name of ['publication-package.json','release-manifest.json']){
 fs.rmSync(path.join(root,name),{force:true});
}
const preview={
 schema:'qp.library-review.preview.v1',
 sourceCommit:source,
 deploymentMode:'BRANCH_PREVIEW_ONLY',
 environment:'CLOUDFLARE_PAGES_NON_PRODUCTION_BRANCH',
 publicationApproved:false,editableRecords:false,enabledModelAPIs:false,
 indexingAllowed:false,
 historicallyPublicArchivePages:archive.routes.length,
 migrationUnresolvedReferences:migration.count,
 legacyJavaScriptImported:archive.legacyJSImported,
 sourceRights:'RESEARCH_SOURCE_CANDIDATES_NOT_INDEPENDENTLY_REVERIFIED',
 htmlPagesMarked:files.length,
 generatedAt:new Date().toISOString()
};
fs.writeFileSync(path.join(root,'preview-info.json'),JSON.stringify(preview,null,2)+'\n');
const hash=crypto.createHash('sha256');
for(const file of files.sort())hash.update(path.relative(root,file)).update(fs.readFileSync(file));
console.log(JSON.stringify({...preview,htmlPagesDigest:hash.digest('hex')}));
