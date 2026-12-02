// Derive public freshness records from existing dated research, not invented deadlines.
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {validDay,partition,mountainDay}=require('../public/v2/freshness-core.js');
export function createFreshnessRecords(watch,updates,extras=[]){
 const rows=watch.items.map(i=>({id:i.id,kind:'featured',title:i.title,asOf:i.asOf,reviewDue:i.reviewDue,subjects:[...new Set([...i.subjects,'now'])],route:'/v2/now.html#issue-'+i.slug,anchor:'issue-'+i.slug}));
 for(const r of updates.updates||[])rows.push({id:'update:'+r.id,kind:'update',title:r.title,asOf:r.sourceCheck||r.asOf||updates.edition,reviewDue:r.reviewDue,subjects:r.subjects,route:'/v2/kos/kos.html#'+(r.anchor||'delta-'+r.id)});
 for(const r of extras)rows.push(r);
 for(const r of rows)if(!validDay(r.asOf)||!validDay(r.reviewDue)||r.reviewDue<r.asOf||!r.route.startsWith('/v2/')||!Array.isArray(r.subjects))throw Error('Invalid freshness record: '+r.id);
 return rows;
}
export function projectFreshness({stageRoot,read,write}){
 const get=p=>JSON.parse(read(p)),watch=get('v2/now-2027.json'),idx=get('v2/data/qp-update-to-moment-index.v1.json');
 if(!/^\/v2\/data\/qp-update-to-moment-\d{4}-\d{2}-\d{2}\.json$/.test(idx.latest))throw Error('Invalid update edition route');
 const updates=get(idx.latest.slice(1));
 const extra=[
 ['v2/data/qp-pediatric-medicaid-continuity-2026-12-01.json','/v2/research/pediatric-medicaid-continuity-2026-12-01.html',['healthcare','help','social','money','governance','now'],'Children, disability services and Medicaid'],
 ['v2/data/qp-regional-resilience-2026-12-01.json','/v2/research/regional-resilience-2026-12-01.html',['environment','water','housing','infrastructure','ai','solutions','now'],'Regional resilience and regeneration'],
 ['v2/data/qp-regional-drones-2026-12-01.json','/v2/research/regional-drones-2026-12-01.html',['ai','ai-rights','safety','money','economy','water','environment','education','infrastructure','now'],'Drones across Pueblo County'],
 ['v2/data/qp-mycolorado-cybersecurity-2026-11-30.json','/v2/research/mycolorado-cybersecurity-2026-11-30.html',['ai-rights','ai','governance'],'myColorado cybersecurity incident'],
 ['v2/data/qp-pura-finance-2026-11-30.json','/v2/research/pura-finance-2026-11-30.html',['money','economy','governance'],'PURA December 1 meeting and finances'],
 ['v2/data/qp-pueblo-west-finance-2026-11-30.json','/v2/research/pueblo-west-finance-october-2026.html',['money','water','governance'],'Pueblo West October financial report'],
 ['v2/data/technology-dependencies-2026-11-30.json','/v2/research/technology-independence-2026-11-30.html',['ai','money','infrastructure','ai-rights'],'Regional technology dependencies'],
 ['v2/rye-mountain-park.v1.json','/v2/rye-mountain-park.html',['environment','safety','places']],
 ['v2/ll-infrastructure-financing.v1.json','/v2/ll-infrastructure-financing.html',['money','infrastructure','economy']]
 ].filter(([p])=>fs.existsSync(path.join(stageRoot,p))).map(([p,route,subjects,title])=>{const r=get(p);return {id:'research:'+p,kind:'research',title:title||r.displayTitle||r.title,asOf:r.asOf||r.edition,reviewDue:r.reviewDue,route,subjects};});
 const records=createFreshnessRecords(watch,updates,extra);
 write('v2/data/qp-freshness.v1.json',JSON.stringify({schema:'qp.evidence-freshness.v1',timezone:'America/Denver',policy:'Review due dates are inclusive. After that date, the information becomes last known, never automatically false, canceled or resolved. Source checks, event deadlines and effective dates are different. Historical evidence remains available.',records},null,2)+'\n');
 const routes=['v2/now.html',...fs.readdirSync(path.join(stageRoot,'v2/kos')).filter(x=>x.endsWith('.html')).map(x=>'v2/kos/'+x)];
 for(const route of routes){let html=read(route);if(!html.includes('/v2/freshness-core.js'))html=html.replace('</body>','<script defer src="/v2/freshness-core.js"></script><script defer src="/v2/freshness-ui.js"></script></body>');write(route,html);}
 // One canonical study, cross-linked without duplicating the research or changing the Top 10.
 const drone='v2/research/regional-drones-2026-12-01.html';
 if(fs.existsSync(path.join(stageRoot,drone))){
  const card='<section class="section" id="regional-drone-research"><h2>Drones across Pueblo County</h2><p>Explore public safety, agriculture, water, industry, education, aviation, privacy and costs in one dated countywide evidence register.</p><p><a href="/'+drone+'">Read the regional drone research</a> · <a href="/'+drone+'#capital-plan">City capital plan and actual-spending gaps</a></p></section>';
  for(const page of ['v2/now.html',...['ai','ai-rights','safety','money','economy','water','environment','education','infrastructure','governance'].map(s=>'v2/kos/'+s+'.html')]){
   if(!fs.existsSync(path.join(stageRoot,page)))continue;
   const html=read(page);if(html.includes('id="regional-drone-research"'))continue;
   const at=html.indexOf('</main>');if(at!==-1)write(page,html.slice(0,at)+card+html.slice(at));
  }
 }
 for(const [id,url,label,description,subjects] of [
 ['pediatric-medicaid','/v2/research/pediatric-medicaid-continuity-2026-12-01.html','Children, disability services and Medicaid','Understand proposed waiver changes, public comment dates, local assistance and evidence gaps.',['now','healthcare','help','social','money','governance']],
 ['regional-resilience','/v2/research/regional-resilience-2026-12-01.html','Regional resilience and regeneration','Six connected research programs and a hypothetical water-balance example.',['now','environment','water','housing','infrastructure','ai','solutions']]]){
 const card='<section class="section" id="'+id+'-research"><h2>'+label+'</h2><p>'+description+'</p><p><a href="'+url+'">Read the dated research</a></p></section>';
 for(const slug of subjects){const page=slug==='now'?'v2/now.html':'v2/kos/'+slug+'.html';if(fs.existsSync(path.join(stageRoot,page))){const html=read(page);if(!html.includes('id="'+id+'-research"'))write(page,html.replace('</main>',card+'</main>'));}}
 }
 const state=partition(records,mountainDay());console.log('QP_FRESHNESS '+JSON.stringify({records:records.length,archive:state.archive.length,reviewWindow:state.active.length}));
}
