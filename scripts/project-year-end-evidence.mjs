import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
export const edition = JSON.parse(readFileSync(new URL('../rebuild/data/year-end-2026.v1.json',import.meta.url),'utf8'));
const esc = s => s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const validDay=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
export function validateEvidence({edition:asOf,records}){
 assert(validDay(asOf)); const ids=new Set();
 for(const r of records){
  assert.match(r.id,/^[a-z][a-z0-9-]+$/);assert(!ids.has(r.id),r.id);ids.add(r.id);
  assert(validDay(r.reviewed)&&r.reviewed<=asOf,r.id);
  for(const k of ['title','summary','status','detail','sourceLabel'])assert.equal(typeof r[k]==='string'&&r[k].trim().length>0,true,k);
  for(const k of ['source','related'])if(r[k]!==undefined)assert.equal(new URL(r[k]).protocol,'https:');
 }
 const sow=records.find(r=>r.id==='county-finance-sow'); const a=sow.amounts;
 const properAmounts=[a.firstWeekly,a.firstWeeks,a.secondWeekly,a.secondWeeks,a.estimatedFee,a.yes,a.no,a.abstain];
 assert(properAmounts.every(n=>Number.isSafeInteger(n)&&n>=0));assert.equal(a.firstWeekly*a.firstWeeks+a.secondWeekly*a.secondWeeks,a.estimatedFee); assert.equal(a.yes+a.no+a.abstain,3);assert.equal(a.yes,3);assert.equal(a.firstWeeks+a.secondWeeks,26);
 assert(sow.summary.includes('$'+a.estimatedFee.toLocaleString('en-US'))&&sow.detail.includes('not a verified signed agreement'));
 const pool=records.find(r=>r.id==='county-2027-pool-agreements');const b=pool.amounts;
 assert(Object.values(b).every(n=>Number.isSafeInteger(n)&&n>=0));
 assert.equal(b.cappContribution-b.cappDiscount+b.cappDeposit,b.cappDue);
 assert.equal(b.cwcpDue,1294224);assert.equal(b.cwcpDue-(b.cwcpContribution-b.cwcpEquityDistribution),1);
 assert.equal(b.yes+b.no+b.abstain,3);assert.equal(b.yes,3);
 for(const n of [b.cappDue,b.cwcpDue])assert(pool.summary.includes('$'+n.toLocaleString('en-US')));
 assert(pool.detail.includes('not actual payments')&&pool.status.includes('disbursements unverified'));
 const review=records.find(r=>r.id==='dec28-council').motionReview;
 assert.equal(review.motions.length,23);
 assert.equal(new Set(review.motions.map(v=>v.item)).size,review.controls);
 assert.equal(new Set(review.motions.map(v=>v.key)).size,review.motions.length);
 for(const v of review.motions){
  assert(['Approve','Amend'].includes(v.motion)); assert(['Passed','Failed'].includes(v.result));
  for(const n of [v.yes,v.no,v.abstain])assert(Number.isInteger(n)&&n>=0&&n<=7);
  assert.equal(v.yes+v.no+v.abstain,7);assert.equal(v.yesNames.length,v.yes);assert.equal(v.noNames.length,v.no);
  assert.equal(new Set([...v.yesNames,...v.noNames]).size,v.yes+v.no);
  assert(v.yesNames.includes(v.movedBy)||v.noNames.includes(v.movedBy));assert(v.yesNames.includes(v.secondedBy)||v.noNames.includes(v.secondedBy));
 }
 assert(review.motions.some(v=>v.item==='M3'&&v.result==='Failed'&&v.yes===1&&v.no===6));
 assert(review.motions.some(v=>v.item==='S1'&&v.result==='Passed'&&v.yes===6&&v.no===1));
 for(const id of ['S8','S9'])assert(review.motions.some(v=>v.item===id&&v.result==='Passed'&&v.yes===5&&v.no===2));
 const m=records.find(r=>r.id==='county-budget').amounts, p=records.find(r=>r.id==='pura').amounts;
 for(const n of [...Object.values(m),...Object.values(p)])assert(Number.isSafeInteger(n)&&n>=0);
 assert.equal(m.revenue-m.spending,m.projectedSurplus);
 assert.equal(p.governmentalExpenses+p.conventionCenterExpenses,p.authorityExpenses);
 for(const [id,ns] of [['county-budget',Object.values(m)],['pura',[p.authorityExpenses,p.restrictedDistrictBalance]]]){
  for(const n of ns)assert(records.find(r=>r.id===id).summary.includes('$'+n.toLocaleString('en-US')),id+' amount drift');
 }
}
const relatedLink=r=>{
 if(!r.related)return '';
 const u=new URL(r.related);
 const isOwn=u.hostname==='qpueblo.pages.dev';
 if(isOwn&&u.pathname==='/v2/research/council-dec28-2026.html')u.hash='council-motion-register';
 return ` · <a href="${esc(u.href)}">${isOwn?'Related Q Pueblo research':'Related official record'}</a>`;
};
const card=(r,full=false)=>`<article id="ye-${r.id}"><h3>${esc(r.title)}</h3><p><strong>${esc(r.status)}</strong> · Reviewed <time datetime="${r.reviewed}">${r.reviewed}</time></p><p>${esc(r.summary)}</p><details ${full?'open':''}><summary>What this means and where to check</summary><p>${esc(r.detail)}</p><p><a href="${esc(r.source)}">${esc(r.sourceLabel)}</a>${relatedLink(r)}</p></details></article>`;
export function projectYearEndEvidence({read,write}){
 validateEvidence(edition);
 const rec=id=>edition.records.find(r=>r.id===id);
 const place=(route,html)=>{
  const source=read(route);assert.match(source,/<\/h1>/i,route);
  assert(!source.includes('id="year-end-evidence"'),route+' already projected');
  write(route,source.replace(/<\/h1>/i,'$&'+html));
 };
 const block=(title,body)=>`<section id="year-end-evidence"><h2>${title}</h2>${body}</section>`;
 place('v2/now.html',block('Year-end updates',`<p>Start here for verified changes and open questions, reviewed through ${edition.edition}.</p>`+edition.records.filter(r=>!['pura','county-fy23-single-audit'].includes(r.id)).map(r=>card(r)).join('')+'<p><a href="/follow-money.html#year-end-evidence">See the financial records</a></p>'));
 place('follow-money.html',block('Current budget and audit figures',[rec('county-budget'),rec('city-budget'),rec('pura'),rec('county-audited-debt'),rec('county-fy23-single-audit'),rec('county-finance-sow'),rec('county-2027-pool-agreements'),rec('rise-application-boundary')].map(r=>card(r)).join('')+'<p><a href="/pueblo-boulevard-pura-repayment.html#year-end-evidence">About PURA and the district balance</a></p>'));
 place('pueblo-boulevard-pura-repayment.html',block('PURA financial context',card(rec('pura'),true)+'<p><a href="/follow-money.html#year-end-evidence">Back to public money</a></p>'));
 place('v2/research/county-budget-recovery-2026.html',block('Read the adopted budget first',card(rec('county-budget'),true)+card(rec('county-audited-debt'),true)+card(rec('county-fy23-single-audit'),true)+card(rec('county-finance-sow'),true)+card(rec('county-2027-pool-agreements'),true)));
 place('v2/kos/money.html',block('Current budget and audit figures',[rec('county-budget'),rec('city-budget'),rec('pura'),rec('county-audited-debt'),rec('county-fy23-single-audit'),rec('county-finance-sow'),rec('county-2027-pool-agreements'),rec('rise-application-boundary')].map(r=>card(r)).join('')));
 place('v2/research/county-money-ledger-2026-12-05.html',block('Federal award audit: historical evidence and limits',card(rec('county-fy23-single-audit'),true)+card(rec('county-finance-sow'),true)+'<p>The original ledger and downloads remain dated. <a href="/follow-money.html#ye-county-fy23-single-audit">Related financial research</a>.</p>'));
 place('county-audit-cost-and-delay.html',block('Primary source clarification: October 1 consulting approval',card(rec('county-finance-sow'),true)+'<p>Use the official County motion and the attachment above for this engagement. Older secondary-source references are retained as dated history, not proof of payments.</p>'));
 const pw=rec('pw-2026-canvass-6b-6c');
 const pwRoadSources='<p><strong>Need a Pueblo West road repair?</strong> <a href="https://county.pueblo.org/pueblo-west-roads">Pueblo County road maintenance and contact</a> · <a href="tel:+17195836060">719-583-6060</a>. <a href="https://www.pueblowestmetro.us/Blog.aspx?IID=14">District September IGA action summary</a>. No specific repair schedule, later agreement or service outcome verified.</p>';
 place('now.html',block('Final election canvass — historical checkpoint',card(pw,true)+'<p>The November 13 unofficial results below are an archived snapshot, superseded by the County’s November 24 official canvass. <a href="https://county.pueblo.org/clerk-and-recorder-department/2026-november-general-election-results-final">Official final results directory</a>. Election outcomes do not establish implementation or officeholder authority before applicable term dates.</p>'));
 place('v2/kos/governance.html',block('Final election and local responsibility',card(pw,true)+pwRoadSources+card(rec('january-planning-commission'))+card(rec('rise-application-boundary'))+card(rec('county-2027-pool-agreements'))));
 place('v2/research/pueblo-west-finance-october-2026.html',block('Post-election source update: fire, parks and roads are separate',card(pw,true)+pwRoadSources+'<p>The original October research and downloads remain dated. Current budget, spending, and actual service outcomes require new primary records.</p>'));
 // Current motion record is a dated overlay; archived text/PDF and article body remain unchanged.
 const mr=rec('dec28-council').motionReview;
 const joined=mr.motions.map(v=>`<li><strong>${esc(v.item)} · ${esc(v.subject)}</strong> — ${esc(v.motion)} ${esc(v.result.toLowerCase())}, ${v.yes} yes, ${v.no} no, ${v.abstain} abstain.${v.noNames.length?' No: '+esc(v.noNames.join(', '))+'.':''} Motion by ${esc(v.movedBy)}; second ${esc(v.secondedBy)}.</li>`).join('');
 const readMore='<p><a href="/v2/research/council-dec28-2026.html#council-motion-register">All 23 posted motions, vote source and limits</a></p>';
 place('v2/research/council-dec28-2026.html',block('December 29 update: what Council actually voted on',card(rec('dec28-council'),true)+card(rec('rise-application-boundary'),true)+card(rec('january-planning-commission'))+`<section id="council-motion-register"><h3>Recorded motions and vote counts</h3><p>${esc(mr.boundary)}</p><details open><summary>All 23 recorded motions across 22 controls</summary><ol>${joined}</ol></details><p><a href="${esc(mr.source)}">Official City portal: select Motions / Votes for each recorded item</a> · <a href="${esc(mr.recording)}">Official meeting video and agenda chapters</a>. ${esc(mr.recordingChapter)}.</p><p>The following agenda-stage paper and its December 27/28 text and PDF retain their original historical dates; use this update for the latest reconciliation. Do not infer subsequent signatures, funding, a new appointment, or payments from vote counts alone.</p></section>`));
 // Preserve the old checkpoint verbatim; label the historical account at its own anchor.
 const councilRoute='v2/research/council-dec28-2026.html', councilHtml=read(councilRoute);
 const historical=/<section\b[^>]*\bid="dec29-agenda-recheck"[^>]*>\s*<h2>[^<]*<\/h2>/;
 if(councilHtml.includes('id="dec29-agenda-recheck"')){
  assert.match(councilHtml,historical,'Historic Council checkpoint missing expected heading');
  write(councilRoute,councilHtml.replace(historical,'$&<p><strong>Historical checkpoint — superseded by the latest official motion record above.</strong> This earlier review is retained as it appeared at the time; S8 and S9 now have posted 5–2 votes and the official recording is available. <a href="#council-motion-register">Go to the current motion register and recording.</a> Signed final actions remain unverified.</p>'));
 }
 place('project-falcon.html',block('Latest vote: December 28',card(rec('falcon'),true)+readMore+'<p>Earlier dated discussions below preserve the evidence available at their respective dates.</p>'));
 place('v2/research/project-falcon-2026-12-08.html',block('December 29 motion update',card(rec('falcon'),true)+readMore+'<p>Original December 8 research and download remain dated historical sources.</p>'));
 place('v2/research/pueblo-airport-hangar-2026-11-26.html',block('December 28 airport votes','<p>The official portal records S3 lease 7–0; S5–S7 airport operations, disabled-aircraft and rates each 4–3; S8 commercial standards and S9 access badge/key fees each 5–2. These are recorded motions, not proof of signed ordinances, new fee collection, enforcement or an airline award.</p>'+readMore));
 // Dated amendments do not replace the original paper or its archived downloads.
 const amendments=[
  ['v2/research/cccap-pueblo-2026-11-30.html',['cccap-waitlist-november','state-benefits-cohorts','county-fy23-single-audit']],
  ['v2/research/regional-service-continuity-2026-12-01.html',['cccap-waitlist-november','state-benefits-cohorts','medicaid-appeals-staffing','medicaid-grace','county-fy23-single-audit']],
  ['v2/research/pediatric-medicaid-continuity-2026-12-01.html',['state-benefits-cohorts','medicaid-appeals-staffing','medicaid-grace']],
  ['v2/records-access.html',['clerk-2027-fees','clerk-2027-hours']]
 ];
 for(const [route,ids] of amendments) place(route,block(ids.includes('county-fy23-single-audit')?'Dated research updates':'December 24 research update','<p>New source evidence follows. The original dated paper and downloads are preserved below.</p>'+ids.map(id=>card(rec(id),true)).join('')+'<p><a href="/v2/now.html#year-end-evidence">All year-end updates</a></p>'));
 const file='v2/library-index.v1.json', library=JSON.parse(read(file));
 for(const r of edition.records){
  const url=(['pura','county-fy23-single-audit'].includes(r.id)?'/follow-money.html':'/v2/now.html')+'#ye-'+r.id;
  const id='route:year-end-2026:'+r.id;
  assert(!library.documents.some(d=>d.id===id||d.url===url),id);
  library.documents.push({id,title:r.title,url,collections:['pages','living'],edition:r.reviewed,editionMeaning:'Dated evidence review',status:r.status,recordIds:[],text:r.summary+' '+r.detail});
 }
 library.asOf=edition.edition;
 library.scope=(library.scope||'Published research index.')+' Index edition updated with dated year-end corrections; individual source dates remain separate. Not a complete live source verification.';
 for(const c of library.collections)if(['pages','living'].includes(c.id))c.count=library.documents.filter(d=>d.collections?.includes(c.id)).length;
 write(file,JSON.stringify(library)+'\n');
}

