/* Answer-first selection of existing public research, not live research. */
(function(root){
'use strict';
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const stop=new Set('a an and are about at can could did do does for from get has have how i in is it me more much my of on or our please show tell the their this to was were what when where which who why will with would you your pueblo regional research report information latest current update know'.split(' '));
const words=s=>[...new Set(norm(s).split(' ').filter(x=>x.length>2&&!stop.has(x)))];
const valid=p=>p&&/^paper:[a-z0-9-]+$/.test(p.id)&&typeof p.title==='string'&&typeof p.abstract==='string'&&typeof p.text==='string'&&(/^\/v2\/(?:research|kos)\/[a-z0-9/-]+\.html(?:#[a-z0-9-]+)?$/.test(p.url)||(p.id==='paper:pueblo-economic-heritage-2026-11-30'&&p.url==='/v2/economic-heritage.html')||(p.id==='paper:public-records-access-2026-11-30'&&p.url==='/v2/records-access.html'))&&/^\/v2\/research\/[a-z0-9/-]+\.txt$/.test(p.download);
const exact={'connected:reg-025':['paper:aspen-acres','paper:aspen-research-02','paper:aspen-cascade-01','paper:aspen-money-01','paper:aspen-products-01'],'connected:reg-007':['paper:project-falcon-2026-11-24','paper:pueblo-production-falcon-2026'],'connected:safe-006':['paper:municipal-jail-2026-11-24','paper:living-jail-lifecycle'],'connected:fisc-001':['paper:county-budget-recovery-2026','paper:living-county-fiscal'],'connected:heal-001':['paper:living-gap-healthcare-4','paper:living-gap-healthcare-6']};
const families=[[/\becoasis\b/,p=>/ecoasis/i.test(p.title)],[/\bdata centers?\b/,p=>/data centers?|ecoasis|shared resources/i.test(p.title)],[/\bmedicaid\b.*\b(children|child|disability|waiver|caregiver|ces|chrp)\b|\b(?:children|child|disability|waiver|caregiver)\b.*\bmedicaid\b/,p=>/children.*medicaid|disability.*medicaid|service continuity/i.test(p.title)],[/\bdrones?\b|\bunmanned aircraft\b/,p=>/drones?/i.test(p.title)],[/\baspen acres\b|\bburn scar\b/,p=>/^paper:aspen-/.test(p.id)||/aspen|burn scar/i.test(p.title)],[/\bfalcon\b|\blittle leaf\b/,p=>/falcon|little leaf|production/i.test(p.title)],[/\bjail\b|\bdetention\b/,p=>/jail|detention|municipal enforcement/i.test(p.title)],[/\bcounty\b.*\b(budget|fiscal|pension|audit)\b/,p=>/county.*(budget|fiscal|pension|financial|audit)|commissioner/i.test(p.title)],[/\bblack hills\b|\belectricity\b|\belectric rates\b/,p=>/energy|electric|black hills|utility/i.test(p.title)]];
function isCurrentOverview(q){
 const n=norm(q).replace(/\bwhat s\b/g,'whats').replace(/^(?:what are|what is|show me|tell me about) (?:the )?(?=latest|current)/,'').replace(/\b(?:dated|regional|local)\b/g,' ').replace(/\s+/g,' ').trim();
 return /^(?:whats happening(?: now)?|what is happening(?: now)?|current (?:events|news|findings)|latest (?:news|updates|developments))(?: in pueblo)?(?: current findings| today| now| in pueblo)?$/.test(n);
}
function rank(papers,q,topic='',id=''){
 if(!id&&isCurrentOverview(q))return [];
 const pool=papers.filter(valid),by=new Map(pool.map(p=>[p.id,p]));
 if(by.has(id))return [by.get(id)];
 const fixed=(exact[id]||[]).map(k=>by.get(k)).filter(Boolean);if(fixed.length)return fixed;
 const t=families.find(([re])=>re.test(norm(q+' '+topic)))?.[1],query=words(q),context=words(topic);
 if(!query.length&&!context.length)return [];
 const hits=(t?pool.filter(t):pool).map(p=>{
  const title=new Set(words(p.title)),a=new Set(words(p.abstract)),k=new Set(words(p.keywords));
  const h=query.filter(w=>title.has(w)).length,b=query.filter(w=>a.has(w)).length,c=context.filter(w=>title.has(w)).length;
  if(!t&&id&&h<Math.min(2,query.length))return null;
  if(!t&&!id&&h+b<Math.max(1,Math.ceil(query.length*.6)))return null;
  if(!t&&!id&&!h&&b<2)return null;
  const score=h*12+b*3+query.filter(w=>k.has(w)).length+c*2+(norm(p.title)===norm(q)?100:0);
  return {p,score};
 }).filter(x=>x&&x.score>0).sort((a,b)=>b.score-a.score||a.p.title.localeCompare(b.p.title));
 if(/\baspen acres\b/.test(norm(q))&&query.every(w=>['aspen','acres','fire','long','term','recovery','shock','absorption'].includes(w))&&by.has('paper:aspen-acres'))return [by.get('paper:aspen-acres'),...hits.filter(x=>x.p.id!=='paper:aspen-acres').map(x=>x.p)].slice(0,5);
 return hits.filter(x=>x.score>=hits[0]?.score*.55).slice(0,5).map(x=>x.p);
}
async function loadPapers(fetcher=fetch){
 const defs=[['/v2/research-papers.v1.json','qp.kos.authored-papers.v1'],['/v2/research/aspen-acres-packets.v1.json','qp.aspen.public-packets.v1'],['/v2/research/knowledge-editions.v1.json','qp.public-knowledge-editions.v1']];
 const items=await Promise.all(defs.map(async ([url,schema])=>{try{const r=await fetcher(url,{credentials:'omit'});if(!r.ok)return [];const j=await r.json();return j.schema===schema&&Array.isArray(j.papers)?j.papers.filter(valid):[];}catch{return [];}}));
 return [...new Map(items.flat().map(p=>[p.id,p])).values()];
}
function updates(ledger,q,topic,docs=[]){
 const aliases={'city-budget-2027':/\bcity budget\b|\bcity of pueblo budget\b/,'county-budget-2027':/\bcounty\b.*\b(budget|fiscal|audit)\b/,'municipal-jail':/\bjail\b|\bdetention\b/,'regional-jobs-coordination-2027':/\bfalcon\b|\blittle leaf\b/,'energy-rate-2027':/\bblack hills\b|\belectric\b|\belectricity\b/,'public-trust-transition-2027':/\bpublic trust\b|\bcounty audit\b|\bfinancial oversight\b/,'sheriff-staffing-2027':/\bsheriff\b.*\b(staff|layoffs|workforce|budget)\b/,'housing-waitlists':/\bhousing\b.*\b(assistance|waiting|waitlist|apartments)\b/,'d70-school-resource-officers':/\b(d70|district 70|school resource officer|sro)\b/,'passenger-rail-tax-2027':/\b(passenger rail|colorado connector|coco|frprd)\b/};
 const routes=new Set(docs.filter(d=>d?.url).map(p=>p.url.split('#')[0]));
 return (ledger?.updates||[]).filter(r=>Array.isArray(r.routes)&&(r.routes.some(u=>routes.has(u.split('#')[0])&&u.includes('/research/'))||aliases[r.id]?.test(norm(q+' '+topic)))).slice(0,4);
}
function questionChoices(topic){
 const t=String(topic||'Pueblo').slice(0,100),n=norm(t);
 if(/jail|detention/.test(n))return ['What happened with the municipal jail agreement?','What would jail beds cost Pueblo?','What are the alternatives to detention?','What crime and public safety data is available?'];
 if(/housing|homeless|veteran/.test(n))return ['What services are available for '+t+'?','What does the research show about '+t+'?','What assistance and housing options are documented?','What evidence is missing about '+t+'?'];
 if(/budget|fiscal|finance/.test(n))return ['What is the budget gap for '+t+'?','What cuts and alternatives are documented for '+t+'?','What is proposed versus approved for '+t+'?','How might services be affected by '+t+'?'];
 return ['What does Q Pueblo know about '+t+'?','Why does '+t+' matter to residents?','What are the costs and decisions about '+t+'?','What options and outcomes are documented for '+t+'?'];
}
function questionHelp(doc,topic){
 const d=doc.createElement('details');d.className='qp-question-help';
 const s=doc.createElement('summary');s.textContent='Need help? Choose a suggested question';d.append(s);
 const ul=doc.createElement('ul');
 for(const q of questionChoices(topic)){const li=doc.createElement('li'),a=doc.createElement('a');a.textContent=q;a.href='/v2/kos/ask.html?q='+encodeURIComponent(q.slice(0,180))+'&topic='+encodeURIComponent(String(topic||'').slice(0,180));li.append(a);ul.append(li);}
 d.append(ul);return d;
}
// Return source excerpts, never generated facts. Keep complete source sentences/lines,
// including their original qualifiers. No matching detail is an explicit gap.
const intents=[
 ['cost',/\b(costs?|money|funding|budget|incentives?|spending|pay|taxes?|price|rents?|rental|revenue|appropriations?|payments?)\b/,/financial|cost|funding|budget|incentive|money|tax|wage|payment|expenditure|rent|revenue|appropriation/],
 ['jobs',/\b(jobs?|employment|workers?|wages?|hiring|staffing)\b/,/employment|jobs|workforce|wage|labor|staffing|hiring/],
 ['water',/\b(water|cooling|electricity|power|energy|heat)\b/,/water|cooling|energy|electric|heat|utility|thermal/],
 ['decision',/\b(approved|approval|vote|decision|timeline|when|status|happened)\b/,/timeline|approval|approved|decision|milestone|history|status|proposal|meeting/],
 ['people',/\b(who|owner|developer|authority|responsible|involved)\b/,/ownership|developer|authority|responsib|entities|governance|roles|operator/],
 ['options',/\b(alternatives?|options?|solutions?|safeguards?|mitigation)\b/,/alternative|option|safeguard|mitigation|scenario|recommendation|next steps/]
];
function passages(p,q){
 if(!p||typeof p.text!=='string')return [];
 const n=norm(q),intent=intents.find(x=>x[1].test(n));
 if(!intent)return [];
 const rows=[];let heading='';
 for(const raw of p.text.split(/\r?\n/)){
  const line=raw.trim();
  if(/^#{1,6}\s/.test(line)){heading=line.replace(/^#+\s*/,'');continue;}
  if(/^(?:sources?|references?|source ledger|additional sources)\b/i.test(heading))continue;
  if(!line||line.length<30||line.length>2200||/^\|/.test(line)||/https?:\/\//.test(line))continue;
  const score=(intent[2].test(norm(heading))?3:0)+(intent[2].test(norm(line))?3:0)+words(q).filter(w=>norm(line).split(' ').includes(w)).length;
  if(score>=4)rows.push({heading,text:line.replace(/^[-*]\s+/,''),score});
 }
 const seen=new Set();
 return rows.sort((a,b)=>b.score-a.score).filter(x=>{const k=norm(x.text);if(seen.has(k))return false;seen.add(k);return true;}).slice(0,3);
}

 // Route practical discovery to the actual public directory, not a loosely matched research paper.
 function communityDestination(q,topic=''){
  const n=norm(q), t=norm(topic);
  if(/\b(budget|tax|subsidy|lawsuit|court|zoning|ordinance|regulation|policy|funding|crime|investigation|economic impact|history of)\b/.test(n))return null;
  const rules=[
   [/\b(food trucks?|mobile food|food truck union)\b/,'food-trucks','Food trucks and mobile food'],
   [/\b(restaurants?|dining|cafes?|bakeries|where to eat|places to eat)\b/,'dining','Restaurants, cafés and bakeries'],
   [/\b(bazaars?|rummage sales?|craft fairs?)\b/,'bazaars','Bazaars and fundraisers'],
   [/\b(churches?|faith communities|worship|congregations?)\b/,'faith','Churches and faith communities'],
   [/\b(farmers markets?|specialty markets?|shopping|antique shops?|thrift stores?)\b/,'shopping','Shopping and specialty markets'],
   [/\b(art classes|art galleries|arts?|artists?|murals?|pottery|painting|ceramics|creative corridor|art walk)\b/,'arts','Art and creative opportunities'],
   [/\b(dances?|dancing|concerts?|live music|theater|theatre|entertainment|karaoke|comedy)\b/,'entertainment','Music, dance and entertainment'],
   [/\b(5ks?|races?|running clubs?|cycling events?)\b/,'races','Running, cycling and races'],
   [/\b(sports|leagues?|teams?|recreation registration)\b/,'sports','Sports and leagues'],
   [/\b(festivals?|fairs?|holiday events?|parades?|holiday lights)\b/,'festivals','Festivals, fairs and holidays'],
   [/\b(family activities|kids activities|senior activities|community clubs)\b/,'family','Family and community activities'],
   [/\b(hiking|camping|parks|trails|outdoor recreation|fishing)\b/,'outdoors','Parks and outdoor recreation']
  ];
  if(/\b(things to do|things to do eat see and create|community life|events calendar|local events|what to do|what is there to do)\b/.test(n)||/^(what is known so far|current findings|what can i find)$/.test(n)&&/things to do|community life/.test(t))return {url:'/v2/community-life.html',label:'Things to do, eat, see and create'};
  const hit=rules.find(r=>r[0].test(n));return hit?{url:'/v2/community-life.html#'+hit[1],label:hit[2]}:null;
 }
function exactTopicMatches(rows,q,topic=''){
 const n=norm(q).replace(/ in pueblo$/,'').replace(/ current findings$/,'').replace(/ in pueblo$/,'');
 const t=norm(topic);
 const matches=(Array.isArray(rows)?rows:[]).filter(r=>r&&typeof r.title==='string'&&typeof r.answer==='string'&&/^\/v2\/kos\/[a-z-]+\.html#topic-[a-z0-9-]+$/.test(r.url)&&norm(r.title)===n);
 if(matches.length>1){const narrowed=matches.filter(r=>norm(r.subject)===t);if(narrowed.length===1)return narrowed;}
 return matches;
}
function exactTopicDestination(rows,q,topic=''){const matches=exactTopicMatches(rows,q,topic);return matches.length===1?matches[0]:null;}
const api={exactTopicMatches,exactTopicDestination,communityDestination,rank,loadPapers,updates,questionChoices,questionHelp,isCurrentOverview,passages};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.QPAnswerDelivery=api;
})(typeof window==='undefined'?globalThis:window);
