// Final staged estate scan. Reports visible prose review signals, not reading-grade certification.
import fs from 'node:fs';import path from 'node:path';
import {reviewReadingProse,cleanPublicText} from './project-public-language.mjs';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key=s=>String(s).replace(/&(?:amp|#38);/g,'&').replace(/&(?:quot|#34);/g,'"').replace(/&(?:apos|#39|rsquo);/g,"'").replace(/&(?:lt|gt);/g,' ').replace(/\s+/g,' ').trim();
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):e.isFile()&&e.name.endsWith('.html')?[path.join(d,e.name)]:[]);
export function replaceKnownSummaries(html,map){
 let replaced=0;
 // Only exact original summaries in generated summary paragraphs; never rewrite arbitrary facts or linked text.
 const next=html.replace(/<p class="qp-story-summary">([^<>]+)<\/p>/g,(original,body)=>{
  const entry=map.get(key(body));if(!entry)return original;
  replaced++;
  return entry.summary.map(s=>'<p class="qp-story-summary">'+esc(s)+'</p>').join('')+'<details class="qp-technical-answer"><summary>Original research summary</summary>'+original+'</details>';
 });
 return {html:next,replaced};
}
export function sweepPublicReading({stageRoot,read,write}){
 const entries=JSON.parse(read('v2/data/public-explanations.v1.json')).papers;
 const catalogs=['v2/research-papers.v1.json','v2/research/knowledge-editions.v1.json','v2/research/aspen-acres-packets.v1.json'].map(p=>JSON.parse(read(p)).papers||[]).flat();
 const map=new Map();const conflicts=new Set();
 for(const paper of catalogs){const entry=entries[paper.id];if(!entry||!paper.abstract)continue;for(const text of [paper.abstract,cleanPublicText(paper.abstract)]){const k=key(text);if(map.has(k)&&JSON.stringify(map.get(k).summary)!==JSON.stringify(entry.summary)){conflicts.add(k);continue;}map.set(k,entry);}}
 for(const k of conflicts)map.delete(k);
 const rows=[];let replacements=0;
 for(const file of walk(stageRoot)){
  const route=path.relative(stageRoot,file).split(path.sep).join('/'),before=read(route);
  const result=replaceKnownSummaries(before,map);if(result.replaced)write(route,result.html);replacements+=result.replaced;
  const flags=reviewReadingProse(result.html);
  rows.push({route,replaced:result.replaced,...flags,reviewPriority:flags.jargonParagraphs*3+flags.longSentences*2+flags.exactRepeats.length+flags.similarPassages.length});
 }
 rows.sort((a,b)=>b.reviewPriority-a.reviewPriority||a.route.localeCompare(b.route));
 const covered=new Set(Object.keys(entries));const unmapped=catalogs.filter(p=>!covered.has(p.id)).map(p=>({id:p.id,title:p.title,url:p.url}));
 const receipt={schema:'qp.final-public-reading-sweep.v1',pages:rows.length,reviewedExplanationCount:covered.size,summaryPlacementsRewritten:replacements,unmappedEditions:unmapped.length,pagesWithJargon:rows.filter(x=>x.jargonParagraphs>0).length,pagesWithLongSentences:rows.filter(x=>x.longSentences>0).length,exactRepeatCandidates:rows.reduce((n,x)=>n+x.exactRepeats.length,0),conflictingSummaryKeys:conflicts.size,boundary:'Heuristic static HTML scan, not full editorial review or measured tenth-grade certification. Dynamic content, images and PDF layout need separate inspection. Original summaries preserved in disclosures; no source text or evidence deleted.',rows,unmapped};
 fs.mkdirSync('release-audit',{recursive:true});fs.writeFileSync('release-audit/final-public-reading-sweep.json',JSON.stringify(receipt,null,2)+'\n');
 console.log('QP_FINAL_READING_SWEEP '+JSON.stringify(Object.fromEntries(Object.entries(receipt).filter(([k])=>!['rows','unmapped'].includes(k)))));
 return receipt;
}
