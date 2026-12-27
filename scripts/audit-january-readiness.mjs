// Read-only triage of the actual static publication candidate. No network, no AI, no deployment.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
const root=path.resolve(process.argv[2]||'');
assert(process.argv[2]&&fs.existsSync(path.join(root,'publication-package.json')),'Specify an exact staged publication package');
const output=path.resolve(process.argv[3]||'release-audit/january-readiness.json');
assert(!output.startsWith(root+path.sep)&&output!==root,'Keep audit records outside the public package');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'publication-package.json'),'utf8'));
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):e.isFile()?[path.join(d,e.name)]:[]);
const textExt=new Set(['.html','.htm','.js','.mjs','.cjs','.json','.jsonl','.csv','.tsv','.txt','.md','.css','.svg','.xml','.yaml','.yml','.map','.webmanifest']);
const plain=s=>s.replace(/<!--[\s\S]*?-->/g,' ').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]*>/g,' ').replace(/&(?:nbsp|amp|quot|#39);/g,' ').replace(/\s+/g,' ').trim();
const consumer=/\b[A-Z0-9._%+-]+@(?:gmail|googlemail|yahoo|outlook|hotmail|icloud|protonmail)\.(?:com|net)\b/gi;
const privateLocator=/(?:sandbox:\/mnt\/data\/|file:\/\/\/|\/home\/oai\/|\/workspace\/scratch\/|github\.com\/Q10ai\/|dash\.cloudflare\.com\/)/i;
const secrets=/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\bgh[pousr]_[A-Za-z0-9]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{35,}\b|\bsk-proj-[A-Za-z0-9_-]{40,}\b|\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/;
const internalLanguage=/\b(?:Qify|Qified|KOS|LEAP|LL records|source-bounded|handover|operator architecture|repository|staged artifact|release gate|deployment receipt|prompt pipeline|provenance ledger|candidate package)\b/gi;
const rows=[],findings=[],inventory=[],sourceReview=new Map();
function record(route,rule,priority,count=1){findings.push({route,rule,priority,count,status:'REVIEW_REQUIRED'});}
function textRules(route,raw,visible,kind){
 if(secrets.test(raw))record(route,'credential-signature','P0');
 if(privateLocator.test(raw))record(route,'private-or-administrative-locator','P0');
 const addresses=[...new Set((raw.match(consumer)||[]).map(x=>x.toLowerCase()))].filter(x=>x!=='q10pueblo@gmail.com');
 if(addresses.length)record(route,'consumer-email-needs-purpose-and-consent-review','P0',addresses.length);
 if(kind==='reading'){
  const jargon=(visible.match(internalLanguage)||[]).length;
  if(jargon)record(route,'internal-or-technical-wording-review','P1',jargon);
  const words=visible.match(/\b[\w’'-]+\b/g)||[];
  const sentences=visible.split(/[.!?]+/).filter(s=>s.trim().split(/\s+/).length>4);
  const long=sentences.filter(s=>s.trim().split(/\s+/).length>30).length;
  if(long)record(route,'long-sentence-review','P1',long);
  rows.push({route,words:words.length,longSentences:long,technicalTerms:jargon,substantiveVerification:'NOT_ESTABLISHED_BY_AUTOMATION'});
 }
}
for(const abs of walk(root)){
 const route=path.relative(root,abs).split(path.sep).join('/'),ext=path.extname(route).toLowerCase(),bytes=fs.readFileSync(abs);
 inventory.push({route,bytes:bytes.length,sha256:hash(bytes),binaryReview:!textExt.has(ext)&&!['_headers','robots.txt','_redirects'].includes(route)});
 if(!textExt.has(ext)&&!['_headers','robots.txt','_redirects'].includes(route))continue;
 const raw=bytes.toString('utf8'),html=ext==='.html'||ext==='.htm',reading=html||ext==='.md'||ext==='.txt';
 const content=html?(raw.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0]||raw):raw;
 textRules(route,raw,plain(content),reading?'reading':'data');
 if(!html)continue;
 const main=raw.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0];
 if(!main&&route!=='404.html')record(route,'missing-main-landmark','P1');
 if(main){
  const p=[...main.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m=>plain(m[1])).filter(x=>x.length>65);
  if(p.length&&/^(?:Explore|Read|Find|Check|Search|Choose|Compare|Obtain|Request)\b/i.test(p[0]))record(route,'lead-may-delegate-research-to-reader','P1');
 }
 for(const m of raw.matchAll(/<(?:a|area)\b[^>]*\bhref\s*=\s*["']([^"']+)["']/gi)){
  let u;try{u=new URL(m[1].replaceAll('&amp;','&'),'https://qpueblo.pages.dev/'+route);}catch{record(route,'invalid-destination','P0');continue}
  if(u.protocol!=='https:'||u.hostname==='qpueblo.pages.dev')continue;
  // Do not retain URL paths or query strings in reports; review the exact source in context.
  const host=u.hostname.toLowerCase();const key=route+'|'+host;sourceReview.set(key,{route,host,review:'DESTINATION_AND_CLAIM_REVIEW_REQUIRED'});
  if(/^(?:drive|docs)\.google\.com$|(?:^|\.)sharepoint\.com$|^(?:forms\.gle|bit\.ly|tinyurl\.com|t\.co)$/.test(host))record(route,'sharing-or-redirect-permission-review','P0');
 }
}
// The current public subject registry is authoritative; do not treat a retired
// community-stories route as the only coverage source. Check every registered guide.
const registry=path.join(root,'v2/subjects.v1.json'),coverage=[];
if(fs.existsSync(registry)){
 const subjects=JSON.parse(fs.readFileSync(registry,'utf8')).subjects;
 assert(Array.isArray(subjects)&&subjects.length,'Missing public subjects');
 const seen=new Set();
 for(const subject of subjects){
  const id=subject.slug;
  assert(typeof id==='string'&&/^[a-z0-9-]+$/.test(id)&&!seen.has(id),'Invalid or duplicate subject ID');seen.add(id);
  const route='v2/read/subject-'+id+'.html',target=path.join(root,route),present=fs.existsSync(target);
  const body=present?fs.readFileSync(target,'utf8'):'';
  const main=body.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0]||'';
  const hrefs=[...main.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
  coverage.push({subject:id,route,sectionPresent:!!main,linkCount:hrefs.length,meaningfulCoverage:'EDITOR_REVIEW_REQUIRED'});
  if(!present||!main)record(route,'missing-subject-reading-or-main','P1');
 }
}else record('v2/subjects.v1.json','missing-subject-registry','P1');
const report={schema:'qp.january-readiness-triage.v1',sourceRevision:manifest.commit,checkedAt:new Date().toISOString(),scope:'Exact staged files; report-only. Automated cues are not personal-data clearance, readability certification, independent factual review or security penetration testing.',counts:{files:inventory.length,binaryFiles:inventory.filter(x=>x.binaryReview).length,readingFiles:rows.length,findings:findings.length,priority0:findings.filter(x=>x.priority==='P0').length,priority1:findings.filter(x=>x.priority==='P1').length,externalHostPagePairs:sourceReview.size},findings,reading:rows,coverage,externalReview:[...sourceReview.values()],inventory};
fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
console.log('QP_JANUARY_READINESS '+JSON.stringify(report.counts));
