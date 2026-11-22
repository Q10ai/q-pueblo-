// Exact-commit KOS Pages Functions packaging. Never deploys or activates.
// Only allowlisted, default-off search/report gateways leave the repository;
// no legacy API tree, provider keys, Q10 private code or active model worker.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';

const specs=[
 {path:'functions/api/kos/discover.js',route:'/api/kos/discover',
  required:["QP_KOS_PUBLIC_DISCOVERY==='enabled'","QP_KOS_RATE_LIMITER",
   "EXPLICIT_CONSENT_REQUIRED","PUBLIC_BIBLIOGRAPHIC_LEAD_UNVERIFIED"]},
 {path:'functions/api/kos/paper.js',route:'/api/kos/paper',
  required:["QP_KOS_PAPER_ENABLED","QP_KOS_PAPER_COST_GUARD",
   "EXPLICIT_RESEARCH_CONSENT_REQUIRED","UNQUALIFIED_OR_INCOMPLETE_SOURCE_REPORT"]}
];
const i=process.argv.indexOf('--out');
if(i<0||!process.argv[i+1])throw Error('Explicit output directory required');
const out=path.resolve(process.argv[i+1]);
const repoRoot=process.cwd();
if(out===repoRoot||out.startsWith(repoRoot+path.sep))
 throw Error('Stage public functions outside source checkout');
if(fs.existsSync(out)&&fs.readdirSync(out).length)
 throw Error('Functions staging path must be empty');
const commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(!/^[a-f0-9]{40}$/.test(commit))throw Error('Exact source SHA required');
const hashes={};
for(const spec of specs){
 const bytes=fs.readFileSync(spec.path),text=bytes.toString('utf8');
 if(bytes.byteLength>120000||spec.required.some(x=>!text.includes(x)))
  throw Error('KOS function security contract changed: '+spec.route);
 const dest=path.join(out,spec.path);
 fs.mkdirSync(path.dirname(dest),{recursive:true});
 fs.writeFileSync(dest,bytes);
 hashes[spec.path]=crypto.createHash('sha256').update(bytes).digest('hex');
}
const manifest={
 schema:'qp.kos.approved-function-stage.v1',sourceCommit:commit,
 allowedFunctions:specs.map(x=>x.route),
 functionPaths:specs.map(x=>x.path),sha256ByPath:hashes,
 requiresExplicitSearchConsent:true,
 requiresLiveRateLimiter:true,requiresActualCostApproval:true,
 defaultOff:true,
 thirdPartyProviders:['Crossref','Data.gov','Brave Search (separately authorized)'],
 governedReportBackend:'EXTERNAL_SOURCE_VERIFICATION_SERVICE_REQUIRES_AUTHORIZATION',
 publicPublicationAuthorized:false,noLegacyFunctionsIncluded:true
};
fs.writeFileSync(path.join(out,'kos-function-stage.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({schema:manifest.schema,sourceCommit:commit,
 functionsStaged:specs.length,defaultOff:true,sha256ByPath:hashes}));
