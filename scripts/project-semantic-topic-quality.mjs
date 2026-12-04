import assert from 'node:assert/strict';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=s=>String(s).replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&#39;|&apos;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();
export function projectSemanticTopicQuality({read,write}){
 const guidance=JSON.parse(read('v2/semantic-topic-guidance.v1.json'));
 const subjects=JSON.parse(read('v2/subjects.v1.json')).subjects;
 const coverage=JSON.parse(read('v2/kos/coverage-manifest.v1.json')).entries;
 const rows=[],seen=new Set();let removed=0,removedDetails=0,replacedSuggestions=0;
 assert.equal(guidance.schema,'qp.semantic-topic-guidance.v1');
 assert.equal(coverage.length,26);assert.equal(subjects.length,25);
 const practical={
  'recreation:1':'/v2/community-life.html#family','recreation:2':'/v2/community-life.html#sports','recreation:3':'/v2/community-life.html#outdoors','recreation:4':'/v2/community-life.html#family','recreation:5':'/v2/community-life.html#outdoors','recreation:6':'/v2/community-life.html#festivals',
  'culture:2':'/v2/community-life.html#faith','culture:3':'/v2/community-life.html#arts','culture:6':'/v2/community-life.html#festivals',
  'economy:4':'/v2/regional-commerce.html','agriculture:1':'/v2/community-life.html#shopping',
  'help:1':'/v2/community-resources.html','help:2':'/v2/community-resources.html','help:3':'/v2/community-resources.html','help:4':'/v2/community-resources.html','help:5':'/v2/community-resources.html','help:6':'/v2/community-resources.html',
  'social:1':'/v2/community-resources.html','social:4':'/v2/community-resources.html','social:6':'/v2/community-resources.html',
  'places:4':'/v2/maps.html','media:3':'/v2/records-access.html','law:4':'/v2/legal.html'
 };
 for(const s of subjects){
  const route='v2/kos/'+s.slug+'.html';let html=read(route);
  const authored=guidance.subjects[s.slug];assert.deepEqual(authored.map(x=>x[0]),s.subtopics,'Review changed topic sequence: '+s.slug);
  const panels=[...html.matchAll(/<article id="(topic-[^"]+)" class="kos-topic-panel"[^>]*>([\s\S]*?)<\/article>/g)];
  assert.equal(panels.length,authored.length,'Panel count mismatch '+s.slug);
  const nav=[...html.matchAll(/href="#(topic-[^"]+)"/g)].map(x=>x[1]);
  assert(nav.every(id=>panels.some(p=>p[1]===id)),'Invalid topic navigation '+s.slug);
  // Only replace the repeated, original generic introductory paragraph; preserve research cards and evidence limits.
  const originalLead=p=>p.match(/(<p class="kos-ask-subtopic">[\s\S]*?<\/p>)\s*(<p>([\s\S]*?)<\/p>)/);
  const counts=new Map();for(const p of panels){const v=originalLead(p[2])?.[3];if(v)counts.set(v,(counts.get(v)||0)+1);}
  const genericDetail=p=>p.match(/(<details><summary>More information and original sources<\/summary>)\s*(<p>([\s\S]*?)<\/p>)/);
  const detailCounts=new Map();for(const p of panels){const v=genericDetail(p[2])?.[3];if(v)detailCounts.set(v,(detailCounts.get(v)||0)+1);}
  panels.forEach((p,i)=>{
   const [title,answer]=authored[i],anchor=p[1],key=s.slug+':'+(i+1),url='/'+route+'#'+anchor;
   assert.equal(clean(p[2].match(/<h3[^>]*>([\s\S]*?)<\/h3>/)?.[1]),title);
   assert(answer.length>50&&!seen.has(answer),'Non-distinct topic guidance '+key);seen.add(answer);
   const direct=practical[key];
   if(direct){const [target,frag]=direct.slice(1).split('#');const dest=read(target);if(frag)assert(dest.includes('id="'+frag+'"'),'Missing practical destination '+direct);}
   let body=p[2];const lead=originalLead(body);
   if(lead&&counts.get(lead[3])>1){body=body.replace(lead[0],lead[1]);removed++;}
   const repeated=genericDetail(body);if(repeated&&detailCounts.get(repeated[3])>1){body=body.replace(repeated[0],repeated[1]);removedDetails++;}
   const note='<p class="qp-topic-specific-guidance" data-semantic-topic="'+esc(key)+'">'+esc(answer)+'</p>'+(direct?'<p><a href="'+esc(direct)+'">Open the related local directory or service guide</a></p>':'');
   body=body.replace(/(<h3[^>]*>[\s\S]*?<\/h3>)/,(_,h)=>h+note);
   // Direct exact-topic navigation precedes the optional open-ended search; no fabricated result.
   const reading=body.match(/<div class="qp-knowledge-reading qp-answer-first"[^>]*>\s*<h4[^>]*>([\s\S]*?)<\/h4>\s*<p class="qp-story-summary">([\s\S]*?)<\/p>/);
   const relatedReading=reading?{title:clean(reading[1]),excerpt:clean(reading[2])}:null;
   // Scope the existing subtopic Ask link so duplicate labels across subjects cannot collide.
   body=body.replace(/(<p class="kos-ask-subtopic">[\s\S]*?<a href=")([^"]+)(")/,(_,start,href,end)=>start+href+'&amp;topic='+encodeURIComponent(s.slug)+end);
   rows.push({id:key,subject:s.slug,title,url,answer,relatedReading,practicalRoute:direct||null});
   html=html.replace(p[0],()=>p[0].replace(p[2],()=>body));
  });
  const choices='<details class="qp-question-help"><summary>Choose a related topic</summary><ul>'+panels.map((p,i)=>'<li><a href="#'+esc(p[1])+'">'+esc(authored[i][0])+'</a></li>').join('')+'</ul><p>Choose the topic that matches your question, or ask your own follow-up question.</p></details>';
  html=html.replace(/<details class="qp-question-help">[\s\S]*?<\/details>/g,()=>{replacedSuggestions++;return choices;});
  write(route,html);
 }
 assert.equal(rows.length,176);assert.equal(seen.size,176);
 assert(coverage.every(e=>{const h=read(e.publicRoute.slice(1));return /<h1\b/.test(h)}),'Missing subject entrance');
 write('v2/semantic-topic-index.v1.json',JSON.stringify({schema:'qp.semantic-topic-index.v1',edition:guidance.edition,boundary:guidance.boundary,topics:rows},null,2)+'\n');
 write('v2/semantic-topic-quality-receipt.v1.json',JSON.stringify({schema:'qp.semantic-topic-quality-receipt.v1',entrances:26,topics:rows.length,distinctGuidance:seen.size,repeatedIntroInstancesRemoved:removed,repeatedDetailInstancesRemoved:removedDetails,subjectSuggestionMenusReplaced:replacedSuggestions,exactTitleAndAnchorChecks:true,practicalRoutesValidated:rows.filter(r=>r.practicalRoute).length,independentFactCheck:false,fullSemanticRelevanceCertified:false,boundary:'Topic-specific editorial guidance and exact navigation; preserves all original mapped research. Does not establish that every mapped historical paper answers the exact subtopic, or that provider information is current.'},null,2)+'\n');
}
