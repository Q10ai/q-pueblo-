import {readFileSync,mkdirSync,writeFileSync,renameSync} from 'node:fs';
import {collect} from './feed-watch.mjs';
const force=process.argv.includes('--manual');
if(!force&&new Date().getUTCHours()!==14){console.log('Daily feed lane not due');process.exit(0);}
const config=JSON.parse(readFileSync('public/v2/data/qp-listening-sources.v1.json','utf8'));
const prior=process.env.QP_FEED_PRIOR;
const cursor=prior?JSON.parse(readFileSync(prior,'utf8')).cursor:{};
const result=await collect(config.sources,{cursor});
const report={...result,checkedAt:new Date().toISOString(),baseline:prior?'supplied-artifact':'no-prior-baseline',humanReviewRequired:true};
mkdirSync('watch-artifacts',{recursive:true});
const target='watch-artifacts/regional-feed-watch.json';
writeFileSync(target+'.tmp',JSON.stringify(report,null,2)+'\n');renameSync(target+'.tmp',target);
console.log(JSON.stringify({sources:result.details.length,available:result.details.filter(x=>x.status==='ok').length,candidates:result.candidates.length,baseline:report.baseline,published:false}));
