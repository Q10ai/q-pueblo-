/* QLink: deterministic public destination policy. No network requests or analytics. */
(function(root){
 'use strict';
 const base='https://qpueblo.pages.dev';
 const repoPaths=new Set(['openpolicedata/openpolicedata','vera-institute/pd_data_directory','open-contracting/standard','openownership/data-standard','kjhealy/nycpluto','opentofu/opentofu','vmware-tanzu/velero','open-telemetry/opentelemetry-specification','frappe/erpnext','odoo/odoo','apache/ofbiz-framework','usepa/wntr','google-research/flood-forecasting','open311/open311.github.io','nypl-spacetime/nypl-warper','allen-lab-for-democracy-renovation/open-book','openspending','simonw/datasette','openrefine/openrefine']);
 const repoDocs=new Set(['nasa-gibs.github.io','open311.github.io']);
 const externalAdmin=new Set(['dash.cloudflare.com','console.cloud.google.com','console.aws.amazon.com','portal.azure.com','app.netlify.com','dashboard.stripe.com','admin.shopify.com','vercel.com']);
 const consumerMail=/^(?:gmail\.com|googlemail\.com|outlook\.com|hotmail\.com|live\.com|yahoo\.com|aol\.com|icloud\.com|me\.com|proton\.me|protonmail\.com)$/i;
 const result=(status,reason)=>({status,reason});
 function classify(raw,{download=false}={}){
  if(typeof raw!=='string'||!raw.trim())return result('block','empty-destination');
  const s=raw.trim();
  if(/[\u0000-\u001f\u007f\\]/.test(s)||s.startsWith('//'))return result('block','ambiguous-destination');
  if(s.startsWith('#'))return result('allow','local-fragment');
  if(/^blob:/i.test(s))return download?result('allow','local-generated-download'):result('block','unexpected-blob');
  if(/^tel:/i.test(s))return /^\+?[\d ().-]+(?:;ext=\d+)?$/i.test(s.slice(4))?result('allow','telephone'):result('block','invalid-telephone');
  if(/^mailto:/i.test(s)){
   let address;try{address=decodeURIComponent(s.slice(7).split('?')[0]).toLowerCase();}catch{return result('block','invalid-mail');}
   if(!/^[a-z0-9.!#$%&'*+/=?^_{}|~-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(address))return result('block','invalid-mail');
   const params=new URLSearchParams(s.split('?').slice(1).join('?'));
   if([...params.keys()].some(k=>/^(?:cc|bcc|to)$/i.test(k)))return result('block','unreviewed-mail-recipient');
   if(address==='q10pueblo@gmail.com')return result('allow','public-project-inbox');
   if(consumerMail.test(address.split('@')[1]))return result('block','unreviewed-consumer-mail');
   return result('review','external-contact-not-reverified');
  }
  let u;try{u=new URL(s,base+'/');}catch{return result('block','invalid-url');}
  const h=u.hostname.toLowerCase().replace(/\.$/,'');
  if(u.protocol!=='https:'||u.username||u.password)return result('block','unsafe-scheme-or-credentials');
  if(h==='localhost'||!h.includes('.')||/^(?:0\.|127\.|10\.|192\.168\.|169\.254\.|172\.(?:1[6-9]|2\d|3[01])\.|100\.(?:6[4-9]|[789]\d|1[01]\d|12[0-7])\.|198\.(?:18|19)\.|\[)/.test(h)||/\.(?:local|internal|test|invalid)$/.test(h))return result('block','nonpublic-host');
  if([...u.searchParams.keys()].some(k=>/^(?:token|access_token|key|api_key|secret|password|sig|signature|auth|x-amz-signature|x-goog-signature)$/i.test(k)))return result('block','credential-parameter');
  if(h==='qpueblo.pages.dev')return result('allow','local-public-route');
  if(s==='https://q10asi.com/learn/'||s==='https://q10asi.com/trust/')return result('allow','verified-public-education-crosslink');
  if(h==='q10asi.com'||h.endsWith('.q10asi.com'))return result('block','unverified-cross-project-destination');
  if(externalAdmin.has(h)||h.endsWith('.vercel.app')||h.endsWith('.trycloudflare.com')||(h.endsWith('.pages.dev')&&h!=='qpueblo.pages.dev'))return result('block','administrative-or-unreviewed-deployment');
  if(h==='github.com'||h==='www.github.com'||h==='raw.githubusercontent.com'){
   let parts;try{parts=decodeURIComponent(u.pathname).toLowerCase().split('/').filter(Boolean);}catch{return result('block','invalid-code-path');}
   const key=parts.slice(0,2).join('/');
   if(h==='raw.githubusercontent.com'||!repoPaths.has(key)||parts.slice(2).some(p=>['settings','actions','security','new','admin'].includes(p)))return result('block','unreviewed-code-destination');
   return result('allow','registered-public-research-repository');
  }
  if(h.endsWith('.github.io'))return repoDocs.has(h)?result('allow','registered-public-research-documentation'):result('block','unreviewed-code-host');
  if((h.endsWith('.google.com')&&['drive','docs'].includes(h.split('.')[0]))||h==='forms.gle'||h.endsWith('.sharepoint.com')||h==='bit.ly'||h==='tinyurl.com'||h==='t.co')return result('review','permission-or-redirect-review');
  return result('review','external-destination-not-reverified');
 }
 // These exact historical links were individually reviewed on the stated dates.
 // Keep original citations in evidence records; only the reader-facing destination changes.
 function reviewedFallback(raw,label=''){
  const date='2026-12-28';
  if(raw==='https://civiciq.com/public-contract/pueblo-area-cog-mpo-and-tpr-co-eide-bailly-advisory-llc-consulting-2026-10-01')return {url:'https://pueblococo.portal.civicclerk.com/event/9197/overview',label:'Pueblo County official October 1, 2026 agenda and consulting vote',reason:'Earlier secondary extraction was not accessible and mislabeled the contracting entity. The County portal records a 3–0 approval of an estimated $170,950 consulting engagement, not a signed agreement or an actual payment.',date:'2026-12-29'};

  if(raw==='https://www.pueblo.us/1622/Transparency-Portal'){
   const media=/social|media/i.test(label);
   return {url:media?'https://www.pueblo.us/1433/Media-Production':'https://www.pueblo.us/2229/Financial-Transparency',label:media?'City media and official social channels':'City financial transparency — current finance route',reason:'Former general City transparency directory returns not found; alternative is scoped, not the original directory.',date};
  }
  if(raw==='https://www.pueblocounty.gov/budget-and-finance-department/opengov'||raw==='https://county.pueblo.org/budget-and-finance-department/opengov')return {url:'https://www.pueblocounty.gov/budget-and-finance/budget-and-finance-home',label:'Pueblo County budget and financial records — current department route',reason:'Former OpenGov URL displays the County homepage, not its original financial reporting interface.',date};
  if(raw==='https://content.leg.colorado.gov/sites/default/files/colorado-open-records-act-cora-colorado-law-summary-accessible.pdf')return {url:'https://content.leg.colorado.gov/agencies/office-legislative-legal-services/colorado-open-records-act-cora',label:'Colorado General Assembly — current CORA overview',reason:'Former dated summary PDF returns not found. Current legislative overview is not the historical PDF or legal advice.',date};
  if(raw==='https://www.nass.usda.gov/Publications/AgCensus/2022/Online_Resources/County_Profiles/Colorado/cp08101.pdf')return {url:'https://www.nass.usda.gov/sites/default/files/publications/agcensus/2022/Online_Resources/County_Profiles/Colorado/cp08101.pdf',label:'USDA NASS — Pueblo County 2022 agriculture profile (current official file)',reason:'Earlier source path was unresolved; the current USDA Colorado index links this two-page Pueblo County 2022 profile. Same named edition; old bytes not independently compared.',date};
  if(raw==='https://data.nass.usda.gov/Publications/AgCensus/2022/Online_Resources/County_Profiles/Colorado/cp08041.pdf')return {url:'https://www.nass.usda.gov/sites/default/files/publications/agcensus/2022/Online_Resources/County_Profiles/Colorado/cp08041.pdf',label:'USDA NASS — El Paso County 2022 agriculture profile (current official file)',reason:'Earlier source path was unresolved; the current USDA Colorado index links this two-page El Paso County 2022 profile. Same named edition; old bytes not independently compared.',date};
  return null;
 }
 function applyLink(a){
  let href=a.getAttribute('href');if(href===null)return;
  const oldLabel=a.textContent||a.getAttribute('alt')||'';const f=reviewedFallback(href,oldLabel);
  if(f&&classify(f.url).status!=='block'){a.setAttribute('data-qp-original-source',href);a.setAttribute('data-qp-original-label',oldLabel);a.setAttribute('data-qp-link-state','reviewed-fallback');a.setAttribute('title',f.reason+' Checked '+f.date+'. Original citation retained.');a.setAttribute('href',f.url);if(a.tagName==='A')a.textContent=f.label+' (original link unavailable)';a.setAttribute('aria-label',f.label+'; original link unavailable');href=f.url;}
  const r=classify(href,{download:a.hasAttribute('download')});
  if(r.status==='block'){a.removeAttribute('href');a.setAttribute('aria-disabled','true');a.setAttribute('data-qp-link-state','withheld');a.setAttribute('title','Destination not approved for public navigation');}
  else if(/^https:\/\//i.test(href)&&r.reason!=='local-public-route'){a.setAttribute('rel','noopener noreferrer');a.setAttribute('referrerpolicy','no-referrer');}
 }
 const api=Object.freeze({classify,reviewedFallback});
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(!root||!root.document)return;
 root.QPLinkPolicy=api;
 const doc=root.document,scan=node=>{if(node.nodeType!==1&&node.nodeType!==9)return;if(node.matches?.('a[href],area[href]'))applyLink(node);node.querySelectorAll?.('a[href],area[href]').forEach(applyLink);};
 scan(doc);
 doc.addEventListener('click',event=>{const a=event.target?.closest?.('a[href],area[href]');if(!a)return;if(classify(a.getAttribute('href'),{download:a.hasAttribute('download')}).status==='block'){event.preventDefault();applyLink(a);}},true);
 if(root.MutationObserver)new root.MutationObserver(records=>{for(const rec of records){if(rec.type==='attributes')scan(rec.target);else rec.addedNodes.forEach(scan);}}).observe(doc.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['href']});
})(typeof window!=='undefined'?window:null);
