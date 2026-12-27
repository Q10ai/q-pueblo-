// Story-first public projection. Authored evidence stays intact; a summary never upgrades evidence status.
import fs from 'node:fs';
import path from 'node:path';
import {foldHistoricalNotes} from './project-answer-delivery.mjs';
import {financialStoryFor} from './project-financial-story.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const jailRoute='/v2/research/municipal-jail-2026-11-24.html';
const jailBaseline='<section class="qp-knowledge-reading qp-evidence-baseline" id="qp-jail-baseline"><h2>What the available numbers tell us</h2><p><strong>Evidence supplement · November 28, 2026.</strong> Pueblo is considering whether access to detention for municipal offenses will reduce repeat harm without diverting resources from other services. The November 24 report describes postponement to January 25, 2027. This is a reported decision date, not proof of a signed agreement. The following historical indicators and scenarios are different from observed results of the proposed agreement.</p><table class="qp-scenario-table"><thead><tr><th scope="col">Question</th><th scope="col">Available evidence</th></tr></thead><tbody><tr><th scope="row">What is happening with crime?</th><td>City police reported 2025 Part One crime down 5% from 2024 in its January 7, 2026 release. Aggravated assaults increased from 827 to 857; robberies decreased from 238 to 161. These are police-reported citywide indicators, not repeat municipal offense outcomes.</td></tr><tr><th scope="row">How much detention capacity is available?</th><td>County sheriff historical average daily population: 749 in 2017, 721 in 2018, 661 in 2019 and 482 in 2020. These predate the new 672-design-bed facility. Current staffed municipal capacity and actual occupied bed-days are not established.</td></tr><tr><th scope="row">What would the city pay?</th><td>Illustrative: 30 beds at 70% use = 7,665 occupied days. At $77.16 per paid day the annual boarding scenario is $591,431.40; fixed billing for all 10,950 reserved days is $844,902. These are not actual invoices or approved rates.</td></tr><tr><th scope="row">What happens after arrest or referral?</th><td>The earlier city self-report records 659 SOS and 1,840 CIT calls in 2025. Calls are not unique people, accepted referrals, housing retention or reduced victimization. No comparable post-agreement outcomes are established.</td></tr><tr><th scope="row">What remains unknown?</th><td>Actual repeat victimization, unique defendants, counsel timing, referral acceptance, housing retention, county marginal costs and adverse events for the proposed agreement remain unverified. Missing data are not zero and not proof of harm or benefit.</td></tr></tbody></table><p>Sources: <a href="https://www.pueblo.us/m/NewsFlash/Home/Detail/4910">City police annual crime release (January 7, 2026)</a> · <a href="https://pueblosheriff.com/31/Detention-Center">Sheriff historical detention population</a> · <a href="https://www.pueblo.us/DocumentCenter/View/31157/State-of-the-City-2026?bidId=">City 2026 self-report (previously indexed SOS/CIT baseline)</a> · <a href="'+jailRoute+'">Full November 24 cost and decision analysis</a>.</p><p>Q Pueblo has not obtained the executed contract, current program-level outcome records or cost allocation. The outstanding acquisition work belongs to Q Pueblo; residents do not need to complete a checklist.</p></section>';
export function storyAbstract(p){return '<section class="qp-story-abstract" aria-label="Research abstract"><h2>The story in brief</h2><p class="qp-story-summary">'+esc(p.abstract)+'</p><p><a href="#qp-complete-research">Read the full story</a></p><details class="qp-reading-depth"><summary>Research date and download</summary><p class="micro">Research edition: '+esc(p.edition)+' · '+esc(p.status)+'</p><p><a href="'+esc(p.download)+'" download>Download the authored paper</a></p></details></section>';}
export function projectStoryPage(html,route,paper){
 if(!html.includes('</main>'))return {html,mode:'none'};
 // Authored reader-first pages already supply their abstract and canonical full-reading anchor.
 if(html.includes('data-canonical-reading="true"')&&html.includes('id="qp-complete-research"'))return {html,mode:'existing-canonical-reading'};
 const h=html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/i)?.[0];if(!h)return {html,mode:'none'};
 const form=html.match(/<form class="qp-followup-form"[^>]*>[\s\S]*?<\/form><details class="qp-question-help">[\s\S]*?<\/details>/)?.[0]||'';
 const guidance=form?'<details class="qp-reader-more qp-reading-question"><summary>Ask a follow-up question</summary>'+form.replace(/(<form[\s\S]*?<\/form>)(<details[\s\S]*?<\/details>)/,'$2$1')+'</details>':'';
 const existing=html.match(/<section\b[^>]*>\s*<h2[^>]*>Abstract<\/h2>[\s\S]*?<\/section>/i)?.[0];
 let mode='none';
 const subject=html.match(/<section class="qp-topic-answer"[^>]*>[\s\S]*?<\/section>/)?.[0];
 if(subject&&/^v2\/kos\/[a-z0-9-]+\.html$/.test(route)){
  if(form)html=html.replace(form,'');
  html=html.replace(subject,()=>subject.replace('<h2>In brief</h2>','<h2>The story so far</h2>'));
  if(guidance)html=html.replace('</main>',()=>guidance+'</main>');
  mode='subject-abstract';
 }else if(existing||paper||route==='municipal-jail-community-safety.html'||html.includes('id="qp-available-findings"')||html.includes('id="qp-city-budget-findings"')){
  if(form)html=html.replace(form,'');
  if(existing){html=html.replace(existing,()=>existing.replace('<section ','<section data-story-abstract="true" '));if(guidance)html=html.replace('</main>',()=>guidance+'</main>');mode='existing-abstract';}
  else if(paper){
   // When a plain source paragraph already contains precisely the registered abstract, promote it once.
   // Only exact unlinked text is moved; preserve separate findings, inline citations, and IDs.
   const abstractParagraph=[...html.matchAll(/<p(?: class="story-intro")?>([^<>]+)<\/p>/g)].find(m=>m[1]===esc(paper.abstract));
   if(abstractParagraph&&!html.includes('id="qp-complete-research"')){
    html=html.replace(abstractParagraph[0],'');
    mode='authored-abstract-promoted';
   }else mode='authored-abstract';
   html=html.replace(h,()=>h+storyAbstract(paper)+(html.includes('id="qp-complete-research"')?'':'<div id="qp-complete-research" class="qp-story-start"><h2>Full story</h2></div>'));
   if(guidance)html=html.replace('</main>',()=>guidance+'</main>');
  }
  else if(route==='municipal-jail-community-safety.html'){
   html=html.replace(h,()=>h+'<section class="qp-story-abstract"><h2>Abstract</h2><p>The proposed municipal jail agreement connects public safety, court access, detention staffing, public spending and treatment. The November 19 paper is historical; the November 24 amendment reports postponement and competing rates. At 30 beds the reported $77.16 and $83.47 daily rates imply $844,902 and $913,996.50 annually at full use. Neither rate is an adopted contract here. The question is whether any option reduces repeat harm while protecting rights and controlling real regional costs.</p><p><a href="'+jailRoute+'">Read the complete updated investigation and cost model</a></p></section>'+jailBaseline+guidance);
   html=foldHistoricalNotes(html).replace('Earlier edition and research notes (historical)','Read the original 40-section paper and historical research notes').replace('0 of 10 selected.','Historical checklist state at the time of publication; no active checklist or submission.');mode='jail-abstract';
  }else{
   const f=html.match(/<section class="qp-knowledge-reading" id="qp-(?:available-findings|city-budget-findings)">[\s\S]*?<\/section>/)?.[0];
   if(f){if(guidance)html=html.replace('</main>',()=>guidance+'</main>');mode='available-findings';}
  }
 }else if(form){html=html.replace(form,'').replace('</main>',()=>guidance+'</main>');mode='guided-only';}
 if(route===jailRoute.slice(1)){html=html.replace('<section id="municipal-jail-update"',()=>jailBaseline+'<section id="municipal-jail-update"');}
 // Translate exact technical phrases for public reading, without changing the underlying authored downloads.
 if(route==='v2/research/regional-information-infrastructure.html'){
  html=html.replace('4. Comparative LL','4. What other communities have learned').replace('7. LEAP and implementation options','7. Practical options for Pueblo').replace('8. EE/EH and evaluation design','8. What better information could save');
  html=html.replace(/(<section class="qp-v3-section" id="section-9">)<h2>9\. Q family inheritance and safety<\/h2>([\s\S]*?)<\/section>/,(_,start,body)=>start+'<h2>9. How Pueblo can preserve reliable information</h2><p>People should be able to see where a finding came from, when it was last checked, how it changed and which questions are still open. The same research method can help other communities, but Pueblo’s local conclusions cannot simply be copied to them. Human review, corrections and the ability to reverse a decision remain essential.</p><details class="qp-story-archive"><summary>Technical appendix — methods, evidence records and safety</summary>'+body+'</details></section>');
  html=html.replace('Conduct a local source inventory and stratified coverage audit; benchmark the six case families; compare energy, cost, and human benefit; publish amendments rather than overwrite.','Q Pueblo’s remaining research includes an inventory of local sources, a coverage audit, comparison of the six case families, and measurement of cost, energy and human benefit. These are not completed findings. Future results will be added as dated amendments rather than replacing earlier evidence.');
 }
 const financial=financialStoryFor(route);
 if(financial){const anchor=html.includes('id="qp-available-findings"')?'<section class="qp-knowledge-reading" id="qp-available-findings"':html.includes('id="qp-city-budget-findings"')?'<section class="qp-knowledge-reading" id="qp-city-budget-findings"':null;if(anchor&&route!=='year-end-06-city-budget.html')html=html.replace(anchor,()=>financial+anchor);else if(route==='v2/research/county-budget-recovery-2026.html'){const a=html.match(/<section\b[^>]*>\s*<h2[^>]*>Abstract<\/h2>[\s\S]*?<\/section>/)?.[0];if(a)html=html.replace(a,()=>a+financial);else html=html.replace(h,()=>h+financial);}else if(route==='v2/kos/money.html'){html=html.replace('<section id="scope">',()=>financial+'<section id="scope">');}else html=html.replace(h,()=>h+financial);if(mode==='none')mode='financial-crosswalk';}
 return {html,mode};
}
// Render the dated announcement supplement from its canonical evidence record; keep prior editions intact.
function projectJailAnnouncement({stageRoot,read,write,sourceRoot}){
 const record=JSON.parse(fs.readFileSync(path.join(sourceRoot,'data/qp-municipal-jail-2026-11-24-amendment.json'),'utf8'));
 const a=record.cityAnnouncementAmendment;if(!a)return [];
 const sources=record.sources.filter(s=>a.sourceIds.includes(s.id));
 const dollars=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);
 const section='<section class="qp-knowledge-reading" id="qp-jail-announcement-2026-11-30"><h2>November 30 evidence amendment — city announcement and next decision</h2><p><strong>'+esc(a.abstract)+'</strong></p>'+a.claims.map(([label,claim])=>'<p><strong>'+esc(label)+':</strong> '+esc(claim)+'</p>').join('')+'<h3>Illustrative annual payment for 20 additional beds</h3><p>Reported $77.16 rate, occupied-day assumption, 365 days. Not an approved rate or actual invoice.</p><table class="qp-scenario-table"><thead><tr><th scope="col">Occupancy</th><th scope="col">Occupied days</th><th scope="col">Housing payments</th></tr></thead><tbody>'+a.model.rows.map(x=>'<tr><th scope="row">'+x.occupancyPercent+'%</th><td>'+x.additionalBedDays.toLocaleString('en-US')+'</td><td>'+dollars(x.additionalHousingPayments)+'</td></tr>').join('')+'</tbody></table><p>At full use, 30 beds would cost '+dollars(a.model.full30Beds)+'; compared with 10 beds at the reported $45 prior rate, the modeled difference is '+dollars(a.model.full30LessPrior10)+'. '+esc(a.model.scope)+'</p><h3>Decision and evaluation</h3><p>'+esc(a.decisionGate)+'</p><p>'+esc(a.evaluation)+'</p><h3>Sources and evidence boundaries</h3><ul>'+sources.map(s=>'<li><a href="'+esc(s.url)+'">'+esc(s.title)+'</a> — '+esc(s.boundary)+'</li>').join('')+'</ul></section>';
 const routes=['municipal-jail-community-safety.html',jailRoute.slice(1)].filter(route=>fs.existsSync(path.join(stageRoot,route)));
 for(const route of routes){const html=read(route);const h=html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/i)?.[0];if(!h||html.includes('id="qp-jail-announcement-2026-11-30"'))continue;const anchor=html.includes('<section id="municipal-jail-update"')?'<section id="municipal-jail-update"':html.includes('<section class="qp-knowledge-reading qp-evidence-baseline"')?'<section class="qp-knowledge-reading qp-evidence-baseline"':null;write(route,anchor?html.replace(anchor,()=>section+anchor):html.replace(h,()=>h+section));}
 const download='v2/research/municipal-jail-2026-11-24.txt';
 if(fs.existsSync(path.join(stageRoot,download))){const old=read(download);if(!old.includes('## November 30 evidence amendment v1.4.0'))write(download,old+'\n\n## November 30 evidence amendment v1.4.0\n\n'+a.abstract+'\n\n'+a.claims.map(([label,claim])=>'- '+label+': '+claim).join('\n')+'\n\n### Additional-bed cost scenarios\n'+a.model.rows.map(x=>'- '+x.occupancyPercent+'%: '+dollars(x.additionalHousingPayments)).join('\n')+'\n\n'+a.model.scope+'\n\n'+a.decisionGate+'\n\n'+a.evaluation+'\n\n### Sources\n'+sources.map(s=>'- '+s.title+': '+s.url+' — '+s.boundary).join('\n')+'\n');}
 const link='<p class="hint"><a href="'+jailRoute+'#qp-jail-announcement-2026-11-30">Municipal jail agreement: November 30 evidence, staffing and regional cost update</a></p>';
 for(const route of ['v2/council-watch-2026-11-23.html','v2/research/county-budget-recovery-2026.html','v2/kos/safety.html','v2/kos/money.html','v2/kos/governance.html','v2/kos/healthcare.html']){if(!fs.existsSync(path.join(stageRoot,route)))continue;const html=read(route);if(!html.includes('#qp-jail-announcement-2026-11-30')){const h=html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/i)?.[0];if(h)write(route,html.replace(h,()=>h+link));}}
 return routes;
}
// Recover the earlier Q-family educational method, without modifying the authored paper or adding a new navigation layer.
export function projectLearningContinuity({read,write}){
 const route='v2/research/civic-learning-empowerment-2026.html',ask='v2/kos/ask.html';
 const page=read(route),entry=read(ask);
 if(page.includes('id="learning-publication-convergence"'))throw Error('Duplicate inherited learning method');
 const appendix='<section id="learning-publication-convergence"><h2>From learning to verified results</h2><p>Good research is not measured by how many drafts we produce. It matters whether people can use the results, check the evidence and finish the work. Keep discoveries without starting every new idea at once.</p><p>Imagine ten tasks arrive each day for 30 days, and four can be finished daily. Of 300 tasks, 120 finish and 180 remain. Starting everything creates a peak of 184 active tasks before daily work is completed. Limiting active work to eight still completes 120 tasks, but leaves 176 waiting in the capture queue and four active. This is a simplified example, not a measured improvement in productivity.</p><p>Capture the question, check existing work, choose a useful result, finish a manageable amount, verify the evidence, and preserve what remains. Give priority to urgent needs and work that unlocks other work. A published article is not the same as an implemented public decision. Reuse proven methods without sharing private records.</p><details class="reading-detail"><summary>Research foundations and method history</summary><p>Inherited educational proposal, November 25, 2026, v0.1.0. The example assumes equal tasks and deterministic daily service; Little’s queueing relation concerns stable averages. Productivity studies vary by task and conditions. This is not an independently validated operating service.</p><p><a href="https://doi.org/10.1287/opre.9.3.383">Little’s queueing relation</a> · <a href="https://arxiv.org/abs/2507.09089">METR developer experiment</a> · <a href="https://doi.org/10.1038/sdata.2016.18">FAIR data principles</a> · <a href="https://www.w3.org/TR/prov-overview/">W3C provenance</a></p></details></section>';
 if(!page.includes('</main>')||!entry.includes('Read the full empowerment research paper</a>.'))throw Error('Missing inherited learning route');
 write(route,page.replace('</main>',()=>appendix+'</main>'));
 write(ask,entry.replace('Read the full empowerment research paper</a>.','Read the full empowerment research paper</a>. <a href="/v2/research/civic-learning-empowerment-2026.html#learning-publication-convergence">How learning becomes a finished, verified result</a>.'));
 return route;
}
export function projectStoryPresentation({stageRoot,read,write,sourceRoot=path.resolve(path.dirname(new URL(import.meta.url).pathname),'../public')}){
 const catalog=JSON.parse(read('v2/research-papers.v1.json')).papers||[];
 const byRoute=new Map(catalog.filter(p=>p.url&&p.abstract&&p.download).map(p=>[p.url.slice(1),p]));
 const routes={};const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):e.isFile()&&e.name.endsWith('.html')?[path.relative(stageRoot,path.join(dir,e.name)).replaceAll(path.sep,'/')]:[]);
 for(const route of walk(stageRoot)){if(['index.html','v2/index.html','v2/kos/ask.html','v2/record.html','404.html'].includes(route))continue;
 const {html,mode}=projectStoryPage(read(route),route,byRoute.get(route));if(mode!=='none'){write(route,html);routes[route]=mode;}}
 const jailAmendmentRoutes=projectJailAnnouncement({stageRoot,read,write,sourceRoot});
 const learningContinuityRoute=projectLearningContinuity({read,write});
 const counts={};for(const mode of Object.values(routes))counts[mode]=(counts[mode]||0)+1;
 write('v2/research/story-presentation-receipt.v1.json',JSON.stringify({schema:'qp.story-presentation.v1',counts,routes,jailAmendmentRoutes,learningContinuityRoute,scope:'Existing authored abstracts or dated findings before guided questions; original evidence and technical archives preserved. No synthetic factual abstracts for unmapped records. Jail baseline supplement includes dated source evidence and explicitly modeled values.'},null,2)+'\n');
 console.log('Q_PUEBLO_STORY_PRESENTATION '+JSON.stringify(counts));
}
