// Reuse the existing subject tile's image for the matching guide, not a second art inventory.
import assert from 'node:assert/strict';
import {readingPractice} from './subject-reading-practice.mjs';
const subjectEditionArt={
 "help": "help",
 "social": "bus",
 "healthcare": "health",
 "economy": "steel",
 "housing": "neighborhood",
 "energy": "utilities",
 "safety": "fire",
 "governance": "cityhall",
 "money": "ledger",
 "infrastructure": "housing",
 "water": "lake",
 "agriculture": "chile",
 "environment": "river",
 "law": "court",
 "state-federal": "federal",
 "education": "pcc",
 "culture": "depot",
 "history": "rosemount",
 "places": "riverwalk",
 "recreation": "carousel",
 "media": "chieftain",
 "solutions": "recovered-heat",
 "kos": "rawlings",
 "ai": "ai",
 "ai-rights": "rights"
};
const pathFor=name=>"/assets/pueblo-illustrations/header-style-"+name+"-20261231.webp";
export function projectSubjectArt({read,write}){
 const byTopic=new Map(Object.entries(subjectEditionArt).map(([topic,name])=>[topic,pathFor(name)]));
 assert.equal(byTopic.size,25);
 assert.equal(new Set(byTopic.values()).size,25,'Distinct subject artwork');
 for(const [id,src] of byTopic)assert(read(src.slice(1)).length>0,'Missing subject edition artwork: '+id);
 for(const homeRoute of ['index.html','v2/index.html']){
  const seen=new Set(),home=read(homeRoute);
  const updated=home.replace(/<a\b[^>]*\bdata-subject-card\b[^>]*>[\s\S]*?<\/a>/g,card=>{
   const topic=card.match(/\bdata-topic="([a-z0-9-]+)"/)?.[1];const src=byTopic.get(topic);
   assert(src&&!seen.has(topic),'Unmatched subject artwork: '+topic);seen.add(topic);
   const pattern=/<(?:span|img)\b[^>]*\bclass="art(?: [^"]*)?"[^>]*>(?:<\/span>)?/;
   assert(pattern.test(card),'Original tile art container '+topic);
   return card.replace(pattern, '<img class="art qp-dedicated-art qp-header-style-subject" src="'+src+'" alt="" loading="lazy" decoding="async" title="Pueblo editorial illustration; not a photograph or current conditions.">');
  });
  assert.equal(seen.size,25);write(homeRoute,updated);
 }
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
  return `<details class="ke-illustrated-subject"><summary><img src="${src}" alt="" width="623" height="623" loading="lazy" decoding="async"><span>${label}</span></summary><p class="eyebrow">Start here</p>${quick}<h3>Plain-language explanation</h3>${plain}<details class="ke-depth"><summary>Deep dive: questions and topics</summary>${subjects}</details><details class="ke-depth"><summary>Full guide, evidence and related reading</summary>${links}</details>${readingPractice(topic)}</details>`;
 }));
 assert.equal(rendered,25);
 write(route,updated.replace('</h2><p>25 guides','</h2><p><a href="/#pueblo-photo-credits">Artwork sources and illustration notes</a></p><p>25 guides'));
 for(const [topic,src] of byTopic){
  for(const path of ["v2/read/subject-"+topic+".html","v2/kos/"+topic+".html"]){
   const page=read(path);const hero=/<img class="qp-story-picture" src="\/assets\/subject-icons\/[^"]+"[^>]*>/;
   // Distinct documentary illustrations continue to be available in their original credited placements.
   if(!hero.test(page))continue;
   const out=page.replace(hero,'<img class="qp-story-picture qp-header-style-subject" src="'+src+'" alt="" loading="lazy" decoding="async" title="Editorial subject illustration; see artwork credits.">');
   write(path,out.replace('</main>','<p class="qp-art-note"><a href="/#pueblo-photo-credits">Artwork sources and illustration notes</a></p></main>'));
  }
 }
 write('v2/knowledge-explorer.css',read('v2/knowledge-explorer.css')+`
#all-subjects .ke-depth{margin-inline-start:.35rem}
.ke-reading-practice{border-inline-start:3px solid var(--gold);padding:.25rem .8rem;margin:1rem 0}
/* Subject illustrations are full-width visual entrances; reading tiers remain available. */
#all-subjects{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.7rem}
#all-subjects > :not(.ke-illustrated-subject),#all-subjects .ke-illustrated-subject[open]{grid-column:1/-1}
#all-subjects .ke-illustrated-subject{margin:0;min-width:0;padding:0;overflow:hidden;border:1px solid #d5b373;border-radius:.55rem;background:#231d40}
#all-subjects .ke-illustrated-subject>summary{position:relative;display:grid;grid-template:1fr/minmax(0,1fr);align-items:end;aspect-ratio:1;gap:0;padding:0;isolation:isolate;overflow:hidden;list-style:none}
#all-subjects .ke-illustrated-subject[open]>summary{aspect-ratio:3/1}
#all-subjects .ke-illustrated-subject[open]>:not(summary){margin-inline:.75rem}
@media(max-width:700px){#all-subjects{grid-template-columns:repeat(2,minmax(0,1fr));gap:.4rem}}
#all-subjects .ke-illustrated-subject>summary::-webkit-details-marker{display:none}
#all-subjects .ke-illustrated-subject>summary::after{content:"+";position:absolute;top:.35rem;right:.35rem;display:grid;place-items:center;width:1.7rem;height:1.7rem;background:#38205e;border-radius:50%;border:1px solid #ffcf7d;color:#fff1c4;font-size:1.3em}
#all-subjects .ke-illustrated-subject[open]>summary::after{content:"−"}
#all-subjects .ke-illustrated-subject>summary img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1;border-radius:0}
#all-subjects .ke-illustrated-subject>summary span{grid-area:1/1;align-self:end;min-width:0;padding:.85rem .45rem .5rem;background:linear-gradient(transparent,#18102deb 45%);color:#fff1c4;font-weight:700;line-height:1.2;overflow-wrap:break-word}
#all-subjects .ke-illustrated-subject>summary:focus-visible{outline:2px solid currentColor;outline-offset:2px}
`);
}

// Apply the same visual system to generic story images. Keep actual credited local artwork,
 // specialized report illustrations and originals intact. Avoid repeated images within a page.
const iconThemes={"agriculture":"chile","budgets":"ledger","community-action":"help","economy":"steel","education-health":"pcc","elections":"cityhall","future":"ai","government":"cityhall","healthcare":"health","heritage":"rosemount","housing":"neighborhood","industrial-investment":"steel","learning":"pcc","legal-accountability":"court","passenger-rail":"depot","research-tools":"rawlings","safety":"fire","state-federal":"federal","surveillance":"rights","transport":"bus","twin":"recovered-heat","utility-rates":"utilities","water-energy":"lake","wildfire-recovery":"fire","winter-housing":"neighborhood"};
export function projectEditorialStoryArt({read,write,paths}){
 const receipt={schema:"qp.header-style-art.v1",edition:"2026-12-31",subjectMap:subjectEditionArt,scanned:0,replaced:0,retainedForDistinctness:0,originalAssetsPreserved:true,policy:"Editorial artwork, not photographs or actual conditions; no evidence, text or historical image deleted."};
 for(const route of paths.filter(x=>/^v2\/.*\.html$/.test(x))){
  const html=read(route);let changed=0;
  const existing=new Set([...html.matchAll(/<img\b[^>]*src="(\/assets\/pueblo-illustrations\/header-style-[^"]+)"/g)].map(m=>m[1]));
  const out=html.replace(/<img\b[^>]*class="[^"]*\b(?:qp-story-picture|qp-mode-art)\b[^"]*"[^>]*src="(\/assets\/subject-icons\/([a-z0-9-]+)\.webp)"[^>]*>/g,(tag,original,key)=>{
   const n=iconThemes[key];if(!n)return tag;
   receipt.scanned++;
   const src=pathFor(n);
   if(existing.has(src)){receipt.retainedForDistinctness++;return tag;}
   assert(read(src.slice(1)).length>0,'Missing editorial illustration '+n);
   existing.add(src);changed++;receipt.replaced++;
   return tag.replace('src="'+original+'"','src="'+src+'" data-original-art-src="'+original+'"').replace(/\bwidth="192" height="192"/,'width="623" height="623"');
  });
  if(changed)write(route,out.includes('href="/#pueblo-photo-credits"')?out:out.replace('</main>','<p class="qp-art-note"><a href="/#pueblo-photo-credits">Artwork sources and illustration notes</a></p></main>'));
 }
 write('v2/research/header-style-art-receipt.v1.json',JSON.stringify(receipt,null,2)+'\n');
 return receipt;
}
