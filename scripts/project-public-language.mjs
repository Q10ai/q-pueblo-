// Public reading language only. Keep source evidence, IDs, URLs, model logic and private engineering records unchanged.
import fs from 'node:fs';
import path from 'node:path';
const displayReplacements=[
 [/Separate accounting entities, common regional effects\. This dated synthesis compares separate accounting entities and common regional effects/g,'This dated research compares separate government finances and their shared regional effects'],
 [/\bpractical RX pathways\b/g,'practical ways to improve services'],
 [/\bKOS explains how\b/g,'This research explains how'],
 [/\bKOS also examines\b/g,'Q Pueblo also considers'],

 [/\bEE\s*\/\s*T2Y\b/g,'Costs and long-term value'],
 [/\bT2Y\s*\/\s*EE\b/g,'Long-term value and costs'],
 [/\bEE\s*\/\s*EH\b/g,'Costs and downstream effects'],
 [/\bLL\s*\/\s*RX\s*\/\s*LEAP\b/g,'Lessons, alternatives and next steps'],
 [/\bQified source-bounded answer brief\b/g,'Research summary'],
 [/\bQ Pueblo’s research scope includes\b/g,'Q Pueblo has not yet completed'],
 [/Completion is not established by this edition\./g,''],
 [/Earlier public edition; exact date in text/g,'Earlier research; exact date not established here'],
 [/Preserved earlier public research or educational reading\. Original dates and limitations apply; tools are not activated by the text edition\./g,'Earlier research. Original dates and limitations apply.'],
 [/Exact earlier public educational or cultural research chapter; original claims and source boundaries retained\. Not reverified\./g,'Earlier reading; sources have not been checked again.'],
 [/\bLegacy Learning links\b/g,'Studying history connects'],
 [/\bHistory of Histories\b/g,'local history'],
 [/\bFindings and analysis from our research\b/g,'What we know'],

];
const archiveReplacements=[
 [/Aspen Acres:\s*Beyond the Fire/gi,'Aspen Acres Fire — Recovery and Regional Impact'],
 [/How Q10 and AI perspectives evolved/g,'Lessons for disaster preparedness and information reliability'],
 [/AI learning history/g,'Disaster preparedness and information lessons'],
 [/July operator architecture/g,'Coordinating disaster response'],
 [/July stories and memory/g,'Preserving community experiences'],
 [/August system autopsy/g,'Understanding interconnected disaster impacts'],
 [/November regional crosswalk/g,'Regional recovery connections'],
 [/November human continuity/g,'Keeping essential services accessible'],
 [/QIFY \/ GLEAN \/ SUPRA/g,'Connecting reliable evidence'],
 [/EE \/ FFF \/ T2Y \/ LL/g,'Measuring costs, benefits and lessons'],
 [/Event Horizon \/ DIMINISH \/ RECONCILE \/ Zero Autopsy/g,'Deadlines, secondary impacts and corrections'],
 [/LEAP \/ RX \/ TSLP \/ SYN \/ TTL/g,'Evaluating future choices and recovery readiness'],
 [/TripleDown ripple analysis/g,'How disruptions spread across the region'],
 [/Seven fragmentation patterns/g,'Where coordination breaks down'],
 [/Aspen operator toolset/g,'Recovery and preparedness tools'],
 [/Next editorial review target December 5, 2026\. No automatic updates or emergency monitoring are claimed\./g,'For current emergency information, use official alerts.'],
 [/Read or download the complete public text edition of this center\. Private archive and operator materials are not included\./g,'Read or download the research and practical preparedness guides.'],
 [/Read the actual published findings directly in KOS\. Each subject below also opens its own exact evidence packet\. Current evidence gaps and dated sources remain visible\./g,'Explore findings by subject, with original sources and unresolved questions.'],
 [/The findings and worked examples are already provided below\. Each subject has its own downloadable packet and exact KOS record\. Use sources or worksheets only if you want more detail or a personal application\./g,'Explore the findings, examples and practical worksheets below.'],
 [/July 6–22 recovered working records; August 15 public assessment; November 10–19 research\. Controlled implementation not released\./g,'Research dates: July 6–22, August 15 and November 10–19, 2026.'],
 [/The advisory design remained controlled\. Partner use was blocked pending source refresh, contact validation, privacy, accessibility and independent review\. No operational emergency system is claimed\./g,'Emergency tools require current contacts, accessibility, privacy and independent safety review. These are educational resources, not an emergency response service.'],
 [/The July 14 handover inventoried 15 candidate story files, 20 ledgers and nine claim segments\. It distinguished lived experience from factual claims embedded in a story\./g,'Community accounts preserve lived experience. Factual claims within those accounts require separate verification.'],
 [/Permission, attribution, corrections and source status must be retained separately\. Raw stories remain restricted; these counts describe an archive inventory, not a verified participant count\./g,'Community stories require consent, accurate attribution and a way to correct errors. Personal information remains private.'],
 [/The November 19 work expanded disaster learning to digital disruption, skills, vendor dependence, affordability, accessibility and safe technology exit, with 12 controlled product designs\./g,'Disaster preparedness includes digital disruptions, skills, vendor dependence, affordability, accessibility and the ability to change technology providers safely.'],
 [/These research lenses are not certified emergency algorithms or permission to operate\. Internal methods remain controlled\./g,'These educational methods do not replace official emergency guidance.'],
 [/July 14 story handover and July 22 reconciliation; rights and consent boundaries retained\./g,'Research dates: July 14 and 22, 2026. Consent and privacy apply.'],
 [/Long-term memory requires versions, provenance, rights, correction and access boundaries\. July's handover preserved candidate files and claim ledgers instead of treating all materials as publication-ready\./g,'Reliable historical records preserve source dates, permissions, revisions and corrections.'],
 [/These catalogs have different source dates and overlapping records\. Their counts should not be added as a total number of unique investigations\. Additional earlier inventories remain subject to identity reconciliation\./g,'Explore related research and original sources.'],
 [/Search entries and collection counts overlap\. They are not a unique-investigation total\./g,'Related research may cover the same event or issue.'],
 [/Full-text search of allowlisted public reading pages, plus separately identified issue and entity metadata\. Linked PDFs, external websites and private research are not indexed\./g,'Search Q Pueblo’s published research on local issues, people and institutions. External sources are linked in the research.'],
 [/The editorial Top 10 is a starting point, not Q Pueblo’s entire archive\. Historical issues, connected issue records, living research and curated reports overlap and retain their own identities and review status\./g,'The Top 10 highlights timely regional developments. Explore other subjects for more findings.'],
 [/The new Q Pueblo site is a separate rebuild\. This historical URL is not yet mapped to a verified replacement; the previous edition is preserved separately for recovery\./g,'This page is unavailable. Find related research using the links below.'],
 [/Technical source files and research IDs/g,'Original sources and research references'],
 [/These files are included for auditability and do not establish current roles or conclusions\./g,'Check the original dates and scope before drawing conclusions.'],
 [/Editorial review candidate; preserve earlier edition; no private identity inference or records request submission\./g,'This research reflects the available dated evidence.'],
 [/Public-safe review candidate/g,'Preliminary research'],
 [/Research review candidate/g,'Preliminary research'],
 [/November 30 research candidate/g,'November 30 research'],
 [/Review candidate\./g,'Preliminary research.'],
 [/Research candidate/g,'Preliminary research'],
 [/Q Pueblo’s remaining research includes an inventory of local sources, a coverage audit, comparison of the six case families, and measurement of cost, energy and human benefit\. These are not completed findings\. Future results will be added as dated amendments rather than replacing earlier evidence\./g,'The local coverage, cost, energy and human benefits of these approaches have not yet been measured.'],
 [/The outstanding acquisition work belongs to Q Pueblo; residents do not need to complete a checklist\./g,''],
 [/Read the original 40-section paper and historical research notes/g,'Read the original research'],
 [/Earlier edition and research notes \(historical\)/g,'Earlier research'],
 [/Pueblo entry \d+ of 26 · Source edition /g,'Research updated '],
];
function applyReplacements(value,rules){let s=String(value);for(const [re,to] of rules)s=s.replace(re,to);return s;}
// Keep the established archived/download text projection byte-identical; new language changes are display only.
export function cleanArchiveText(value){return applyReplacements(value,archiveReplacements);}
export function cleanPublicText(value){return applyReplacements(cleanArchiveText(value),displayReplacements);}
export function cleanPublicHtml(html){
 // Do not alter executable scripts, styles, form logic, links or structural identifiers.
 html=html.replace(/<details\b[^>]*>\s*<summary>How many public records are included\?<\/summary>[\s\S]*?<\/details>/gi,'');
 if(/id="library-collection"/.test(html))html=html.replace(/(<option\b[^>]*>[^<]*?)\s*\(\d+\)(<\/option>)/g,'$1$2');
 return html.split(/(<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<!--[\s\S]*?-->|<[^>]*>)/gi).map(part=>{
  if(!part.startsWith('<'))return cleanPublicText(part);
  if(/^<meta\b/i.test(part)&&/\b(?:name|property)="(?:description|og:title|og:description|twitter:title|twitter:description)"/i.test(part))return part.replace(/(\bcontent=")([^"]*)(")/i,(_,a,b,c)=>a+cleanPublicText(b)+c);
  return part;
 }).join('');
}
// Shared public-story copy edit: remove only demonstrably duplicated introductory prose.
// Similarity is for review, never permission to merge distinct evidence.
const plainKey=value=>String(value).normalize('NFKC').replace(/&(?:amp|#38);/gi,'&').replace(/&(?:apos|#39|rsquo);/gi,"'").replace(/&quot;/gi,'"').replace(/[\u2018\u2019]/g,"'").replace(/\s+/g,' ').trim();
const comparable=value=>plainKey(value).replace(/\bKOS also examines\b/g,'Q Pueblo also considers');
export function tightenSubjectLead(html,route){
 if(!/^v2\/kos\/[a-z0-9-]+\.html$/.test(route))return {html,removed:0};
 const answer=html.match(/<section class="qp-topic-answer"[^>]*>\s*<h2[^>]*>[^<]*<\/h2>\s*<p(?: class="qp-story-summary")?>([^<>]+)<\/p>/);
 if(!answer)return {html,removed:0};
 const before=html.slice(0,answer.index),after=html.slice(answer.index);
 const start=before.lastIndexOf('</h1>');if(start<0)return {html,removed:0};
 const prefix=before.slice(0,start+5),lead=before.slice(start+5);
 const key=comparable(answer[1]);let removed=0;
 // Only plain unlinked paragraphs in the generated lead; no IDs or styled evidence.
 const revised=lead.replace(/<p(?: class="story-intro")?>([^<>]+)<\/p>/g,(all,text)=>{
  if(key.length>=60&&comparable(text)===key){removed++;return '';}return all;
 });
 return {html:prefix+revised+after,removed};
}
function visibleReadingParagraphs(html){
 // Only public visible prose: exclude archived bodies, optional depth and interactive guidance.
 const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]||'';
 const stack=[];let active=null;const rows=[];
 const protectedTags=new Set(['details','form','table','nav','script','style','pre','blockquote','header','footer','svg','textarea','template']);
 const voidTags=new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
 for(const m of main.matchAll(/<!--[\s\S]*?-->|<\/?[a-z][^>]*>|[^<]+|</gi)){
  const token=m[0];if(token.startsWith('<!--'))continue;
  if(!token.startsWith('<')){if(active)active.text+=token;continue;}
  const tag=token.match(/^<(\/?)([a-z][a-z0-9:-]*)/i);if(!tag)continue;
  const name=tag[2].toLowerCase();
  if(tag[1]){
   if(name==='p'&&active){const key=plainKey(active.text);if(key.length>=60)rows.push(key);active=null;}
   const index=stack.map(x=>x.name).lastIndexOf(name);if(index>=0)stack.length=index;continue;
  }
  const blocked=protectedTags.has(name)||/\b(?:hidden|aria-hidden="true")\b/i.test(token)||/\b(?:archive-text|qp-authored-body|qp-source-reader)\b/.test(token);
  if(name==='p'&&!stack.some(x=>x.blocked)&&!blocked)active={text:''};
  if(!voidTags.has(name)&&!token.endsWith('/>'))stack.push({name,blocked});
 }
 return rows;
}
export function reviewReadingProse(html){
 const rows=visibleReadingParagraphs(html);
 const repeats=[];const seen=new Map();let longSentences=0;
 const vocabulary=/\b(?:QIFY|Qified|GLEAN|SUPRA|TSLP|T2Y|TTL|RRR|KOS|crosswalk|source-bounded|projection|reconciliation|edition integrity)\b/i;
 const words=t=>new Set(t.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]);
 let jargon=0;const near=[];
 for(let i=0;i<rows.length;i++){
  const p=rows[i];if(vocabulary.test(p))jargon++;
  longSentences+=p.split(/(?<=[.!?])\s+/).filter(x=>x.trim().split(/\s+/).length>32).length;
  if(seen.has(p))repeats.push({first:seen.get(p)+1,second:i+1});else seen.set(p,i);
  const A=words(p);if(A.size<14)continue;
  for(let j=Math.max(0,i-4);j<i;j++){
   if(rows[j]===p)continue;const B=words(rows[j]);const common=[...A].filter(x=>B.has(x)).length;
   const score=common/(A.size+B.size-common);if(score>=.82)near.push({first:j+1,second:i+1,similarity:Number(score.toFixed(2))});
  }
 }
 return {paragraphs:rows.length,exactRepeats:repeats,similarPassages:near,longSentences,jargonParagraphs:jargon};
}
const displayFields=new Set(['title','displayTitle','abstract','text','description','summary','lead','answer','impact','unknown','story','facts','stateLabel','label','heading','keywords','timeline','finding','findings','note','notes','method','methods','context','change','lesson','body']);
function projectJson(value,field=''){
 if(typeof value==='string')return field==='text'?cleanArchiveText(value):displayFields.has(field)?cleanPublicText(value):value;
 if(Array.isArray(value))return value.map(x=>projectJson(x,field));
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,projectJson(v,k)]));
 return value;
}
export function projectPublicLanguage({stageRoot,read,write}){
 const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):e.isFile()?[path.relative(stageRoot,path.join(d,e.name)).replaceAll(path.sep,'/')]:[]);
 const changed=[],editorial=[];let removed=0;
 for(const route of walk(stageRoot)){
  if(!/\.(html|txt|md|json)$/i.test(route))continue;
  const before=read(route);let after=before;
  if(route.endsWith('.html')){after=cleanPublicHtml(before);if(after.includes('/v2/site.css')){const tightened=tightenSubjectLead(after,route);after=tightened.html;removed+=tightened.removed;editorial.push({route,removed:tightened.removed,...reviewReadingProse(after)});}}
  else if(route.endsWith('.json')){
   // Only data used in public answer/research readers; never manifests or control receipts.
   if(!/^v2\/(?:research\/(?:aspen-acres-packets\.v1|knowledge-editions\.v1)|library-index\.v1|research-papers\.v1)\.json$/.test(route))continue;
   const parsed=JSON.parse(before),clean=projectJson(parsed);
   if(JSON.stringify(parsed)!==JSON.stringify(clean))after=JSON.stringify(clean,null,2)+'\n';
  }else if(/^v2\/research\/(?:aspen-acres(?:-packets\/[^/]+)?|aspen-packets\/[^/]+|knowledge-editions\/[^/]+|data-centers-2026-11-30|project-falcon-2026-11-24)\.(?:txt|md)$/.test(route))after=cleanArchiveText(before);
  if(after!==before){write(route,after);changed.push(route);}
 }
 // Internal audit summary goes to CI logs, not public pages.
 fs.mkdirSync('release-audit',{recursive:true});fs.writeFileSync('release-audit/editorial-reading-review.json',JSON.stringify({schema:'qp.editorial-reading-review.v1',pages:editorial.length,removed,rows:editorial,boundary:'Visible public prose heuristic; similarity, sentence length and jargon are review signals only, not factual or readability certification. Archived text and distinct evidence are preserved.'},null,2)+'\n');
 console.log('QP_PUBLIC_LANGUAGE '+JSON.stringify({changed:changed.length,editorialPages:editorial.length,duplicateLeadsRemoved:removed,exactRepeatCandidates:editorial.reduce((n,x)=>n+x.exactRepeats.length,0),similarPassageCandidates:editorial.reduce((n,x)=>n+x.similarPassages.length,0)}));
 return changed;
}
