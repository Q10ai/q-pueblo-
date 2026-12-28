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
 const m=records.find(r=>r.id==='county-budget').amounts, p=records.find(r=>r.id==='pura').amounts;
 for(const n of [...Object.values(m),...Object.values(p)])assert(Number.isSafeInteger(n)&&n>=0);
 assert.equal(m.revenue-m.spending,m.projectedSurplus);
 assert.equal(p.governmentalExpenses+p.conventionCenterExpenses,p.authorityExpenses);
 for(const [id,ns] of [['county-budget',Object.values(m)],['pura',[p.authorityExpenses,p.restrictedDistrictBalance]]]){
  for(const n of ns)assert(records.find(r=>r.id===id).summary.includes('$'+n.toLocaleString('en-US')),id+' amount drift');
 }
}
const card=(r,full=false)=>`<article id="ye-${r.id}"><h3>${esc(r.title)}</h3><p><strong>${esc(r.status)}</strong> · Reviewed <time datetime="${r.reviewed}">${r.reviewed}</time></p><p>${esc(r.summary)}</p><details ${full?'open':''}><summary>What this means and where to check</summary><p>${esc(r.detail)}</p><p><a href="${esc(r.source)}">${esc(r.sourceLabel)}</a>${r.related?` · <a href="${esc(r.related)}">Related official record</a>`:''}</p></details></article>`;
export function projectYearEndEvidence({read,write}){
 validateEvidence(edition);
 const rec=id=>edition.records.find(r=>r.id===id);
 const place=(route,html)=>{
  const source=read(route);assert.match(source,/<\/h1>/i,route);
  assert(!source.includes('id="year-end-evidence"'),route+' already projected');
  write(route,source.replace(/<\/h1>/i,'$&'+html));
 };
 const block=(title,body)=>`<section id="year-end-evidence"><h2>${title}</h2>${body}</section>`;
 place('v2/now.html',block('Year-end updates',`<p>Start here for verified changes and open questions, reviewed through ${edition.edition}.</p>`+edition.records.filter(r=>r.id!=='pura').map(r=>card(r)).join('')+'<p><a href="/follow-money.html#year-end-evidence">See the financial records</a></p>'));
 place('follow-money.html',block('Current budget and audit figures',[rec('county-budget'),rec('city-budget'),rec('pura')].map(r=>card(r)).join('')+'<p><a href="/pueblo-boulevard-pura-repayment.html#year-end-evidence">About PURA and the district balance</a></p>'));
 place('pueblo-boulevard-pura-repayment.html',block('PURA financial context',card(rec('pura'),true)+'<p><a href="/follow-money.html#year-end-evidence">Back to public money</a></p>'));
 place('v2/research/county-budget-recovery-2026.html',block('Read the adopted budget first',card(rec('county-budget'),true)));
 place('v2/kos/money.html',block('Current budget and audit figures',[rec('county-budget'),rec('city-budget'),rec('pura')].map(r=>card(r)).join('')));
 // Dated amendments do not replace the original paper or its archived downloads.
 const amendments=[
  ['v2/research/cccap-pueblo-2026-11-30.html',['cccap-waitlist-november','state-benefits-cohorts']],
  ['v2/research/regional-service-continuity-2026-12-01.html',['cccap-waitlist-november','state-benefits-cohorts','medicaid-appeals-staffing','medicaid-grace']],
  ['v2/research/pediatric-medicaid-continuity-2026-12-01.html',['state-benefits-cohorts','medicaid-appeals-staffing','medicaid-grace']],
  ['v2/records-access.html',['clerk-2027-fees','clerk-2027-hours']]
 ];
 for(const [route,ids] of amendments) place(route,block('December 24 research update','<p>New source evidence follows. The original dated paper and downloads are preserved below.</p>'+ids.map(id=>card(rec(id),true)).join('')+'<p><a href="/v2/now.html#year-end-evidence">All year-end updates</a></p>'));
 const file='v2/library-index.v1.json', library=JSON.parse(read(file));
 for(const r of edition.records){
  const url=(r.id==='pura'?'/follow-money.html':'/v2/now.html')+'#ye-'+r.id;
  const id='route:year-end-2026:'+r.id;
  assert(!library.documents.some(d=>d.id===id||d.url===url),id);
  library.documents.push({id,title:r.title,url,collections:['pages','living'],edition:r.reviewed,editionMeaning:'Dated evidence review',status:r.status,recordIds:[],text:r.summary+' '+r.detail});
 }
 library.asOf=edition.edition;
 library.scope=(library.scope||'Published research index.')+' Index edition updated with dated year-end corrections; individual source dates remain separate. Not a complete live source verification.';
 for(const c of library.collections)if(['pages','living'].includes(c.id))c.count=library.documents.filter(d=>d.collections?.includes(c.id)).length;
 write(file,JSON.stringify(library)+'\n');
}
