// Reconstruct a prior committed static release for readback/recovery rehearsal.
// This command prepares files only; it does not authorize or perform a deployment.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
const arg=n=>{const i=process.argv.indexOf(n);return i>=0?process.argv[i+1]:null;};
const sha=arg('--sha'),out=path.resolve(arg('--out')||'rollback-stage');
if(!/^[a-f0-9]{40}$/.test(sha||''))throw Error('Exact 40-character rollback SHA required');
if(fs.existsSync(out)&&fs.readdirSync(out).length)throw Error('Output must be empty');
const rows=execFileSync('git',['ls-tree','-r',sha,'public'],{encoding:'utf8'}).trim().split('\n');
if(!rows.length||rows[0]==='')throw Error('No committed public tree');
fs.mkdirSync(out,{recursive:true});
for(const row of rows){const [metadata,file]=row.split('\t');if(!metadata.startsWith('100644 ')||!file?.startsWith('public/')||file.includes('..'))throw Error('Unexpected source entry');
 const dest=path.join(out,file.slice(7));fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,execFileSync('git',['show',sha+':'+file],{maxBuffer:32*1024*1024}));}
const release=JSON.parse(fs.readFileSync(path.join(out,'release-manifest.json'),'utf8'));
fs.writeFileSync(path.join(out,'deployment-revision.json'),JSON.stringify({commit:sha,releaseId:release.releaseId,target:'qpueblo'},null,2)+'\n');
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
const files=walk(out).map(file=>({path:path.relative(out,file).split(path.sep).join('/'),sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')}));
fs.writeFileSync(path.join(out,'publication-package.json'),JSON.stringify({schema:'qp.exact-static-package.v1',commit:sha,releaseId:release.releaseId,target:'qpueblo',publicationApproved:false,mode:'ROLLBACK_REHEARSAL',files},null,2)+'\n');
console.log(JSON.stringify({commit:sha,files:files.length,out,publicationApproved:false}));
