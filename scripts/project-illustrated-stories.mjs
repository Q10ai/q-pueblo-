// Presentation only: reuse the approved conceptual Q Pueblo artwork.
import fs from 'node:fs';
import path from 'node:path';
const subjects={now:'elections',governance:'government',ai:'future',energy:'utility-rates',money:'budgets',water:'water-energy',help:'community-action',economy:'economy',housing:'housing',healthcare:'healthcare',social:'winter-housing',education:'education-health',safety:'safety',law:'legal-accountability',infrastructure:'transport',agriculture:'agriculture',environment:'wildfire-recovery','state-federal':'state-federal',recreation:'learning',culture:'heritage',history:'industrial-investment',places:'passenger-rail',media:'research-tools',solutions:'twin','ai-rights':'surveillance',kos:'research-tools'};
const viewArts=['transport','research-tools','transport','water-energy','housing','government','water-energy','water-energy','learning','transport','wildfire-recovery','research-tools','education-health','future'];
const presets={all:'twin',streets:'transport',nature:'water-energy',water:'water-energy',land:'housing',services:'community-action',compare:'twin'};
const games=[['weather','Severe weather','A storm disrupts a fictional town. How will you help?','safety'],['utility','Utility outage','Services stop working. Choose what to keep running.','utility-rates'],['economic','Economic shock','Resources are tight. Decide what to protect.','economy'],['health','Public health disruption','More people need help. Balance immediate and later needs.','healthcare'],['digital','Digital service interruption','Digital services fail. Plan how to keep people connected.','future']];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const art=(name,cls='qp-story-picture')=>'<img class="'+cls+'" src="/assets/subject-icons/'+name+'.webp" width="192" height="192" loading="lazy" decoding="async" alt="">';
function theme(route,heading=''){
 const slug=route.match(/^v2\/kos\/([^/]+)\.html$/)?.[1];
 if(slug&&subjects[slug])return subjects[slug];
 const s=(route+' '+heading).toLowerCase();
 for(const [re,a] of [[/atlas|map|twin|simulation|sandbox|game/,'twin'],[/budget|fiscal|finance|tax|spending|money/,'budgets'],[/water|river|flood|drought/,'water-energy'],[/airport|transport|rail|road/,'transport'],[/indigenous|heritage|histor|museum|culture|archive/,'heritage'],[/industrial|steel|manufactur|falcon|production/,'industrial-investment'],[/health|medicaid|hospital/,'healthcare'],[/school|education|learning/,'education-health'],[/housing|property|neighborhood/,'housing'],[/wildfire|aspen|resilience|disaster/,'wildfire-recovery'],[/legal|jail|court|contract/,'legal-accountability'],[/police|crime|safety/,'safety'],[/government|governance|election|council/,'government'],[/privacy|surveillance|rights/,'surveillance'],[/technology|digital|artificial.intelligence|ai-/,'future'],[/econom|business|pedco|investment/,'economy'],[/utility|energy|power/,'utility-rates'],[/farm|agricultur/,'agriculture'],[/community|help|benefit/,'community-action']])if(re.test(s))return a;
 return 'research-tools';
}
function subTheme(route,heading){return theme('',heading)==='research-tools'?theme(route):theme('',heading);}
// Put reading before optional search controls. The question page is a utility, not an article.
export function compressReading(html,route){
 if(route==='v2/kos/ask.html'){
  const form=html.match(/<form id="ask-kos-form"[\s\S]*?<\/form>/)?.[0];
  const h=html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/)?.[0];
  if(!form||!h)throw Error('Missing question-page compression anchors');
  const start=html.indexOf(h),end=html.indexOf(form)+form.length;
  const before=html.slice(start+h.length,html.indexOf(form));
  const help=before.match(/<details class="qp-question-help">[\s\S]*?<\/details>/)?.[0]||'';
  const extras=before.replace(help,'');
  html=html.slice(0,start)+h+'<p class="qp-welcome">Curious about Pueblo? Find local stories, answers and the records behind them.</p>'+form+help+'<p class="micro">From dated public research, not a live news feed. Please avoid private details.</p>'+html.slice(end);
  html=html.replace(/<section id="qified"([\s\S]*?)<\/section>/,(_,body)=>'<details class="qp-optional-products" id="qp-optional-products"><summary>Make a report, learning guide or download</summary><section id="qified"'+body+'</section></details>');
  html=html.replace('</main>','<details class="qp-optional-products"><summary>About our research and related resources</summary>'+extras+'</details></main>');
  return html.replace(/<p class="eyebrow">Q Pueblo · RRR[^<]*<\/p>/,'').replace('Need help? Choose a suggested question','Suggested questions');
 }
 const forms=[...html.matchAll(/<form class="qp-followup-form"[^>]*>[\s\S]*?<\/form>/g)];
 if(!forms.length)return html;
 const helps=[...html.matchAll(/<details class="qp-question-help">[\s\S]*?<\/details>/g)];
 for(const m of [...forms,...helps])html=html.replace(m[0],'');
 return html.replace('</main>','<details class="qp-reading-question"><summary>Ask a question about this story</summary>'+forms[0][0]+(helps[0]?.[0]||'')+'</details></main>');
}
// Reading cards are paragraphs, not a second illustrated navigation layer.
export function editorialReadings(html,route){return html;}
export function illustratedPage(html,route){
 if(html.includes('data-qp-illustrated-story')||!/<main\b/i.test(html)||!/<h1\b/i.test(html))return {html,heroes:0,subcategories:0};
 let heroes=0,subcategories=0;
 const usedArt=new Set();
 // Keep heading text, IDs, anchors and reading order intact. Art is illustrative, not evidence.
 html=html.replace(/(<main\b[^>]*>[\s\S]*?)(<h1\b[^>]*>[\s\S]*?<\/h1>)/i,(_,start,heading)=>{
  const image=theme(route,heading);usedArt.add(image);heroes++;return start+'<div class="qp-story-hero" data-qp-illustrated-story="true">'+art(image)+'<div class="qp-story-heading">'+heading+'<span class="qp-art-note">Concept illustration</span></div></div>';
 });
 html=html.replace(/(<article\b[^>]*class="kos-topic-panel"[^>]*>)(<h3\b[^>]*>[\s\S]*?<\/h3>)/g,(_,open,h)=>{
  subcategories++;const image=subTheme(route,h),fresh=!usedArt.has(image);usedArt.add(image);return open+'<div class="qp-story-subhead'+(fresh?'':' qp-text-subhead')+'">'+(fresh?art(image):'')+'<div>'+h+'</div></div>';
 });
 if(/^v2\/kos\/[^/]+\.html$/.test(route)&&subjects[route.split('/').at(-1).slice(0,-5)]){
  html=html.replace('Extended information by subcategory','Explore the stories by topic');
 }
 if(route==='v2/kos/index.html'){
  html=html.replace('<ol class="kos-directory">','<ol class="kos-directory qp-illustrated-directory">');
  let count=0;
  html=html.replace(/<li><a href="\/v2\/kos\/([a-z0-9-]+)\.html">([^<]+)<\/a><p>([^<]+)<\/p><\/li>/g,(_,slug,title,question)=>{
   if(!Object.hasOwn(subjects,slug))throw Error('Unmapped illustrated directory subject '+slug);
   count++;
   return '<li><a class="qp-directory-tile" href="/v2/kos/'+slug+'.html">'+art(subjects[slug],'art')+'<span class="tile-body"><strong class="tile-title">'+title+'</strong><span class="tile-question">'+question+'</span></span></a></li>';
  });
  if(count!==26)throw Error('Illustrated subject directory must retain all 26 links; got '+count);
 }
 if(route==='v2/maps.html'){
  // One artwork crop per control; no skipped or duplicated previews.
  const preview=index=>'<span class="qp-atlas-preview" data-atlas-art="'+index+'" aria-hidden="true"></span>';
  let n=0;html=html.replace(/(<a class="qp-atlas-view"[^>]*>)/g,(_,a)=>a+preview(n++));
  if(n!==14)throw Error('Expected 14 Atlas map entrances');
  const practice={all:14,streets:15,nature:16,land:17,services:18,compare:19};
  html=html.replace(/(<button type="button" data-studio-preset="([^"]+)"[^>]*>)/g,(_,a,id)=>{if(id==='water')return a+art(presets[id],'qp-mode-art');if(!Object.hasOwn(practice,id))throw Error('Unknown Atlas practice view '+id);return a+preview(practice[id]);});
  html=html.replace('Maps may have different dates,','Tile previews are concept illustrations, not measured map layers. Maps may have different dates,');
  html=html.replace(/(<section class="qp-visual-card atlas-studio" id="atlas-studio">)/,(_,a)=>a+'<p class="qp-tool-intro"><strong>See how a map tells a story.</strong> Choose a view, see what changes, then explore individual layers if you want.</p>');
  html=html.replace(/(<section class="qp-visual-card" id="atlas-sandbox">)/,(_,a)=>a+'<p class="qp-tool-intro"><strong>Imagine you are helping a fictional town.</strong> You have only 12 tokens. Which services will you protect first?</p>');
  html=html.replace('<label for="sandbox-scenario">Choose a fictional disruption</label>','<h3>1. Choose your story</h3><div class="qp-game-scenarios">'+games.map(([id,title,desc,image],index)=>'<button type="button" data-sandbox-choice="'+id+'" aria-pressed="'+(id==='weather')+'">'+preview(20+index)+'<strong>'+esc(title)+'</strong><span>'+esc(desc)+'</span></button>').join('')+'</div><label for="sandbox-scenario">Or choose from the menu</label>');
  html=html.replace('<fieldset><legend>Allocate up to 12 whole tokens</legend>','<h3>2. Make your choices</h3><fieldset><legend>Allocate up to 12 whole tokens</legend>').replace('<p id="sandbox-status"','<h3>3. See what happened</h3><p id="sandbox-status"').replace('<details><summary>How the model works</summary>','<h3>4. What can we learn?</h3><p>Try moving tokens between services. Look for tradeoffs: helping one service may leave fewer tokens for another. These are practice results, not real forecasts.</p><details><summary>How the model works</summary>');
 }
 html=editorialReadings(html,route);
 return {html,heroes,subcategories};
}
export function projectIllustratedStories({stageRoot,read,write}){
 const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):e.isFile()&&e.name.endsWith('.html')?[path.relative(stageRoot,path.join(dir,e.name)).replaceAll(path.sep,'/')]:[]);
 const routes=[];let heroes=0,subcategories=0;
 for(const route of walk(stageRoot)){
  if(['index.html','v2/index.html','404.html'].includes(route))continue;
  const before=read(route);
  // Only pages using the shared Q Pueblo stylesheet; preserve independent viewers and documents.
  if(!before.includes('/v2/site.css'))continue;
  const r=route==='v2/kos/ask.html'?{html:before,heroes:0,subcategories:0}:illustratedPage(before,route);const compact=compressReading(r.html,route);if(compact!==before){write(route,compact);routes.push(route);heroes+=r.heroes;subcategories+=r.subcategories;}
 }
 write('v2/research/illustrated-story-receipt.v1.json',JSON.stringify({schema:'qp.illustrated-story.v1',heroes,subcategories,routes,art:'Existing conceptual Q Pueblo illustrations; no documentary claim',scope:'Presentation only; source texts, facts, links, model logic and edition IDs retained'},null,2)+'\n');
 console.log('Q_PUEBLO_ILLUSTRATED_STORIES '+JSON.stringify({heroes,subcategories}));
}
