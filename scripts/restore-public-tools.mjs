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
  write(route.slice(1),s.slug==='regional-transition-tools'?html.replace('</head>','<link rel="stylesheet" href="/v2/tools/fiscal-ko.css"></head>'):html);write(script.slice(1),js);
  if(s.slug==='regional-transition-tools'){
   write('v2/tools/fiscal-ko.css',fs.readFileSync(path.join(sourceRoot,'fiscal-ko.css'),'utf8'));
   for(const name of ['qfiscal-art-master.webp','qfiscal-icons.svg','artwork.v1.json']){
    const relative='assets/qfiscal/'+name;
    const bytes=fs.readFileSync(path.join(sourceRoot,relative));
    assert(bytes.length>100,'Missing QFiscal asset '+name);write(relative,bytes);
   }
  }
  // Make the working product visible on each relevant subject page.
  for(const target of s.targets){
   const file='v2/kos/'+target+'.html',p=read(file),card='<section class="qp-restored-product"><h2>'+safe(s.title)+'</h2><p>'+safe(s.example)+'</p><p><a href="'+route+'">'+(s.slug==='regional-transition-tools'?'Follow the money: choose a question, test the numbers and make a report':'Use the recovered working calculators')+'</a></p></section>';
   write(file,p.replace('</main>',card+'</main>'));
  }
  const archive=read(s.source);write(s.source,archive.replace('</main>','<section><h2>Restored interactive edition</h2><p><a href="'+route+'">Open the working calculators</a></p></section></main>'));
  receipt.push({route,source:s.source,sourceSha256:digest(original),scriptSha256:digest(js),forms:s.forms,subjects:s.targets,example:s.example});
 }

 // December 6 Colorado Connector: explicitly migrate this reviewed local-only
 // calculator and its public evidence, rather than copying the legacy frontend.
 const cocoSource=fs.readFileSync(path.join(sourceRoot,'colorado-connector.html'),'utf8');
 const cocoScript=fs.readFileSync(path.join(sourceRoot,'coco-kos.js'),'utf8');
 assert(!/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB|eval|Function)\s*(?:\(|\.)|\.cookie\b|https?:\/\//.test(cocoScript),'Unexpected network or storage in CoCo calculator');
 const cocoRoute='/v2/tools/colorado-connector.html';
 const cocoBody=cocoSource.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
 assert(cocoBody,'Missing CoCo reading');
 let cocoReading=cocoBody.replace(/\sstyle="[^"]*"/g,'')
  .replace(/src="assets\/(coco-(?:rail|household|records)\.svg)"/g,'src="/assets/$1" class="qp-coco-illustration"')
  .replace('href="data/qp-coco-2026-12-06.json"','href="/v2/tools/coco-evidence.json"')
  .replace(/href="(q-tools|follow-money|about)\.html"/g,'href="/$1.html"');
 assert(!/<(?:script|iframe|object|embed|video|audio|link|style)\b|\bon[a-z]+\s*=|\b(?:action|formaction|method)\s*=|\b(?:javascript|data):/i.test(cocoReading),'Unexpected CoCo markup');
 for(const file of ['coco-rail.svg','coco-household.svg','coco-records.svg']){
  const asset=fs.readFileSync(path.join(sourceRoot,'assets',file),'utf8');
  assert(/<svg\b/.test(asset)&&!/<(?:script|foreignObject|iframe|object|embed)\b|\bon[a-z]+\s*=|\b(?:href|src)\s*=|<!DOCTYPE|<!ENTITY/i.test(asset),'Unexpected active SVG content');
  write('assets/'+file,asset);
 }
 const cocoData=fs.readFileSync(path.join(sourceRoot,'data/qp-coco-2026-12-06.json'),'utf8');
 assert(JSON.parse(cocoData).schema==='qp.coco.research.v1');
 assert(!/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|sk-proj-[A-Za-z0-9]|ghp_[A-Za-z0-9]/.test(cocoData));
 write('v2/tools/coco-evidence.json',cocoData);
 write('v2/tools/coco-kos.js',cocoScript);
 write('v2/tools/coco-kos.css','.qp-coco-illustration{max-width:100%;height:auto;display:block;margin:1rem 0}.qp-coco-tool label{display:block;margin-top:.8rem}.qp-coco-tool input,.qp-coco-tool select{max-width:100%;font:inherit}.qp-coco-tool #result{white-space:pre-line;overflow-wrap:anywhere;margin:1rem 0}\n');
 write(cocoRoute.slice(1),'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Colorado Connector — Follow the Money | Q Pueblo</title><link rel="icon" href="/assets/pueblo-mark.webp"><link rel="stylesheet" href="/v2/site.css"><link rel="stylesheet" href="/v2/tools/coco-kos.css"></head><body><a class="skip" href="#main">Skip to content</a><header class="site"><div class="wrap nav-inner"><a class="brand" href="/">Q Pueblo</a><nav class="nav-links" aria-label="Main navigation"><a href="/">Home</a><a href="/v2/kos/money.html">Public money</a><a href="/v2/kos/ask.html">Ask Q</a></nav></div></header><main id="main" class="wrap story-shell qp-coco-tool">'+cocoReading+'<p>Browser-local educational calculations; no submission, live financial determination or official tax advice.</p></main><script defer src="/v2/tools/coco-kos.js"></script></body></html>');
 for(const slug of ['money','infrastructure','governance']){
  const route='v2/kos/'+slug+'.html',p=read(route);
  write(route,p.replace('</main>','<section class="qp-restored-product"><h2>Colorado Connector: test the rail tax figures</h2><p>Compare hypothetical January and July tax starts, household spending and opening dates. Legal authority and actual collections are not established.</p><p><a href="'+cocoRoute+'">Open the working rail tax calculator and research packet</a></p></section></main>'));
 }
 const cocoArchive=read('colorado-connector.html');
 write('colorado-connector.html',cocoArchive.replace('</main>','<section><h2>Interactive research edition</h2><p><a href="'+cocoRoute+'">Open the rail tax calculator and evidence packet</a></p></section></main>'));
 write('v2/tools/coco-restoration-receipt.v1.json',JSON.stringify({schema:'qp.coco.local-tool-restoration.v1',route:cocoRoute,sourceSha256:digest(cocoSource),scriptSha256:digest(cocoScript),evidenceSha256:digest(cocoData),boundary:'Local scenario tool; not an official tax determination or an independently verified current collection schedule.'},null,2)+'\n');

 write('v2/tools/enable-local-forms.js',"'use strict';for(const form of document.querySelectorAll('.qp-restored-tool form')){form.addEventListener('submit',e=>e.preventDefault());form.removeAttribute('inert');}\n");
 // December 9: explicitly allowlist the new self-contained public flyer scenario.
 const flyer='flyer-environment-calculator';
 const flyerHtml=fs.readFileSync(path.join(sourceRoot,flyer+'.html'),'utf8');
 const flyerJs=fs.readFileSync(path.join(sourceRoot,flyer+'.js'),'utf8');
 const flyerCss=fs.readFileSync(path.join(sourceRoot,flyer+'.css'),'utf8');
 assert(!/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB|eval|Function)\s*(?:\(|\.)|\.cookie\b|https?:\/\//.test(flyerJs),'Unexpected network or storage in flyer calculator');
 assert(!/\bon[a-z]+\s*=|\b(?:action|formaction|method)\s*=|<(?:iframe|object|embed)\b/i.test(flyerHtml),'Unexpected active flyer markup');
 write(flyer+'.html',flyerHtml.replace('href="'+flyer+'.css"','href="/v2/tools/'+flyer+'.css"').replace('src="'+flyer+'.js"','src="/v2/tools/'+flyer+'.js"').replace('Direct data center cooling water (L/kWh of IT electricity, optional)','Direct data center cooling water (L/kWh of the entered image-energy basis, optional)').replace('Leave blank if unknown. Enter zero only if verified. This is separate from water consumed in electricity production.','Use cooling intensity per IT kWh if image energy excludes facility overhead, or per facility kWh if image energy already includes it. Leave blank if the matching intensity is unknown. Enter zero only if verified. This is separate from electricity-related water.').replace('Direct cooling water = AI IT electricity in kWh × the entered cooling intensity.','Direct cooling water = image-energy input in kWh × cooling intensity with the same energy basis. Do not mix facility and IT denominators.'));
 write('v2/tools/'+flyer+'.js',flyerJs);
 write('v2/tools/'+flyer+'.css',flyerCss);
 for(const file of ['q-tools.html','v2/kos/ai.html','v2/kos/environment.html']){
  const page=read(file);
  const card='<section class="qp-restored-product"><h2>AI or traditional design?</h2><p>Compare electricity, estimated water and working time for the same flyer. Change the sliders and explore both outcomes.</p><p><a href="/'+flyer+'.html">Try the flyer environmental calculator</a></p></section>';
  write(file,page.replace('</main>',card+'</main>'));
 }
 write('v2/tools/flyer-restoration-receipt.v1.json',JSON.stringify({schema:'qp.flyer.local-tool.v1',route:'/'+flyer+'.html',sourceSha256:digest(flyerHtml),scriptSha256:digest(flyerJs),styleSha256:digest(flyerCss),boundary:'Browser-local operating-resource scenario, not full life-cycle assessment.'},null,2)+'\n');
 // Q-wide public-safe resource tool: explicit files only, no operational integration.
 const resourceRoot=path.join(sourceRoot,'..','rebuild','public-tools','task-resource-cost');
 const resourceRoute='/v2/tools/resource-cost.html';
 const resourceFiles={ 'index.html':'v2/tools/resource-cost.html','resource-cost.css':'v2/tools/resource-cost.css','task-resource-cost.js':'v2/tools/task-resource-cost.js','resource-cost-ui.js':'v2/tools/resource-cost-ui.js' };
 const resourceHashes={};
 for(const [from,to] of Object.entries(resourceFiles)){
  const body=fs.readFileSync(path.join(resourceRoot,from),'utf8');
  if(from.endsWith('.js'))assert(!/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB|eval|Function)\s*(?:\(|\.)|\.cookie\b/.test(body),'Unexpected operational behavior in resource tool');
  if(from.endsWith('.html'))assert(!/\bon[a-z]+\s*=|\b(?:action|formaction|method)\s*=|<(?:iframe|object|embed)\b/i.test(body),'Unexpected active resource markup');
  resourceHashes[to]=digest(body);write(to,body);
 }
 for(const file of ['q-tools.html','v2/kos/ai.html','v2/kos/environment.html','flyer-environment-calculator.html']){
  const page=read(file);
  const card='<section class="qp-restored-product"><h2>Compare the total cost of any task</h2><p>Try your own numbers for time, electricity, water, carbon, AI tokens, compute and money. Compare equivalent accepted results.</p><p><a href="'+resourceRoute+'">Open the resource and intelligence cost calculator</a></p></section>';
  assert(page.includes('</main>'));write(file,page.replace('</main>',card+'</main>'));
 }
 write('v2/tools/resource-cost-receipt.v1.json',JSON.stringify({schema:'qp.resource-cost.public-reference.v1',route:resourceRoute,files:resourceHashes,boundary:'Scenario-only, browser-local; no data collection or live AI. All values user-entered, not a complete life-cycle assessment.'},null,2)+'\n');
 const record={schema:'qp.restored-public-tools.v1',pages:receipt,calculatorForms:receipt.reduce((n,p)=>n+p.forms,0),boundary:'Original browser-local calculators only. No legacy runtime, live data or operational authority. No private files imported.'};
 write('v2/tools/restoration-receipt.v1.json',JSON.stringify(record,null,2)+'\n');
 console.log('Q_PUEBLO_RESTORED_TOOLS '+JSON.stringify({pages:receipt.length,calculatorForms:record.calculatorForms}));
 return record;
}
