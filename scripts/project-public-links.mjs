// QLink production projection: source citations stay intact as text, unapproved
// destinations lose navigation. This checks static and generated public anchors.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const policy=require('../public/v2/public-link-policy.js');
const decode=s=>s.replace(/&(?:amp|quot|apos|#39|#\d+|#x[0-9a-f]+);/gi,m=>{const known={'&amp;':'&','&quot;':'"','&apos;':"'",'&#39;':"'"};if(known[m.toLowerCase()])return known[m.toLowerCase()];const n=m[2]?.toLowerCase()==='x'?parseInt(m.slice(3,-1),16):parseInt(m.slice(2,-1),10);return n>0&&n<=0x10ffff?String.fromCodePoint(n):' ';});
export function projectLinks(html){
 const totals={links:0,withheld:0,externalReview:0,registered:0},reasons={};
 const out=html.replace(/<(?:a|area)\b[^>]*>/gi,tag=>{
  const attr=tag.match(/\bhref\s*=\s*(["'])([\s\S]*?)\1/i);if(!attr)return tag;
  const r=policy.classify(decode(attr[2]),{download:/\bdownload(?:\s|=|>)/i.test(tag)});
  totals.links++;reasons[r.reason]=(reasons[r.reason]||0)+1;
  if(r.status==='block'){
   totals.withheld++;
   return tag.replace(attr[0],'aria-disabled="true" data-qp-link-state="withheld"').replace(/\s+target\s*=\s*(["']).*?\1/gi,'').replace(/\s+title\s*=\s*(["']).*?\1/gi,'').replace(/>$/,' title="Destination not approved for public navigation">');
  }
  if(r.status==='review')totals.externalReview++;
  if(r.reason.startsWith('registered-public'))totals.registered++;
  if(/^https:\/\//i.test(attr[2])&&r.reason!=='local-public-route')return tag.replace(/\s+rel\s*=\s*(["']).*?\1/gi,'').replace(/\s+referrerpolicy\s*=\s*(["']).*?\1/gi,'').replace(/>$/,' rel="noopener noreferrer" referrerpolicy="no-referrer">');
  return tag;
 });
 return {html:out,totals,reasons};
}
export function projectPublicLinks({routes,read,write}){
 const totals={pages:0,links:0,withheld:0,externalReview:0,registered:0},reasons={},findings=[];
 for(const route of routes){
  const original=read(route),p=projectLinks(original);
  totals.pages++;for(const k of Object.keys(p.totals))totals[k]+=p.totals[k];
  for(const [k,n] of Object.entries(p.reasons))reasons[k]=(reasons[k]||0)+n;
  if(p.totals.withheld)findings.push({route,withheld:p.totals.withheld});
  let html=p.html;
  if(!html.includes('/v2/public-link-policy.js')){
   assert(/<head\b[^>]*>/i.test(html),'Missing public HTML head: '+route);
   html=html.replace(/<head\b[^>]*>/i,m=>m+'<script defer src="/v2/public-link-policy.js"></script>');
  }
  // Fail closed on a surviving blocked static anchor; never log its destination.
  const second=projectLinks(html);assert.equal(second.totals.withheld,0,'Blocked destination survived projection: '+route);
  if(html!==original)write(route,html);
 }
 const receipt={schema:'qp.public-link-audit.v1',mode:'static-and-runtime-destination-policy',totals,reasons,findings,limits:'No live HTTP checks, redirects, ownership, permission or availability verification. Historical source text remains evidence; unknown external HTTPS destinations are review candidates. Dynamic anchors are classified locally in the browser.'};
 write('v2/public-link-audit.v1.json',JSON.stringify(receipt,null,2)+'\n');
 console.log('QLINK '+JSON.stringify(totals));return receipt;
}


// Correct exact reader-facing links rather than replacing original research records.
// Run after all page generation and migrations. Stable originals remain in source data.
const encode=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function projectReviewedFallbacks({routes,read,write}){
 const records=[],seen=new Map();
 for(const route of routes){
  const original=read(route);
  const html=original.replace(/<a\b[^>]*\bhref\s*=\s*(["'])([^"'<>]+)\1[^>]*>[\s\S]*?<\/a>/gi,(whole,quote,raw)=>{
   const href=decode(raw),start=whole.slice(0,whole.indexOf('>')+1),label=decode(whole.slice(start.length,-4).replace(/<[^>]*>/g,'')).trim();
   const f=policy.reviewedFallback(href,label);if(!f)return whole;
   assert.notEqual(policy.classify(f.url).status,'block','Reviewed fallback disallowed');
   const attrs=start.replace(/\bhref\s*=\s*(["'])([^"'<>]+)\1/i,'href="'+encode(f.url)+'"').replace(/\s+(?:title|aria-label|rel|referrerpolicy)=["'][^"']*["']/gi,'').replace(/>$/,' rel="noopener noreferrer" referrerpolicy="no-referrer" data-qp-link-state="reviewed-fallback" data-qp-original-source="'+encode(href)+'" data-qp-original-label="'+encode(label)+'" title="'+encode(f.reason+' Checked '+f.date+'. Original citation retained.')+'">');
   records.push({route,original:href,alternative:f.url,date:f.date,reason:f.reason});seen.set(href,(seen.get(href)||0)+1);
   return attrs+encode(f.label+' (original link unavailable)')+'</a>';
  });
  if(html!==original)write(route,html);
 }
 const receipt={schema:'qp.reviewed-external-source-fallbacks.v1',status:'REVIEWED_ALTERNATIVES_NOT_ORIGINAL_DOCUMENTS',links:records.length,distinctOriginals:seen.size,counts:Object.fromEntries(seen),records,limits:'Exact listed destinations reviewed on their individually stated dates. Alternate current route does not substantiate historical claim. Original URLs and research data retained. No blanket source availability or current legal opinion.'};
 write('v2/reviewed-external-source-fallbacks.v1.json',JSON.stringify(receipt,null,2)+'\n');
 return receipt;
}
