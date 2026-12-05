// Resolve the one public, durable approval for an already deployed source SHA.
// Read-only. Neither validates underlying facts nor authorizes a publication.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const isSha=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s);
export function resolveLiveApproval(rows,sha){
 assert(isSha(sha),'Expected exact source SHA');
 const matches=[];
 for(const {file,approval:a} of rows){
  if(!a||typeof a!=='object'||Array.isArray(a))continue;
  if(a.sourceCommit===sha&&a.schema==='qp.owner-ui-maintenance-approval.v1'&&a.decision==='PUBLISH_WEBSITE_CORRECTIONS'&&a.target==='qpueblo'&&a.oneTime===true){
   matches.push({mode:'owner-ui',file});continue;
  }
  if(a.commit===sha&&a.schema==='qp.owner-directed-release.v1'&&a.decision==='PUBLISH'&&a.target==='qpueblo'){
   matches.push({mode:'full-review',file});continue;
  }
  // Both record types use the exact approved packager, not UI-only authorization.
  if(a.commit===sha&&a.schema==='qp.owner-provisional-publication.v1'&&a.decision==='OWNER_AUTHORIZED_PROVISIONAL'){
   matches.push({mode:'full-review',file});continue;
  }
  if(a.commit===sha&&a.schema==='qp.human-publication-approval.v1'&&a.decision==='APPROVED'){
   matches.push({mode:'full-review',file});
  }
 }
 assert.equal(matches.length,1,'Exactly one matching genuine approval must accompany the live source revision');
 return matches[0];
}
export function readApprovals(dir){
 const files=fs.readdirSync(dir,{withFileTypes:true}).filter(e=>e.isFile()&&e.name.endsWith('.json')).map(e=>path.resolve(dir,e.name));
 const nested=path.resolve(dir,'releases');
 if(fs.existsSync(nested)){
  assert(fs.lstatSync(nested).isDirectory()&&!fs.lstatSync(nested).isSymbolicLink(),'Invalid releases directory');
  files.push(...fs.readdirSync(nested,{withFileTypes:true}).filter(e=>e.isFile()&&e.name.endsWith('.json')).map(e=>path.resolve(nested,e.name)));
 }
 return files.sort().map(file=>{
  try{return {file,approval:JSON.parse(fs.readFileSync(file,'utf8'))};}
  catch{return {file,approval:null};}
 });
}
if(process.argv[1]&&path.resolve(process.argv[1])===path.resolve(new URL(import.meta.url).pathname)){
 const sha=process.env.QP_LIVE_SHA;
 const dir=process.argv[2]||'rebuild/approvals';
 const result=resolveLiveApproval(readApprovals(dir),sha);
 // Tab-separated, path-safe fields for the CI shell. No secrets or approval JSON logged.
 process.stdout.write(result.mode+'\t'+result.file+'\n');
}
