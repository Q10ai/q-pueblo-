// Exact-commit KOS Pages Function packaging. Never deploys or activates.
// Only the explicitly reviewed public metadata discovery Function is staged;
// no legacy function tree, credentials, private dependencies or broad web agent.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';

const src='functions/api/kos/discover.js';
const i=process.argv.indexOf('--out');
if(i<0||!process.argv[i+1])throw Error('Explicit output directory required');
const out=path.resolve(process.argv[i+1]);
const repoRoot=process.cwd();
if(out===repoRoot||out.startsWith(repoRoot+path.sep))
 throw Error('Stage public function outside source checkout');
if(fs.existsSync(out)&&fs.readdirSync(out).length)
 throw Error('Function staging path must be empty');
const content=fs.readFileSync(src);
const txt=content.toString('utf8');
if(!txt.includes("QP_KOS_PUBLIC_DISCOVERY==='enabled'")||
   !txt.includes("QP_KOS_RATE_LIMITER")||
   !txt.includes("EXPLICIT_CONSENT_REQUIRED")||
   !txt.includes("PUBLIC_BIBLIOGRAPHIC_LEAD_UNVERIFIED"))
 throw Error('KOS function security invariants changed; independent review required');
if(content.byteLength>100000)throw Error('Oversize runtime function');
const sha=crypto.createHash('sha256').update(content).digest('hex');
const commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(!/^[a-f0-9]{40}$/.test(commit))throw Error('Exact source SHA required');
const target=path.join(out,src);
fs.mkdirSync(path.dirname(target),{recursive:true});
fs.writeFileSync(target,content);
const manifest={
 schema:'qp.kos.approved-function-stage.v1',sourceCommit:commit,
 allowedFunctions:['/api/kos/discover'],
 functionPath:src,sha256:sha,
 requiresExplicitSearchConsent:true,
 requiresLiveRateLimiter:true,
 defaultOff:true,
 thirdPartyProviders:['Crossref','Data.gov'],
 publicPublicationAuthorized:false,
 noLegacyFunctionsIncluded:true
};
fs.writeFileSync(path.join(out,'kos-function-stage.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({schema:manifest.schema,sourceCommit:commit,functionsStaged:1,
 defaultOff:true,sha256:sha}));
