// Presentation restoration only: stable destinations, evidence, section order and masthead are preserved.
import assert from 'node:assert/strict';
const restoredArtworkNames=['bessemer-creative','cultural-discovery','everyday-market','learn-play','connected-region','public-meeting','source-records','public-spending','public-contracts'];
const refreshedTiles={
 'questions answers':'refresh-questions',
 'whats happening now':'refresh-now',
 'public money finance':'refresh-public-finance',
 'governance accountability':'refresh-governance',
 'ecoasis':'refresh-ecoasis',
 'shared regional resources':'refresh-shared-resources',
 'economic heritage':'refresh-economic-heritage',
 'regional entities roles':'refresh-regional-roles'
};
export const artworkNames=[...restoredArtworkNames,...Object.values(refreshedTiles)];
const normalizeTileTitle=t=>t.replace(/&amp;|&#38;|&/gi,' ').replace(/&#39;|&apos;|[’']/g,'').replace(/<[^>]*>/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
export function applyRefreshedArt(html){
 const counts=new Map();
 const out=html.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g,anchor=>{
  if(!/class="[^"]*(?:subject-tile|qp-feature-tile)\b/.test(anchor))return anchor;
  const title=anchor.match(/<strong class="tile-title">([\s\S]*?)<\/strong>/)?.[1]??anchor.match(/<span class="qp-feature-label"><strong>([\s\S]*?)<\/strong>/)?.[1];
  if(!title)return anchor;
  const name=refreshedTiles[normalizeTileTitle(title)];if(!name)return anchor;
  const pattern=/<img\b[^>]*class="[^"]*\b(?:art|qp-research-picture)\b[^"]*"[^>]*>|<span class="[^"]*\b(?:art|qp-research-picture)\b[^"]*"[^>]*>(?:<svg\b[\s\S]*?<\/svg>)?<\/span>/;
  if(!pattern.test(anchor))throw Error('Missing artwork for '+title);
  counts.set(name,(counts.get(name)||0)+1);
  return anchor.replace(pattern,()=>newArt(name,anchor.includes('class="qp-feature-tile"')?'qp-research-picture qp-dedicated-art':'art qp-dedicated-art'));
 });
 for(const name of Object.values(refreshedTiles))assert.equal(counts.get(name),1,'Expected one corrected tile: '+name);
 return out;
}

const artPath=n=>'/assets/story-tiles/qp-'+n+'.webp';
const newArt=(name,classes)=>'<img class="'+classes+'" src="'+artPath(name)+'" width="384" height="384" alt="" loading="lazy" decoding="async" title="Illustrative Pueblo-inspired scene; not a documentary photograph.">';
const replaceExact=(html,pattern,callback)=>{let count=0;const out=html.replace(pattern,(...a)=>{count++;return callback(...a)});assert.equal(count,1,'Expected a single restoration slot: '+pattern);return out;};
const questionBySection={
 'airport-veto-briefing-20261130':['Pueblo airport leases','What do the leases and public costs mean?'],
 'County financial recovery research':['County financial recovery','What could recovery look like?'],
 'semantic-learning':['Compare information','Why can the same number mean different things?'],
 'economic-heritage':['Economic heritage','How did investment shape Pueblo?'],
 'contracts-public-assets':['Contracts & public assets','What does Pueblo own, promise and pay for?']
};
export function restoreHomepageTiles(html){
 const order=['resident-needs','budget-focus','regional-priorities','regional-resilience','ai-future','explore'].map(id=>html.indexOf('id="'+id+'"'));
 assert(order.every((n,i)=>n>=0&&(!i||n>order[i-1])),'Resident-first sequence changed');
 // Assign artwork by actual destination/placement, never by random replacement or visual resemblance.
 html=replaceExact(html,/<img class="art" src="\/v2\/cultural-atlas-art\.svg"[^>]*>/,()=>newArt('cultural-discovery','art'));
 html=replaceExact(html,/<img class="art" src="\/assets\/local-story-art\/economic-downtown\.webp"[^>]*>/,()=>newArt('bessemer-creative','art'));
 const replacements={'entry-9':'everyday-market','entry-11':'learn-play','entry-1':'connected-region','report-10':'public-meeting','report-13':'source-records','report-18':'public-spending'};
 for(const [cell,name] of Object.entries(replacements)){
  const re=new RegExp('<span class="([^"]*qp-original-scene[^"]*)" data-qp-scene="'+cell+'" aria-hidden="true"></span>');
  html=replaceExact(html,re,(_,classes)=>newArt(name,classes.replace(' qp-original-scene','')+' qp-dedicated-art'));
 }
 // Actual feature entrances are links covering the entire artwork. Keep the existing optional research links.
 let features=0;
 html=html.replace(/(<section class="section wrap qp-research-feature[^"]*"[^>]*>)<div class="qp-research-layout">([\s\S]*?)<div class="qp-research-copy">([\s\S]*?)<\/div><\/div>/g,(_,open,art,copy)=>{
  const key=Object.keys(questionBySection).find(k=>open.includes(k));assert(key,'Unmapped research feature');
  const [title,question]=questionBySection[key];features++;
  if(key==='contracts-public-assets')art=newArt('public-contracts','qp-research-picture qp-dedicated-art');
  const heading=copy.match(/<h2([^>]*)>[\s\S]*?<a href="([^"]+)"[^>]*>[\s\S]*?<\/a>[\s\S]*?<\/h2>/);
  assert(heading,'Research entrance destination missing: '+key);
  const safeTitle=title.replace(/&/g,'&amp;');
  const more=copy.replace(heading[0],'').trim();
  return open+'<div class="qp-research-layout qp-restored-feature"><h2'+heading[1]+'><a class="qp-feature-tile" href="'+heading[2]+'">'+art+'<span class="qp-feature-label"><strong>'+safeTitle+'</strong><span>'+question+'</span></span></a></h2><div class="qp-research-copy">'+(more?'<details class="qp-feature-related"><summary>About this research &amp; related links</summary>'+more+'</details>':'')+'</div></div>';
 });
 assert.equal(features,5,'Restore every original research entrance');
 // Visual tools use the same tile proportions and retain their informative fallback diagrams.
 html=html.replace(/<a href="(\/v2\/visuals\.html#visual-[^"]+)">(<span class="qp-visual-art-slot"[\s\S]*?<\/span>)(<strong>[\s\S]*?<\/strong>)(<span>[\s\S]*?<\/span>)<\/a>/g,(_,href,art,title,desc)=>'<a class="qp-restored-visual-tile" href="'+href+'">'+art+'<span class="qp-feature-label">'+title+desc+'</span></a>');
 assert.equal((html.match(/class="qp-restored-visual-tile"/g)||[]).length,4,'Restore all visual entrances');
 // Avoid old support-card grid rules and thumbnail sizing.
 html=html.replaceAll('class="support-card qp-discovery-card"','class="qp-discovery-card"');
 // Legacy art is isolated to one source cell. The inner SVG clips the selected cell at every aspect ratio.
 // Do not mistake different cells for wholly original illustrations; remaining legacy art needs replacement.
 html=html.replace(/<span class="([^"]*qp-original-scene[^"]*)" data-qp-scene="(entry|report)-(\d+)" aria-hidden="true"><\/span>/g,(_,classes,kind,raw)=>{
  const n=Number(raw),columns=kind==='entry'?4:5,rows=kind==='entry'?3:4,w=1200+(kind==='report'?300:0),h=kind==='entry'?372:584;
  assert(n>=0&&n<columns*rows,'Invalid artwork cell');
  const cw=w/columns,ch=h/rows,x=(n%columns)*cw,y=Math.floor(n/columns)*ch;
  const src='/assets/pueblo-'+kind+'-art.webp';
  return '<span class="'+classes+' qp-isolated-scene" data-qp-scene="'+kind+'-'+n+'" aria-hidden="true"><svg class="qp-scene-crop" xmlns="http://www.w3.org/2000/svg" viewBox="'+(x+1)+' '+(y+1)+' '+(cw-2)+' '+(ch-2)+'" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true"><image href="'+src+'" width="'+w+'" height="'+h+'" preserveAspectRatio="none"/></svg></span>';
 });
 // Every newly generated image appears once on this canonical homepage; root and v2 are the same page.
 for(const name of restoredArtworkNames)assert.equal(html.split(artPath(name)).length,2,'Unique new artwork placement: '+name);
 return applyRefreshedArt(html);
}
