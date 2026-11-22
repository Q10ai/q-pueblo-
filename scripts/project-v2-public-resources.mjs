// Source-of-truth projection: never maintain a second hand-edited public registry.
// The original public Q Pueblo registry (35 records) is the canonical input.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const source='public/data/qp-resource-registry.js';
const output='public/v2/public-resources.v1.json';
const raw=fs.readFileSync(source,'utf8');
const a=raw.indexOf('const items=');
const b=raw.indexOf(',scopes=',a);
assert(a>=0&&b>a,'Cannot extract canonical public registry');
const items=JSON.parse(raw.slice(a+'const items='.length,b));
assert(Array.isArray(items)&&items.length>=1&&items.length<=500,'Unbounded resource inventory');
assert.equal(new Set(items.map(x=>x.id)).size,items.length,'Duplicate resource identities');
for(const x of items){
 assert(/^[a-z0-9-]{2,90}$/.test(x.id),'Bad resource identity');
 assert(x.title&&x.publisher&&x.description&&x.format&&Array.isArray(x.tags),'Incomplete public resource');
 const u=new URL(x.url);
 assert(u.protocol==='https:'&&!u.username&&!u.password,'Unsafe external resource');
 assert(x.rights==='LINK_ONLY_ITEM_RIGHTS_UNVERIFIED','No implied resource redistribution right');
}
const projected={
 schema:'qp.v2.public-resources-projection.v1',
 source,
 originStatus:'EXISTING_PUBLIC_SOURCE_REGISTRY',
 indexedResourceCount:items.length,
 scope:'Curated public discovery links from existing Q Pueblo research. Not exhaustive web search; URLs not newly verified or permissioned for republication.',
 resources:items
};
const expected=JSON.stringify(projected,null,2)+'\n';
if(process.argv.includes('--check')){
 assert.equal(fs.readFileSync(output,'utf8'),expected,'Existing public registry projection drift; regenerate rather than hand-edit');
}else fs.writeFileSync(output,expected);
console.log(JSON.stringify({status:'PASS',resources:items.length,source,mode:process.argv.includes('--check')?'check':'build'}));
