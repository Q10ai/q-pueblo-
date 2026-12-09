// Derived maintenance only. Canonical queue is never modified.
import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import {indexFeatures} from './shard-registry.mjs';
const schema='qp.shard-index-features.v0.1';
const digest=x=>createHash('sha256').update(x).digest('hex');
const serialized=x=>Buffer.from(JSON.stringify(x));
const boundedArray=a=>Array.isArray(a)&&a.length<=8192&&a.every(x=>typeof x==='string'&&x.length<=4096);
export function maintainIndex(registry,previous=null){
 const prior=new Map();
 if(previous?.schema===schema&&Array.isArray(previous.entries)){
  for(const e of previous.entries)if(typeof e?.id==='string'&&typeof e.fingerprint==='string'&&boundedArray(e.features?.terms)&&boundedArray(e.features?.refs)&&e.featureHash===digest(serialized(e.features)))prior.set(e.id,e);
 }
 const entries=[],featuresById=new Map();let reused=0,rebuilt=0,added=0,changed=0;
 for(const r of registry.records){
  const fingerprint=digest(serialized(r)),old=prior.get(r.id);
  let e;
  if(old?.fingerprint===fingerprint){e=old;reused++;}
  else{const features=indexFeatures(r);e={id:r.id,fingerprint,features,featureHash:digest(serialized(features))};rebuilt++;if(old)changed++;else added++;}
  entries.push(e);featuresById.set(r.id,e.features);prior.delete(r.id);
 }
 return {cache:{schema,entries},featuresById,metrics:{records:entries.length,reused,rebuilt,added,changed,removed:prior.size,publicationAuthorized:false}};
}
export function pack(value){
 const raw=serialized(value),compressed=gzipSync(raw,{level:6,mtime:0});
 return {compressed,metrics:{uncompressedBytes:raw.length,compressedBytes:compressed.length,sha256:digest(raw),compressedSha256:digest(compressed)}};
}
export function unpack(bytes){
 return JSON.parse(gunzipSync(bytes,{maxOutputLength:32*1024*1024}).toString('utf8'));
}
