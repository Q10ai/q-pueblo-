// Local append-only intake for source-linked changes. No network, no publish, no AI.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
export function validate(r){
 const required=['id','kind','receivedAt','title','summary','target','sources','verification'];
 if(!r||required.some(k=>!Object.hasOwn(r,k)))throw Error('Required intake fields missing');
 if(!/^QP-[A-Z0-9-]{6,100}$/.test(r.id))throw Error('Invalid stable ID');
 if(!['addition','correction','update','research-lead','new-processing'].includes(r.kind))throw Error('Invalid change kind');
 if(typeof r.receivedAt!=='string'||!/^\d{4}-\d{2}-\d{2}T/.test(r.receivedAt)||!Number.isFinite(Date.parse(r.receivedAt)))throw Error('Date/time required');
 for(const k of ['title','summary'])if(typeof r[k]!=='string'||!r[k].trim()||r[k].length>20000)throw Error('Invalid '+k);
 if(typeof r.target!=='string'||!/^\/(?!\/)[a-zA-Z0-9/_#.-]+$/.test(r.target)||r.target.includes('..'))throw Error('Invalid target route');
 if(!Array.isArray(r.sources)||r.sources.length>100||r.sources.some(s=>!s||typeof s.url!=='string'||!/^https?:\/\//.test(s.url)||typeof s.title!=='string'||!s.title.trim()))throw Error('Invalid source descriptors');
 if(!['unverified','source-linked','review-required'].includes(r.verification))throw Error('Invalid verification state');
 if(r.verification==='source-linked'&&!r.sources.length)throw Error('Source-linked requires source');
 if(r.kind==='correction'&&(typeof r.supersedes!=='string'||!r.supersedes.trim()))throw Error('Correction must identify prior edition or claim');
 return {...Object.fromEntries(required.map(k=>[k,r[k]])),...(r.supersedes?{supersedes:r.supersedes}:{}),state:'RECEIVED_NOT_PUBLISHED'};
}
export function record(r,dir){
 const v=validate(r);
 const payload=JSON.stringify(v,null,2)+'\n';
 const hash=crypto.createHash('sha256').update(payload).digest('hex');
 fs.mkdirSync(dir,{recursive:true});
 const dest=path.join(dir,v.id+'.json');
 const receipt=JSON.stringify({...v,receiptSHA256:hash},null,2)+'\n';
 if(fs.existsSync(dest)){
  if(fs.readFileSync(dest,'utf8')!==receipt)throw Error('ID already exists with different content; use new revision ID');
  return {id:v.id,hash,state:'ALREADY_RECEIVED'};
 }
 fs.writeFileSync(dest,receipt,{flag:'wx'});
 return {id:v.id,hash,state:v.state};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(process.argv.length!==3)throw Error('Usage: node scripts/qp-intake.mjs <request.json>');
 const input=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
 console.log(JSON.stringify(record(input,path.resolve('research/intake-queue'))));
}
