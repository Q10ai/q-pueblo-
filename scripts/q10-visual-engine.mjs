#!/usr/bin/env node
// Q10 Visual Production Engine v0.1. Candidate-only; no auto-publish.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
export const VERSION='0.1.0';
const idPattern=/^[a-z0-9][a-z0-9-]*$/;
const normalize=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
function write(p,v){fs.mkdirSync(path.dirname(p),{recursive:true});const t=p+'.tmp';fs.writeFileSync(t,JSON.stringify(v,null,2)+'\n',{mode:0o600});fs.renameSync(t,p);}
function requireThat(x,m){if(!x)throw Error(m);}
export function validateProject(p){
 requireThat(idPattern.test(p.id),'Invalid project id');requireThat(typeof p.theme==='string'&&p.theme.trim(),'Missing project theme');
 requireThat(Array.isArray(p.slots)&&p.slots.length,'No slots');
 const ids=new Set(),motifs=new Set(),assets=new Set();
 for(const s of p.slots){requireThat(idPattern.test(s.id)&&!ids.has(s.id),'Duplicate/invalid slot: '+s.id);ids.add(s.id);
 requireThat(idPattern.test(s.motif)&&!motifs.has(s.motif),'Duplicate/invalid motif: '+s.motif);motifs.add(s.motif);
 requireThat(typeof s.composition==='string'&&s.composition.trim(),'Missing scene: '+s.id);
 requireThat(typeof s.asset==='string'&&/^public\/assets\/[a-z0-9/_.-]+\.webp$/.test(s.asset)&&!s.asset.includes('..')&&!assets.has(s.asset),'Invalid or reused asset: '+s.id);assets.add(s.asset);
 }
 return p;
}
export function resolveSlot(p,request){
 const q=normalize(request).replace(/^(please )?(replace|change|regenerate|redo|fix)\s+/,'').replace(/^(the|this)\s+/,'').replace(/\s+(image|artwork|tile|illustration)$/,'').trim();
 const terms=s=>[s.id,s.label,...(s.aliases||[])].filter(Boolean).map(normalize);
 let found=p.slots.filter(s=>terms(s).includes(q));
 if(!found.length)found=p.slots.filter(s=>terms(s).some(t=>t.includes(q)&&q.length>=4));
 requireThat(found.length===1,'Select one stable slot; '+(found.length?found.map(s=>s.id).join(', '):'no match: '+request));
 return found[0];
}
export function plan(p,{replace=null,batch=null,change='',accepted={},limit=1000,force=false}={}){
 validateProject(p);
 if(replace&&!change){const m=replace.match(/^(.+?)\s+with\s+(.+)$/i);if(m){replace=m[1];change=m[2];}}
 requireThat(!(batch&&replace),'Use either a repair batch or a single replacement');
 const batchIds=batch?p.repairBatches?.[batch]:null;
 if(batch)requireThat(Array.isArray(batchIds)&&batchIds.length>0&&new Set(batchIds).size===batchIds.length,'Unknown or invalid repair batch: '+batch);
 // Installed records are authoritative even when older imports lack design hashes.
 // A deliberate replacement or forced batch is the only reason to requeue them.
 const retained=s=>{const r=accepted[s.id];return r&&r.asset===s.asset&&(/^[a-f0-9]{64}$/.test(r.sha256||'')||(r.themeHash===hash(p.theme)&&r.sceneHash===hash(s.composition)));};
 const selected=batch?batchIds.map(id=>{const slot=p.slots.find(s=>s.id===id);requireThat(slot,'Unknown batch slot: '+id);return slot;}).filter(s=>force||!retained(s)):replace?[resolveSlot(p,replace)]:p.slots.filter(s=>force||!retained(s));
 return selected.slice(0,limit).map(s=>{
 const prompt=[p.theme,'Single original square editorial illustration. Focal subject: '+s.composition,
 'Keep the focal object and framing distinct from every other scene. No text, logos, borders, collage or reused composition. Leave lower edge available for accessible HTML caption.',
 ...(p.id==='qpueblo'?['Subject must be recognizable at tile size. Use Pueblo city or county references only for local scenes; no substitute county landmarks.']:[]),
 s.referenceVerified?'Use verified reference for named place.':'Concept illustration only, do not claim documentary accuracy.',replace&&change?'Requested change: '+change:''].filter(Boolean).join('\n');
 requireThat(prompt.length<=1000,'Prompt exceeds adapter limit: '+s.id);
 return {id:s.id,motif:s.motif,asset:s.asset,prompt,themeHash:hash(p.theme),sceneHash:hash(s.composition),jobHash:hash(JSON.stringify([p.id,s.id,prompt])),status:'planned'};
 });
}
function api(key,method,url,body){return fetch('https://api.dev.runwayml.com/v1/'+url,{method,headers:{Authorization:'Bearer '+key,'X-Runway-Version':'2024-11-06','Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(45000)}).then(async r=>{if(!r.ok)throw Error('Provider HTTP '+r.status);return r.json()});}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function generate(j,dir,key,model){
 const ledger=path.join(dir,j.id+'.json'),master=path.join(dir,j.id+'.master');
 let state=fs.existsSync(ledger)?read(ledger):null;
 requireThat(!state||state.jobHash===j.jobHash,'Different request already in this run directory');
 if(!state){write(ledger,{...j,status:'submitting'});let t=await api(key,'POST','text_to_image',{model,ratio:'1024:1024',promptText:j.prompt});requireThat(t.id,'No provider task id');state={...j,status:'submitted',taskId:t.id,model};write(ledger,state);}
 if(state.status==='downloaded'&&fs.existsSync(master)&&hash(fs.readFileSync(master))===state.masterSha256)return;
 requireThat(state.taskId,'Ambiguous previous submission; reconcile provider task manually, do not automatically resubmit.');
 for(let i=0;i<80;i++){if(fs.existsSync(path.join(dir,'STOP')))throw Error('Stopped; submitted provider task may still run');
 const t=await api(key,'GET','tasks/'+encodeURIComponent(state.taskId));
 if(t.status==='SUCCEEDED'){requireThat(Array.isArray(t.output)&&t.output.length===1,'Expected one independent image');const u=new URL(t.output[0]);requireThat(u.protocol==='https:','Invalid output URL');const r=await fetch(u,{signal:AbortSignal.timeout(45000)});requireThat(r.ok,'Image download failed');const bytes=Buffer.from(await r.arrayBuffer());requireThat(bytes.length>1024&&bytes.length<30_000_000,'Invalid output size');fs.writeFileSync(master,bytes);state={...state,status:'downloaded',masterSha256:hash(bytes)};write(ledger,state);return;}
 if(['FAILED','CANCELED','CANCELLED'].includes(t.status)){write(ledger,{...state,status:t.status});throw Error('Provider '+t.status);}
 await sleep(5000);
 }throw Error('Polling limit reached; resume same task without resubmitting');
}
// Pillow analyzes decoded pixels, not merely file extensions. It creates a lossless master copy externally;
// delivery is native 768px WebP, never upscale. Heuristics flag review candidates, not artistic proof.
const pixelAudit=String.raw`
from PIL import Image,ImageOps,ImageFilter,ImageStat
import sys,json
im=ImageOps.exif_transpose(Image.open(sys.argv[1])).convert('RGB')
w,h=im.size
if min(w,h)<1024 or abs(w/h-1)>.03: raise ValueError('Native square master required')
im=im.resize((768,768),Image.Resampling.LANCZOS)
g=im.convert('L').resize((9,8))
p=list(g.getdata()); bits=''.join('1' if p[y*9+x]>p[y*9+x+1] else '0' for y in range(8) for x in range(8))
edge=ImageStat.Stat(im.convert('L').filter(ImageFilter.FIND_EDGES).crop((2,2,766,766))).var[0]
im.save(sys.argv[2],'WEBP',quality=90,method=6)
print(json.dumps({'width':w,'height':h,'deliveryWidth':768,'deliveryHeight':768,'dhash':bits,'edgeVariance':edge}))
`;
export function auditCandidate(master,out){
 const result=JSON.parse(execFileSync('python3',['-c',pixelAudit,master,out],{encoding:'utf8'}));
 return {...result,sha256:hash(fs.readFileSync(out)),masterSha256:hash(fs.readFileSync(master)),bytes:fs.statSync(out).size};
}
const distance=(a,b)=>[...a].filter((x,i)=>x!==b[i]).length;
export function duplicateFlags(candidate,others){return others.filter(o=>o.id!==candidate.id&&(o.sha256===candidate.sha256||(o.dhash&&candidate.dhash&&distance(o.dhash,candidate.dhash)<=6))).map(o=>o.id);}
export async function cli(args=process.argv.slice(2)){
 const [command,projectFile,...flags]=args;requireThat(projectFile,'Usage: visual-engine.mjs plan|generate|audit|install PROJECT.json [options]');
 const opt=k=>{const i=flags.indexOf(k);return i<0?null:flags[i+1]};const p=validateProject(read(projectFile));
 const dir=path.resolve(opt('--run')||'visual-candidate');const sibling=projectFile.endsWith('-project.json')?projectFile.replace(/-project\.json$/,'-active.json'):null;const registry=opt('--accepted')||opt('--active')||(sibling&&fs.existsSync(sibling)?sibling:null);const accepted=registry&&fs.existsSync(registry)?read(registry):{};if(opt('--accepted')&&!fs.existsSync(opt('--accepted')))throw Error('Accepted registry missing');
 if(command==='plan'){const limit=Number(opt('--limit')||p.slots.length);requireThat(Number.isInteger(limit)&&limit>0,'Invalid limit');let jobs=plan(p,{replace:opt('--replace'),batch:opt('--batch'),change:opt('--change')||'',accepted,limit,force:flags.includes('--force')});write(path.join(dir,'queue.json'),jobs);console.log(JSON.stringify({jobs:jobs.length,run:dir}));return;}
 const jobs=read(path.join(dir,'queue.json'));
 if(command==='generate'){requireThat(flags.includes('--authorize-spend'),'Paid generation must be explicitly authorized');const max=Number(opt('--max-jobs'));requireThat(Number.isInteger(max)&&max>0&&jobs.length<=max,'Explicit job cap must cover queue');const key=process.env.RUNWAYML_API_SECRET;requireThat(key,'RUNWAYML_API_SECRET not configured; connected chat account is not an API key');const model=opt('--model')||'gen4_image';requireThat(model==='gen4_image','Only verified default adapter model enabled');
 const parallel=Math.min(4,Math.max(1,Number(opt('--parallel')||2)));requireThat(Number.isInteger(parallel),'Invalid concurrency');let next=0;const errors=[];
 await Promise.all(Array.from({length:parallel},async()=>{while(next<jobs.length&&!errors.length&&!fs.existsSync(path.join(dir,'STOP'))){const j=jobs[next++];try{await generate(j,dir,key,model);}catch(e){errors.push({id:j.id,error:e.message});}}}));write(path.join(dir,'generation-errors.json'),errors);requireThat(!errors.length&&!fs.existsSync(path.join(dir,'STOP')),'Generation incomplete; see local journal');return;}
 if(command==='audit'){let results=[];for(const j of jobs){const master=path.join(dir,j.id+'.master'),out=path.join(dir,j.id+'.webp');try{const a=auditCandidate(master,out);const others=[...Object.entries(accepted).map(([id,v])=>({id,...v})),...results.filter(x=>x.sha256)];const duplicates=duplicateFlags({...j,...a},others);results.push({...j,...a,duplicates,status:duplicates.length||a.edgeVariance<12?'flagged':'awaiting-visual-review'});}catch(e){results.push({...j,status:'failed',error:e.message});}}write(path.join(dir,'audit.json'),results);console.log(JSON.stringify({total:results.length,awaiting:results.filter(x=>x.status==='awaiting-visual-review').length}));return;}
 if(command==='install'){const root=path.resolve(opt('--root')||'.'),review=read(opt('--review')||path.join(dir,'review.json')),report=read(path.join(dir,'audit.json'));const seen=new Set();const selected=report.filter(r=>review.approved?.[r.id]===r.sha256);
 requireThat(selected.length>0,'No hash-specific approvals');for(const r of selected){const s=p.slots.find(x=>x.id===r.id);requireThat(s&&s.asset===r.asset&&r.status==='awaiting-visual-review'&&!seen.has(r.asset),'Unapproved or invalid candidate');seen.add(r.asset);requireThat(hash(fs.readFileSync(path.join(dir,r.id+'.webp')))===r.sha256,'Candidate changed');}
 const combined={...accepted};for(const r of selected)combined[r.id]=r;if(opt('--active')&&fs.existsSync(opt('--active')))write(path.join(dir,'rollback','previous-active.json'),read(opt('--active')));
 for(const r of selected)requireThat(!duplicateFlags(r,Object.entries(combined).map(([id,v])=>({id,...v}))).length,'Duplicate approved asset: '+r.id);
 for(const r of selected){const dest=path.join(root,r.asset);fs.mkdirSync(path.dirname(dest),{recursive:true});const old=fs.existsSync(dest)?fs.readFileSync(dest):null;if(old){const rollback=path.join(dir,'rollback',r.id+'-'+hash(old)+'.webp');fs.mkdirSync(path.dirname(rollback),{recursive:true});fs.writeFileSync(rollback,old);}const temp=dest+'.q10tmp';fs.copyFileSync(path.join(dir,r.id+'.webp'),temp);fs.renameSync(temp,dest);}
 write(path.join(dir,'installed.json'),combined);if(opt('--active'))write(path.resolve(opt('--active')),Object.fromEntries(Object.entries(combined).map(([id,v])=>[id,{sha256:v.sha256,masterSha256:v.masterSha256,dhash:v.dhash,themeHash:v.themeHash,sceneHash:v.sceneHash,jobHash:v.jobHash,asset:v.asset}])));console.log(JSON.stringify({installed:selected.length,publish:false}));return;}
 throw Error('Unknown command: '+command);
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))cli().catch(e=>{console.error(e.message);process.exitCode=1;});
