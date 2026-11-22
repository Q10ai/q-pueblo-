// Exact file readback, independent of an HTTP-200 fallback or workflow label.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const arg=n=>{const i=process.argv.indexOf(n);return i>=0?process.argv[i+1]:null;};
const base=arg('--base'),dir=arg('--root'),sha=arg('--sha');
if(!base||!dir||!/^[a-f0-9]{40}$/.test(sha||''))throw Error('Use --base URL --root staged-directory --sha exact-commit');
const url=new URL(base);if(url.protocol!=='https:'&&!(url.protocol==='http:'&&url.hostname==='127.0.0.1'))throw Error('HTTPS is required outside local testing');
const manifest=JSON.parse(fs.readFileSync(path.join(dir,'publication-package.json'),'utf8'));
if(manifest.commit!==sha||manifest.target!=='qpueblo')throw Error('Package revision mismatch');
const rows=[],hash=b=>crypto.createHash('sha256').update(b).digest('hex');
async function request(target){
 let current=target;
 for(let i=0;i<4;i++){
  const r=await fetch(current,{signal:AbortSignal.timeout(20000),redirect:'manual',headers:{'Cache-Control':'no-cache'}});
  if(![301,302,303,307,308].includes(r.status))return r;
  const next=new URL(r.headers.get('location'),current);
  const originalPath=target.pathname;
  const allowed=new Set([originalPath,originalPath.replace(/\.html$/,''),originalPath.replace(/index\.html$/,'')]);
  if(next.origin!==target.origin||!allowed.has(next.pathname))throw Error('Unexpected route redirect');
  await r.body?.cancel();current=next;
 }
 throw Error('Redirect limit');
}
let cursor=0;
async function worker(){while(cursor<manifest.files.length){
 const file=manifest.files[cursor++];
 if(file.path.includes('..')||file.path.startsWith('/'))throw Error('Unsafe manifest path');
 if(hash(fs.readFileSync(path.join(dir,file.path)))!==file.sha256)throw Error('Local package modified: '+file.path);
 if(['_headers','_redirects','_routes.json'].includes(file.path)){rows.push({path:file.path,exact:true,check:'PLATFORM_CONFIG_LOCAL_HASH_ONLY'});continue;}
 const target=new URL(file.path,url.href.replace(/\/?$/,'/'));target.searchParams.set('release',sha);
 try{const r=await request(target);
  const bytes=Buffer.from(await r.arrayBuffer());rows.push({path:file.path,status:r.status,finalURL:r.url,exact:(r.ok||file.path==='404.html'&&r.status===404)&&hash(bytes)===file.sha256});
 }catch(e){rows.push({path:file.path,exact:false,error:e.name});}
}}
await Promise.all(Array.from({length:5},worker));
// The package manifest lists other files and cannot hash itself. Verify its
// exact deployed bytes separately so the public provenance receipt is covered.
const provenanceURL=new URL('publication-package.json',url.href.replace(/\/?$/,'/'));
provenanceURL.searchParams.set('release',sha);
try{
 const r=await request(provenanceURL);
 const bytes=Buffer.from(await r.arrayBuffer());
 rows.push({path:'publication-package.json',status:r.status,finalURL:r.url,
  exact:r.ok&&hash(bytes)===hash(fs.readFileSync(path.join(dir,'publication-package.json')))});
}catch(e){rows.push({path:'publication-package.json',exact:false,error:e.name});}
const failed=rows.filter(r=>!r.exact),report={schema:'qp.exact-production-readback.v1',checkedAt:new Date().toISOString(),commit:sha,base:url.href,files:rows.length,failures:failed.length,results:rows};
if(url.protocol==='https:'){
 const r=await request(new URL('./',url.href.replace(/\/?$/,'/')));
 const required=['content-security-policy','x-frame-options','referrer-policy','strict-transport-security','x-content-type-options'];
 report.securityHeaders=Object.fromEntries(required.map(h=>[h,r.headers.get(h)]));
 if(required.some(h=>!report.securityHeaders[h])){report.failures++;console.error('Required live security headers missing');}
 await r.body?.cancel();
}
fs.mkdirSync('release-audit',{recursive:true});fs.writeFileSync('release-audit/publication-readback.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({files:rows.length,failures:report.failures,commit:sha}));
for(const row of failed.slice(0,12))console.error(JSON.stringify(row));
if(report.failures)process.exitCode=1;
