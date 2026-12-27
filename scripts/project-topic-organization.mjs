// Presentation-only organization of existing public subjects and research.
import assert from 'node:assert/strict';
const escape=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const cards=html=>[...html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].map(x=>x[0]);
const href=a=>a.match(/^<a\b[^>]*\bhref="([^"]+)"/)?.[1];
function section(html,key){
 const matches=[...html.matchAll(/<section\b[^>]*>/g)].filter(m=>m[0].includes(key));
 assert.equal(matches.length,1,'Unique section '+key);
 const start=matches[0].index,tags=/<\/?section\b[^>]*>/g;tags.lastIndex=start;let depth=0,end=-1;
 for(let m;m=tags.exec(html);){depth+=m[0].startsWith('</')?-1:1;if(!depth){end=tags.lastIndex;break;}}
 assert(end>start,'Balanced section '+key);return html.slice(start,end);
}
function grid(html,cls,transform){
 const match=[...html.matchAll(/<div\b[^>]*>/g)].find(m=>m[0].includes('class="'+cls+'"')||m[0].includes('class="'+cls+' '));
 assert(match,'Grid '+cls);
 const start=match.index+match[0].length,tags=/<\/?div\b[^>]*>/g;tags.lastIndex=start;let depth=1,end=-1;
 for(let m;m=tags.exec(html);){depth+=m[0].startsWith('</')?-1:1;if(!depth){end=m.index;break;}}
 assert(end>=start,'Balanced grid '+cls);return html.slice(0,start)+transform(html.slice(start,end))+html.slice(end);
}
const subjects=['governance','money','infrastructure','water','agriculture','environment','law','state-federal','education','culture','history','places','recreation','media','solutions','kos'];
const essentials=['help','social','healthcare','economy','housing','energy','safety'];
const archiveKeys=['id="budget-focus"','aria-label="County financial recovery research"','id="contracts-public-assets"','id="regional-resilience"','id="airport-veto-briefing-20261130"','id="coco-research"','id="economic-heritage"','id="living-heritage"','id="public-technology-observatory"','id="news-media-information"','id="semantic-learning"'];
export function organizePublicSubjects({read,write}){
 for(const route of ['index.html','v2/index.html']){
  let html=read(route);
  let daily=section(html,'id="resident-needs"'),ai=section(html,'id="ai-future"'),all=section(html,'id="explore"'),current=section(html,'id="regional-priorities"');
  const archives=archiveKeys.map(key=>section(html,key));
  const original=[daily,ai,all,current,...archives];
  const stable=new Map(cards(html).filter(c=>/data-entry-card\b/.test(c.slice(0,c.indexOf('>')))).map(c=>[href(c),c]));
  assert.equal(stable.size,26,'All stable subject destinations');
  const get=slug=>{const c=stable.get('/v2/kos/'+slug+'.html');assert(c,'Missing subject '+slug);return c;};
  const extras=cards(daily).filter(c=>/class="[^"]*subject-tile/.test(c)&&!/\bdata-entry-card\b/.test(c.slice(0,c.indexOf('>'))));
  const free=extras.find(c=>href(c)==='/v2/everyday-resources.html');
  const culture=extras.find(c=>href(c)==='/v2/cultural-atlas.html');
  const bessemer=extras.find(c=>href(c)==='/v2/research/bessemer-creativity-hub.html');
  assert(free&&culture&&bessemer&&extras.length===3,'Resident supplemental entrances preserved');
  const child=get('social').replace(/(<strong class="tile-title">)[\s\S]*?(<\/strong>)/,'$1Children, Families &amp; Social Support$2').replace(/(<span class="tile-question">)[\s\S]*?(<\/span>)/,'$1What support do children and families need?$2');
  daily=grid(daily,'qp-priority-subjects',()=>free+essentials.map(slug=>slug==='social'?child:get(slug)).join(''));
  all=grid(all,'subject-grid',body=>{
   let result=body.replace(/<a\b[^>]*\bdata-entry-card\b[^>]*>[\s\S]*?<\/a>/g,'');
   // Preserve any non-catalog markup already in the grid.
   return subjects.map(get).join('')+result;
  });
  all=all.replace('<h2>Explore the Pueblo region</h2>','<h2>Explore all Pueblo subjects</h2>');
  archives[0]=archives[0].replace(get('money'),'').replace(get('governance'),'');
  // Remove the now-empty catalog grid in budget research, not its three independent investigations.
  archives[0]=archives[0].replace(/<div class="qp-priority-subjects">\s*<\/div>/g,'');
  archives[7]=grid(archives[7],'qp-priority-subjects',body=>body+culture+bessemer);
  current=current.replace('<ol class="qp-top10-list"','<details id="qp-current-stories"><summary>Read the ten featured regional developments</summary><ol class="qp-top10-list"').replace('</ol>','</ol></details>');
  // Ecoasis and shared regional resources belong under their relevant subjects.
  current=current.replace(/<div class="qp-priority-subjects" aria-label="Related regional development research">([\s\S]*?)<\/div>/,(_,body)=>{
   const links=cards(body);assert.equal(links.length,2,'Related development research retained');
   return '<p><a href="/v2/kos/economy.html#qp-related-investigations">Economic development and Ecoasis</a> · <a href="/v2/kos/water.html#qp-related-investigations">Water and shared regional resources</a></p>';
  });
  // Keep all original research sections and old anchors, in an optional collection rather than scattering tiles through the main sequence.
  const collection='<section id="qp-research-collection" aria-labelledby="qp-research-collection-title"><div class="wrap"><h2 id="qp-research-collection-title">Featured investigations &amp; deeper research</h2><p>Read our findings within each subject above, or explore the original investigations here.</p><p><a href="/v2/library.html">Search the research library</a> · <a href="/v2/records-access.html">Find original records</a></p></div><details id="qp-research-archive"><summary>Explore financial research, transportation, local history and public information</summary>'+archives.join('')+'</details></section>';
  let slot='<!--qp-organized-subjects-->';
  html=html.replace(original[0],slot);
  for(const block of original.slice(1)){assert(html.includes(block),'Preserved original section');html=html.replace(block,'');}
  html=html.replace(slot,daily+ai+all+current+collection);
  html=html.replace(/<div class="qp-discovery-card">[\s\S]*?<\/div>/g,b=>b); // No change to unrelated discovery items.
  const help=section(html,'id="help"');
  const help2=help.replace(/<article class="qp-discovery-card">[\s\S]*?<\/article>/g,block=>/Find Help &amp; Take Part/.test(block)?'':block)
   .replace(/<h2>Explore, Learn, Find Help and Participate<\/h2>/,'<h2>Explore, Learn &amp; Understand</h2>')
   .replace('</section>','<p><a href="/v2/community-resources.html">Find local assistance and services</a> · <a href="#contact-pueblo">Contact Q Pueblo</a></p></section>');
  html=html.replace(help,help2);
  const actual=cards(html).filter(c=>/data-entry-card\b/.test(c.slice(0,c.indexOf('>'))));
  assert.equal(actual.length,26);assert.equal(new Set(actual.map(href)).size,26,'No duplicate subject identities');
  const position=['resident-needs','ai-future','explore','regional-priorities','qp-research-collection','contact-pueblo'].map(id=>html.indexOf('id="'+id+'"'));
  assert(position.every((v,i)=>v>=0&&(!i||v>position[i-1])),'Approved homepage sequence');
  write(route,html);
 }
 const related={
  social:[['Find support for children and families','/v2/community-resources.html#children'],['Grandparents raising grandchildren','#topic-grandparents-raising-grandchildren'],['Schools and learning','/v2/kos/education.html'],['Youth activities and recreation','/v2/kos/recreation.html'],['Healthcare for children and families','/v2/kos/healthcare.html'],['Support for seniors, people with disabilities and veterans','#topic-seniors-disability-and-veterans']],
  help:[['Find local assistance by need','/v2/community-resources.html'],['Free activities and learning','/v2/everyday-resources.html'],['Pet assistance','/v2/community-resources.html#animals'],['Connect, Ask & Contribute','/v2/connect.html']],
  healthcare:[['Find medical, dental and insurance help','/v2/community-resources.html#medical'],['Mental health and crisis support','/v2/community-resources.html#mental'],['Addiction and recovery resources','/v2/community-resources.html#addiction'],['Dignity After Death: family assistance and public accountability','/v2/research/dignity-after-death-2026-12-04.html#family-help']],
  housing:[['Find housing and rent assistance','/v2/community-resources.html#housing'],['Bessemer Creativity Hub proposal','/v2/research/bessemer-creativity-hub.html'],['Disaster recovery','/v2/research/aspen-acres.html']],
  economy:[['Advance Pueblo and regional economic development','#advance-pueblo'],['Made in Pueblo: manufacturing, greenhouses and jobs','#made-in-pueblo'],['Data centers, jobs and public costs','/v2/research/data-centers-2026-11-30.html'],['Ecoasis: industry, land and water','/v2/research/ecoasis-2026-11-30.html'],['Economic heritage and public investment','/v2/economic-heritage.html'],['Find employment and training assistance','/v2/community-resources.html#jobs']],
  energy:[['Utility assistance','/v2/community-resources.html#bills'],['Data centers and regional development','/v2/research/data-centers-2026-11-30.html'],['Water supply and rights','/v2/kos/water.html']],
  safety:[['City Police and County Sheriff','#topic-police-and-sheriff'],['County staffing and budget research','/v2/research/county-fiscal-workforce-2026-12-04.html'],['Public technology and privacy','/v2/research/public-technology-observatory-2026-12-05.html'],['Disaster recovery and preparedness','/v2/research/aspen-acres.html'],['Victim support and safety resources','/v2/community-resources.html#safety']],
  governance:[['Public contracts and assets','/v2/research/contracts-public-assets.html'],['Who does what in Pueblo','/v2/who-what.html'],['City and County finances','/v2/kos/money.html']],
  money:[['County budget and recovery research','/v2/research/county-budget-recovery-2026.html'],['City budget','/year-end-06-city-budget.html#qp-city-budget-story'],['Regional finances','/v2/research/regional-fiscal-2026-11-30.html'],['Pueblo West finances','/v2/research/pueblo-west-finance-october-2026.html'],['PURA and public debt','/v2/research/pura-finance-2026-11-30.html']],
  infrastructure:[['Pueblo Memorial Airport and hangar leases','/v2/research/pueblo-airport-hangar-2026-11-26.html'],['Colorado Connector rail tax calculator','/v2/tools/colorado-connector.html'],['South Pueblo traffic and funding','/v2/research/south-pueblo-traffic-2026.html'],['Public contracts and assets','/v2/research/contracts-public-assets.html']],
  water:[['Shared regional resources','/v2/research/regional-resource-economy-2026-11-30.html'],['Ecoasis and water','/v2/research/ecoasis-2026-11-30.html'],['Regional infrastructure','/v2/kos/infrastructure.html']],
  agriculture:[['Ecoasis and regional production','/v2/research/ecoasis-2026-11-30.html'],['Food assistance','/v2/community-resources.html#food']],
  environment:[['Aspen Acres fire and regional recovery','/v2/research/aspen-acres.html'],['Regional resources','/v2/research/regional-resource-economy-2026-11-30.html']],
  culture:[['Discover Pueblo arts and culture','/v2/cultural-atlas.html'],['Bessemer Creativity Hub proposal','/v2/research/bessemer-creativity-hub.html'],['Events, arts and local activities','/v2/community-life.html#arts'],['History and living heritage','/v2/kos/history.html']],
  history:[['The stories beneath our city','/v2/research/pueblo-living-heritage-2026-12-03.html'],['Historical Atlas maps','/v2/maps.html#atlas-historical-maps'],['Pueblo economic heritage','/v2/economic-heritage.html']],
  law:[['Dignity After Death','/v2/research/dignity-after-death-2026-12-04.html'],['Public contracts and assets','/v2/research/contracts-public-assets.html'],['Legal help','/v2/community-resources.html#legal']],
  media:[['Regional news and community perspectives','/v2/regional-pulse-2026-11-27.html'],['Local information infrastructure','/v2/research/regional-information-infrastructure.html'],['Compare information','/v2/semantic-learning/index.html'],['Check a local claim','/v2/rumor-mill.html']],
  kos:[['Search published research','/v2/library.html'],['Compare information','/v2/semantic-learning/index.html'],['Maps and regional geography','/v2/maps.html'],['Who does what','/v2/who-what.html']],
  ai:[['AI Safety for Every Person','/v2/research/universal-ai-safety-2026-12-03.html'],['AI rights and governance','/v2/kos/ai-rights.html'],['Technology independence','/v2/research/technology-independence-2026-11-30.html']],
 };
 for(const [slug,entries] of Object.entries(related)){
  const route='v2/kos/'+slug+'.html';let html=read(route);
  const intro=slug==='social'?'<p>Children’s needs change from pregnancy and early childhood through school and the teenage years. Start with local childcare, food, health, family support and learning resources. Grandparents and other caregivers may need support too. This subject also covers seniors, disability, veterans and wider family pressures.</p>':'<p>Find practical resources and the related investigations in one place. The original articles retain their research dates and evidence limits.</p>';
  for(const [,url] of entries){const [target,fragment]=url.split('#');const dest=target?read(target.slice(1)):html;if(fragment)assert(dest.includes('id="'+fragment+'"'),'Missing related anchor '+slug+' '+url);}
  const block='<section id="qp-related-investigations" class="qp-knowledge-reading"><h2>'+ (slug==='social'?'Children, families and practical support':'Related stories, services and research')+'</h2>'+intro+'<ul>'+entries.map(([title,url])=>'<li><a href="'+escape(url)+'">'+escape(title)+'</a></li>').join('')+'</ul></section>';
  const scope=section(html,'id="scope"');html=html.replace(scope,scope+block);write(route,html);
 }
 write('v2/site.css',read('v2/site.css')+'\n/* Secondary investigations remain reachable without crowding the primary subject grid. */\n#home #qp-research-collection{width:100%;max-width:none;margin:1rem auto;padding:0;border:0;background:none}#home #qp-research-collection>.wrap,#home #qp-research-archive>summary{width:var(--qp-frame);max-width:1320px;margin-inline:auto;box-sizing:border-box}#home #qp-research-archive{width:100%;max-width:none;border:0;padding:0;background:none}#home #qp-research-archive>summary,#home #qp-current-stories>summary{cursor:pointer;color:#ffe2a4;font-weight:700;padding:.8rem;border:1px solid #b69fca;border-radius:8px;box-sizing:border-box}#home #qp-research-archive>section.wrap{width:var(--qp-frame);max-width:1320px;margin-inline:auto;box-sizing:border-box}#home #qp-current-stories{margin:.65rem 0}#home #qp-current-stories>.qp-top10-list{margin-top:.85rem}#home #qp-current-stories summary:focus-visible,#home #qp-research-archive summary:focus-visible{outline:2px solid #ffe2a4;outline-offset:3px}\n');
}
