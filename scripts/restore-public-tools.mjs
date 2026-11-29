// Restore only the reviewed browser-local legacy calculators, never the legacy runtime.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const digest=b=>createHash('sha256').update(b).digest('hex');
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const specs=[
 {slug:'resilience-tools',title:'Recovery, water and preparedness tools',source:'resilience-tools.html',script:'resilience-tools.js',forms:6,targets:['water','environment','housing','help','safety'],example:'Worked example: $10,000 in recovery costs minus $3,000 confirmed aid and $2,000 own funds leaves a $5,000 estimated gap. Pending aid and loans are excluded.'},
 {slug:'regional-transition-tools',title:'County finance and regional transition calculators',source:'regional-transition-tools.html',script:'regional-transition-tools.js',forms:5,targets:['money','governance','economy','ai','solutions'],example:'Worked scenario: on the earlier $1.26 million annual balance and $122.67 million revenue assumptions, a 1% revenue miss lowers the modeled annual result to $33,300, before other changes. These are dated scenario assumptions, not the current budget.'},
 {slug:'museums-culture-tools',title:'Cultural funding and preservation calculators',source:'museums-culture-tools.html',script:'museums-culture-tools.js',forms:1,targets:['culture','money','history'],example:'Worked example: $1 billion of assumed taxable sales at 0.1% produces $1 million gross; after modeled 5% administration, $950,000 remains. This is not an enacted tax or a revenue forecast.'}
];
export function restorePublicTools({sourceRoot,stageRoot,read,write}){
 const receipt=[];
 for(const s of specs){
  const original=fs.readFileSync(path.join(sourceRoot,s.source),'utf8');
  const js=fs.readFileSync(path.join(sourceRoot,s.script),'utf8');
  let body=original.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
  assert(body,'Missing original tool body '+s.source);
  body=body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/gi,'');
  body=body.replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/i,'');
  // Preserve only safe existing archived page or external HTTPS links. Do not expose
  // new raw data, resurrect old services, or copy the former frontend.
  body=body.replace(/<a\b[^>]*href=['"]([^'"]+)['"][^>]*>([\s\S]*?)<\/a>/gi,(_m,href,label)=>{
   if(/^https:\/\//.test(href)){const u=new URL(href);assert(!u.username&&!u.password);return '<a href="'+safe(href)+'">'+label+'</a>';}
   if(href.startsWith('#'))return '<a href="'+safe(href)+'">'+label+'</a>';
   const [file]=href.split('#');
   if(file==='index.html')return '<a href="/v2/index.html">'+label+'</a>';
   if(/^[a-z0-9-]+\.html$/.test(file)&&fs.existsSync(path.join(stageRoot,file)))return '<a href="/'+safe(href)+'">'+label+'</a>';
   return label+' (see the earlier source edition)';
  });
  assert(!/<(?:script|iframe|object|embed|img|video|audio|link|style)\b|\bon[a-z]+\s*=|\b(?:action|formaction|method)\s*=|\b(?:javascript|data):/i.test(body),'Unsafe legacy tool markup '+s.slug);
  assert(!/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB|eval|Function)\s*(?:\(|\.)|\.cookie\b|https?:\/\//.test(js),'Network or storage capability in legacy tool '+s.slug);
  assert.equal([...body.matchAll(/<form\b/g)].length,s.forms);
  // Inert before the known local scripts have loaded: no default form submit.
  body=body.replace(/<form\b/g,'<form inert');
  // Original culture form permits unbounded inputs in a few fields. Bound all numeric
  // fields without a maximum to the same finite upper limit as the resilience tools.
  body=body.replace(/<input\b[^>]*type=["']number["'][^>]*>/gi,m=>/\bmax=/.test(m)?m:m.slice(0,-1)+' max="1000000000000">');
  const route='/v2/tools/'+s.slug+'.html',script='/v2/tools/'+s.script;
  const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+safe(s.title)+' | Q Pueblo</title><link rel="stylesheet" href="/v2/site.css"><link rel="icon" href="/assets/pueblo-mark.webp"></head><body><a class="skip" href="#main">Skip to content</a><header class="site"><div class="wrap nav-inner"><a class="brand" href="/v2/index.html">Q Pueblo</a><nav class="nav-links" aria-label="Main navigation"><a href="/v2/index.html">Home</a><a href="/v2/library.html">Research library</a><a href="/v2/kos/ask.html">Ask Q</a></nav></div></header><main id="main" class="wrap story-shell qp-restored-tool"><p class="eyebrow">Recovered Q Pueblo working tools · Original November 2026 edition</p><h1>'+safe(s.title)+'</h1><p>Browser-local educational calculators, using dated or hypothetical assumptions. No account, network submission, eligibility determination or automated authority. Current official records control real decisions.</p><p class="qp-worked-example">'+safe(s.example)+'</p><noscript><p>Interactive inputs are disabled without JavaScript. Read the worked example and original research; no form will submit.</p></noscript>'+body+'<p><a href="/'+s.source+'">Preserved earlier tool edition and source context</a></p></main><script defer src="'+script+'"></script><script defer src="/v2/tools/enable-local-forms.js"></script></body></html>';
  write(route.slice(1),html);write(script.slice(1),js);
  // Make the working product visible on each relevant subject page.
  for(const target of s.targets){
   const file='v2/kos/'+target+'.html',p=read(file),card='<section class="qp-restored-product"><h2>'+safe(s.title)+'</h2><p>'+safe(s.example)+'</p><p><a href="'+route+'">Use the recovered working calculators</a></p></section>';
   write(file,p.replace('</main>',card+'</main>'));
  }
  const archive=read(s.source);write(s.source,archive.replace('</main>','<section><h2>Restored interactive edition</h2><p><a href="'+route+'">Open the working calculators</a></p></section></main>'));
  receipt.push({route,source:s.source,sourceSha256:digest(original),scriptSha256:digest(js),forms:s.forms,subjects:s.targets,example:s.example});
 }
 write('v2/tools/enable-local-forms.js',"'use strict';for(const form of document.querySelectorAll('.qp-restored-tool form')){form.addEventListener('submit',e=>e.preventDefault());form.removeAttribute('inert');}\n");
 const record={schema:'qp.restored-public-tools.v1',pages:receipt,calculatorForms:receipt.reduce((n,p)=>n+p.forms,0),boundary:'Original browser-local calculators only. No legacy runtime, live data or operational authority. No private files imported.'};
 write('v2/tools/restoration-receipt.v1.json',JSON.stringify(record,null,2)+'\n');
 console.log('Q_PUEBLO_RESTORED_TOOLS '+JSON.stringify({pages:receipt.length,calculatorForms:record.calculatorForms}));
 return record;
}

 
// Explicit civic-math allowlist. The legacy site runtime is never imported.
export function restoreCivicMath({sourceRoot,stageRoot,read,write}){
 const routes=['civic-figures.html','civic-math.html'];
 const scripts=['civic-figures.js','civic-math.js','civic-math-ui.js'];
 const styles=['civic-math.css','evidence-desk.css'];
 const hashes={};
 for(const name of [...scripts,...styles]){
  const bytes=fs.readFileSync(path.join(sourceRoot,name));
  const s=bytes.toString('utf8');
  assert(!/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|sk-proj-[A-Za-z0-9]|ghp_[A-Za-z0-9]/.test(s),'Credential-like content');
  if(name.endsWith('.js'))assert(!/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB|eval|Function)\s*(?:\(|\.)|\.cookie\b/.test(s),'Network or storage capability '+name);
  else assert(!/@import\b|url\s*\(/i.test(s),'External CSS reference '+name);
  write('v2/tools/'+name,bytes);hashes[name]=digest(bytes);
 }
 for(const name of routes){
  const original=fs.readFileSync(path.join(sourceRoot,name),'utf8');
  const bodyMatch=original.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  assert(bodyMatch,'Missing civic tool body');
  let body=bodyMatch[1];
  body=body.replace(/<a\b[^>]*href=['"]([^'"]+)['"][^>]*>([\s\S]*?)<\/a>/gi,(_m,href,label)=>{
   if(/^https:\/\//.test(href)){const u=new URL(href);assert(!u.username&&!u.password);return '<a href="'+safe(href)+'">'+label+'</a>';}
   if(href.startsWith('#'))return '<a href="'+safe(href)+'">'+label+'</a>';
   const [file]=href.split('#');
   if(file==='index.html')return '<a href="/">'+label+'</a>';
   if(routes.includes(file))return '<a href="/v2/tools/'+safe(href)+'">'+label+'</a>';
   if(/^[a-z0-9-]+\.html$/.test(file)&&fs.existsSync(path.join(stageRoot,file)))return '<a href="/'+safe(href)+'">'+label+'</a>';
   return label+' (see original source)';
  });
  assert(!/<(?:script|iframe|object|embed|img|video|audio|link|style)\b|\bon[a-z]+\s*=|\b(?:action|formaction|method)\s*=|\b(?:javascript|data):/i.test(body),'Unsafe civic markup '+name);
  body=body.replace(/<form\b/g,'<form inert');
  const css=name==='civic-figures.html'?['civic-math.css','evidence-desk.css']:['civic-math.css'];
  const js=name==='civic-figures.html'?['civic-figures.js']:['civic-math.js','civic-math-ui.js','enable-local-forms.js'];
  const title=name==='civic-figures.html'?'Find and compare public financial figures':'Public money and civic math calculators';
  const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+safe(title)+' | Q Pueblo</title><link rel="icon" href="/assets/pueblo-mark.webp">'+css.map(x=>'<link rel="stylesheet" href="/v2/tools/'+x+'">').join('')+'</head><body><a href="#main">Skip to content</a><main id="main" class="qp-restored-tool '+(name==='civic-figures.html'?'desk-wrap':'')+'"><p><a href="/">Q Pueblo home</a> · <a href="/v2/kos/money.html">Money and budgets</a> · <a href="/v2/tools/'+(name==='civic-figures.html'?'civic-math.html':'civic-figures.html')+'">'+(name==='civic-figures.html'?'Advanced calculators':'Source-backed figures')+'</a></p>'+body+(name==='civic-math.html'?'<noscript><p>JavaScript is required for calculations. The form stays disabled and no data is sent.</p></noscript>':'')+'</main>'+js.map(x=>'<script defer src="/v2/tools/'+x+'"></script>').join('')+'</body></html>';
  write('v2/tools/'+name,html);
  const archive=read(name);assert(archive.includes('</main>'));write(name,archive.replace('</main>','<section><h2>Interactive civic mathematics</h2><p><a href="/v2/tools/'+name+'">Open the working tool</a></p></section></main>'));
  hashes[name]=digest(original);
 }
 const card='<section class="qp-restored-product"><h2>Find public figures and calculate</h2><p>121 dated source-attributed records, including provisional October half-cent figures, and 11 browser-local civic calculators. Unknown actuals remain unknown.</p><p><a href="/v2/tools/civic-figures.html">Search and compare financial figures</a> · <a href="/v2/tools/civic-math.html">Budget, debt, cash and audit calculators</a></p></section>';
 for(const file of ['v2/kos/money.html','v2/kos/governance.html','v2/read/subject-money.html','v2/read/subject-governance.html','follow-money.html','evidence-desk.html','q-tools.html']){
  const page=read(file);assert(page.includes('</main>'),'Missing target '+file);write(file,page.replace('</main>',card+'</main>'));
 }
 write('v2/tools/civic-restoration-receipt.v1.json',JSON.stringify({schema:'qp.civic.math.restoration.v1',records:121,calculators:11,sourceHashes:hashes,networkSubmission:false,officialAudit:false,provisionalOctober:true},null,2)+'\n');
}
