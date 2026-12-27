// Reuse the existing subject tile's image for the matching guide, not a second art inventory.
import assert from 'node:assert/strict';
import {readingPractice} from './subject-reading-practice.mjs';
export function projectSubjectArt({read,write}){
 const home=read('index.html'),css=read('v2/site.css');
 const cards=[...home.matchAll(/<a\b[^>]*\bdata-subject-card\b[^>]*>[\s\S]*?<\/a>/g)];
 const byTopic=new Map();
 for(const [card] of cards){
  const topic=card.match(/\bdata-topic="([a-z0-9-]+)"/)?.[1],scene=card.match(/\bdata-scene="([a-z0-9-]+)"/)?.[1];
  assert(topic&&scene&&!byTopic.has(topic),'Independent subject image identity');
  const scoped=[...css.matchAll(new RegExp('\\[data-scene="'+scene+'"\\]\\s+\\.art\\s*\\{[^{}]*background-image:\\s*url\\("(/assets/[a-z0-9/.-]+)"\\)','g'))].at(-1)?.[1];
  const src=card.match(/<img\b[^>]*\bsrc="(\/assets\/[a-z0-9/.-]+)"/)?.[1]??scoped;
  assert(src&&read(src.slice(1)).length>0,'Original art missing: '+topic);
  byTopic.set(topic,src);
 }
 assert.equal(byTopic.size,25);
 assert.equal(new Set(byTopic.values()).size,25,'Distinct subject artwork');
 const route='v2/knowledge-explorer.html',html=read(route);
 let rendered=0;
 const m=/<section\b[^>]*id="all-subjects"[^>]*>[\s\S]*?<\/section>/;
 assert.match(html,m);
 const used=new Set();
 const updated=html.replace(m,section=>section.replace(/<details><summary>([^<]+)<\/summary>([\s\S]*?)<\/details>/g,(_,label,content)=>{
  const topic=content.match(/href="\/v2\/read\/subject-([a-z0-9-]+)\.html"/)?.[1];
  const src=byTopic.get(topic);assert(src&&!used.has(topic),'Subject art could not be matched: '+topic);
  const layers=content.match(/^(<p>[\s\S]*?<\/p>)(<p>[\s\S]*?<\/p>)(<ul>[\s\S]*?<\/ul>)([\s\S]*)$/);
  assert(layers,'Reading levels missing: '+topic);
  const [,quick,plain,subjects,links]=layers;
  used.add(topic);rendered++;
  return `<details class="ke-illustrated-subject"><summary><img src="${src}" alt="" width="64" height="64" loading="lazy" decoding="async"><span>${label}</span></summary><p class="eyebrow">Start here</p>${quick}<h3>Plain-language explanation</h3>${plain}<details class="ke-depth"><summary>Deep dive: questions and topics</summary>${subjects}</details><details class="ke-depth"><summary>Full guide, evidence and related reading</summary>${links}</details>${readingPractice(topic)}</details>`;
 }));
 assert.equal(rendered,25);
 write(route,updated);
 write('v2/knowledge-explorer.css',read('v2/knowledge-explorer.css')+`
#all-subjects .ke-depth{margin-inline-start:.35rem}
.ke-reading-practice{border-inline-start:3px solid var(--gold);padding:.25rem .8rem;margin:1rem 0}
/* Subject illustrations are landmarks for the guide, not backgrounds for text. */
#all-subjects .ke-illustrated-subject>summary{display:flex;align-items:center;gap:.75rem;min-height:64px;padding:.4rem .25rem;list-style:none}
#all-subjects .ke-illustrated-subject>summary::-webkit-details-marker{display:none}
#all-subjects .ke-illustrated-subject>summary::after{content:"+";margin-inline-start:auto;flex:none;font-size:1.3em}
#all-subjects .ke-illustrated-subject[open]>summary::after{content:"−"}
#all-subjects .ke-illustrated-subject>summary img{width:64px;height:64px;flex:0 0 64px;object-fit:cover;border-radius:8px}
#all-subjects .ke-illustrated-subject>summary span{min-width:0;overflow-wrap:anywhere}
#all-subjects .ke-illustrated-subject>summary:focus-visible{outline:2px solid currentColor;outline-offset:2px}
`);
}
