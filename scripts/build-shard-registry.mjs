import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {buildRegistry,makeSorter} from './shard-registry.mjs';
import {maintainIndex,pack,unpack} from './maintain-shard-registry.mjs';
const out=process.argv[2],cache=process.argv[3];
function outsidePublic(p){
 if(!p||!path.isAbsolute(p))throw Error('Use an absolute output path outside public');
 const t=path.resolve(p),pub=path.resolve('public');
 if(t===pub||t.startsWith(pub+path.sep))throw Error('No public output');
 let ancestor=t;while(!fs.existsSync(ancestor)){const parent=path.dirname(ancestor);if(parent===ancestor)break;ancestor=parent;}
 const real=path.resolve(fs.realpathSync(ancestor),path.relative(ancestor,t));
 if(real===pub||real.startsWith(pub+path.sep))throw Error('No symlink into public');
 return t;
}
const target=outsidePublic(out),cacheDir=cache?outsidePublic(cache):null;
const queue=JSON.parse(fs.readFileSync('rebuild/research/2026-12-08-full-estate-completion-queue.json','utf8'));
const registry=buildRegistry(queue);
let previous=null,cacheState='NO_PREVIOUS_CACHE';
if(cacheDir){
 const f=path.join(cacheDir,'features.json.gz');
 try{if(fs.existsSync(f)){previous=unpack(fs.readFileSync(f));cacheState='CACHE_LOADED';}}catch{cacheState='CACHE_UNREADABLE_REBUILD';}
}
const m=maintainIndex(registry,previous),s=makeSorter(registry,m.featuresById);
const queries=(queue.intakeAmendments||[]).flatMap(a=>a.records).map(r=>({id:r.intakeId,...s.search({text:r.title,references:[...(r.candidateIssueIds||[]),...(r.relatedRouteCandidates||[]),...(r.homeRoutes||[]),...(queue.homeAssignments||[]).filter(x=>x.intakeId===r.intakeId).flatMap(x=>x.homeRoutes||[]),...(r.parentIntakeId?[r.parentIntakeId]:[])],excludeIds:['intake:'+r.intakeId],limit:15})}));
const artifact=pack(registry),index=pack(m.cache);
assert.deepEqual(unpack(artifact.compressed),registry);
assert.deepEqual(unpack(index.compressed),m.cache);
const receipt={schema:'qp.shard-maintenance-receipt.v0.1',inventory:s.inventory(),maintenance:{...m.metrics,cacheState},compression:{registry:artifact.metrics,index:index.metrics},queries,automaticPublication:false,measurementBoundary:'Byte counts and feature reuse are compute/storage proxies, not measured energy. Registry projection, fingerprint pass and postings reconstruction still occur.'};
function writeAtomic(file,data){
 if(fs.existsSync(file)&&fs.lstatSync(file).isSymbolicLink())throw Error('Symlink output prohibited');
 const temp=file+'.tmp';fs.writeFileSync(temp,data,{flag:'wx'});fs.renameSync(temp,file);
}
fs.mkdirSync(target,{recursive:true});
writeAtomic(path.join(target,'registry.json.gz'),artifact.compressed);
writeAtomic(path.join(target,'index-features.json.gz'),index.compressed);
writeAtomic(path.join(target,'receipt.json'),JSON.stringify(receipt,null,2)+'\n');
if(cacheDir){fs.mkdirSync(cacheDir,{recursive:true});writeAtomic(path.join(cacheDir,'features.json.gz'),index.compressed);}
console.log(JSON.stringify({inventory:receipt.inventory,maintenance:receipt.maintenance,compression:receipt.compression,queries:queries.map(x=>({id:x.id,candidates:x.candidateCount,omitted:x.omittedCount})),automaticPublication:false}));
