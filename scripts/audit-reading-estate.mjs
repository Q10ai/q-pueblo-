// Report-only editorial coverage; no fabricated answers, dates or source checks.
import fs from 'node:fs';
import path from 'node:path';
import {reviewReadingProse} from './project-public-language.mjs';
const plain=s=>s.replace(/<[^>]*>/g,' ').replace(/&(?:amp|nbsp|quot|#39);/g,' ').replace(/\s+/g,' ').trim();
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):e.isFile()&&e.name.endsWith('.html')?[path.join(d,e.name)]:[]);
export function leadWithAnswer(html,route){
 if(!/^v2\/kos\/[a-z0-9-]+\.html$/.test(route))return html;
 const answer=html.match(/<section class="qp-topic-answer"[^>]*>[\s\S]*?<\/section>/)?.[0];
 if(!answer)return html;
 const h=html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/)?.[0];
 if(!h)return html;
 // Optional Ask Q link belongs after the visible answer, not in front of it.
 const ask=html.match(/<p class="kos-ask-entry"[^>]*>[\s\S]*?<\/p>/)?.[0]||'';
 const leadStart=html.indexOf(h)+h.length;
 const end=html.indexOf(answer);
 if(end<leadStart)return html;
 // Already after findings: preserve the existing link on repeat projection.
 if(ask && html.indexOf(ask)>=end+answer.length)return html;
 // Preserve the authored narrative lead and qualifier; move only the early ask link.
 let lead=html.slice(leadStart,end).replace(ask,'');
 if(ask)html=html.slice(0,leadStart)+lead+html.slice(end);
 // Put full current findings directly before the optional question link.
 if(ask)html=html.replace(answer,()=>answer+ask.replace('See the answer and supporting sources','Ask another question or explore the sources'));
 return html;
}
export function auditReadingEstate({stageRoot,read,write}){
 const rows=[];
 for(const abs of walk(stageRoot)){
  const route=path.relative(stageRoot,abs).split(path.sep).join('/');
  if(!/^(?:v2\/(?:kos\/|read\/|research\/)|[^/]+\.html$)/.test(route)||['index.html','404.html'].includes(route))continue;
  const old=read(route),html=leadWithAnswer(old,route);
  if(old!==html)write(route,html);
  const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]||'';
  if(!main)continue;
  const withoutTools=main.replace(/<details\b[^>]*>[\s\S]*?<\/details>/gi,'').replace(/<form\b[^>]*>[\s\S]*?<\/form>/gi,'').replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/gi,'');
  const paras=[...withoutTools.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m=>plain(m[1])).filter(t=>t.length>55);
  const lead=paras.slice(0,3).join(' ');
  const evidenceDate=[...main.matchAll(/\b20\d{2}-\d{2}-\d{2}\b|(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s+20\d{2}/gi)].slice(0,8).map(m=>m[0]);
  const prompts=paras.filter(t=>/^(?:Ask|Find|Check|Compare|Obtain|Request|Look for|Search|Read|Explore|Choose|Select|Use|Consult|Follow)\b/i.test(t)).length;
  const cues=/\b(?:reported|found|showed|approved|proposed|estimated|documented|recorded|cost|budgeted|confirmed|unknown|not yet|not established|not verified)\b|\$\d/i;
  rows.push({route,title:plain(main.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||''),leadExcerpt:lead.slice(0,500),hasDatedText:evidenceDate.length>0,datesMentioned:evidenceDate,leadHasFindingCue:cues.test(lead),instructionFirst:paras.length>0&&/^(?:Ask|Find|Check|Compare|Obtain|Request|Look for|Search|Read|Explore|Choose|Select)\b/i.test(paras[0]),instructionParagraphs:prompts,...reviewReadingProse(html)});
 }
 fs.mkdirSync('release-audit',{recursive:true});
 fs.writeFileSync('release-audit/reading-estate-review.json',JSON.stringify({schema:'qp.reading-estate-review.v1',scope:'Projected reading pages. Automated editorial triage only: a date mention is not a source check; finding cues are not evidence or answer certification; an instruction can be appropriate in an assistance guide.',pages:rows.length,rows},null,2)+'\n');
 console.log('QP_READING_ESTATE '+JSON.stringify({pages:rows.length,instructionFirst:rows.filter(r=>r.instructionFirst).length,withoutDatedText:rows.filter(r=>!r.hasDatedText).length,withoutFindingCue:rows.filter(r=>!r.leadHasFindingCue).length}));
 return rows;
}
