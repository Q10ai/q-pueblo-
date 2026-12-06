// QPueblo build-time adapter for Q10's approved asset registry. No provider/network calls.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {validateProject} from './q10-visual-engine.mjs';
const norm=s=>String(s||'').replace(/&amp;|&#38;/gi,' and ').replace(/&#39;|&apos;|[’']/g,'').replace(/<[^>]*>/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const attr=(html,k)=>html.match(new RegExp('\\b'+k+'="([^"]*)"'))?.[1]||'';
const aliases={
 'subject-money':['public money finance','public money and finance'],
 'subject-governance':['governance accountability','governance and accountability'],
 'subject-now':['whats happening now'],
 'subject-kos':['questions answers','questions and answers'],
 'visual-money':['follow public money'],'visual-decisions':['who decides'],
 'visual-connected':['interconnections'],'visual-sources':['compare source coverage'],
 'bessemer-creativity':['bessemer creativity hub'],'contracts':['contracts public assets'],
 'discovery-market':['things to do eat see create','things to do eat see and create'],
 'discovery-learning':['learn play','learn and play'],'discovery-entities':['regional entities roles','regional entities and roles'],
 'discovery-help':['find help take part','find help and take part'],
 'aspen-recovery':['aspen acres fire recovery and regional impact'],
 'atlas':['regional atlas from ants to the universe'],
 'subject-recreation':['youth activities sports and recreation','youth activities sports recreation'],
 'subject-places':['pueblo places and population','pueblo places population'],
 'contact-accessibility':['website feedback accessibility','website feedback and accessibility'],
 'public-technology':['the invisible systems of pueblo']
};
function identify(block,slots){
 const opening=block.slice(0,block.indexOf('>')+1),cls=attr(opening,'class');
 const href=attr(opening,'href').replace(/^\.\//,'/v2/');
 const record=attr(opening,'data-record-href');
 const label=norm(block.match(/<strong[^>]*>([\s\S]*?)<\/strong>/)?.[1]);
 if(cls.includes('qp-top10-tile')){const slug=(record.match(/#issue-([a-z0-9-]+)/)||[])[1];return slots.find(s=>s.id==='priority-'+slug);}
 if(cls.includes('qp-restored-visual-tile')){const id=(href.match(/#visual-([a-z-]+)/)||[])[1];return slots.find(s=>s.id==='visual-'+id);}
 if(cls.includes('subject-tile')&&!cls.includes('qp-contact-tile')&&!cls.includes('qp-finance-feature')&&!cls.includes('qp-discovery-tile')){const direct=slots.filter(s=>s.id.startsWith('subject-')&&s.route===href);if(direct.length===1)return direct[0];}
 const candidates=slots.filter(s=>[s.label,...(s.aliases||[]),...(aliases[s.id]||[])].map(norm).includes(label));
 return candidates.length===1?candidates[0]:null;
}
// Find one complete artwork element, including nested SVG crops and visual fallbacks.
// A regex ending at the first </span> cannot safely replace the old nested sprite wrapper.
function artworkRange(block){
 const tags=/<(?:img|span)\b[^>]*>/g;
 for(const m of block.matchAll(tags)){
  const cls=attr(m[0],'class').split(/\s+/);
  if(!cls.some(x=>['art','qp-top10-art','qp-contact-picture','qp-research-picture','qp-support-art','qp-visual-art-slot','qp-news-picture'].includes(x)))continue;
  if(m[0].startsWith('<img'))return {start:m.index,end:m.index+m[0].length,classes:cls};
  const start=m.index,innerStart=start+m[0].length;
  const spans=/<\/?span\b[^>]*>/g;spans.lastIndex=innerStart;let depth=1,t;
  while((t=spans.exec(block))){depth+=t[0].startsWith('</')?-1:1;if(depth===0)return {start,end:spans.lastIndex,classes:cls};}
  throw Error('Unclosed artwork element');
 }
 return null;
}
export function applyApprovedVisuals(html,project,active){
 const counts=new Map();
 const replace=block=>{
  const s=identify(block,project.slots);if(!s||!active[s.id])return block;
  const range=artworkRange(block);if(!range)throw Error('Approved visual missing artwork slot: '+s.id);
  const classes=range.classes.filter(c=>c&&!/^qp-(?:original-scene|isolated-scene)$/.test(c)&&!/^art-\d+$/.test(c)).join(' ');
  const visual=range.classes.includes('qp-visual-art-slot');
  const img='<img class="'+(visual?'qp-visual-picture qp-dedicated-art':classes+' qp-dedicated-art')+'" src="/'+s.asset.replace(/^public\//,'')+'" width="'+(active[s.id].width||768)+'" height="'+(active[s.id].height||768)+'" alt="" loading="lazy" decoding="async" title="Conceptual illustration; not a documentary photograph.">';
  const fallback=visual?(block.slice(range.start,range.end).match(/<svg\b[\s\S]*?<\/svg>/)?.[0]||''):'';
  const replacement=visual?'<span class="qp-visual-art-slot" aria-hidden="true">'+fallback+img+'</span>':img;
  const next=block.slice(0,range.start)+replacement+block.slice(range.end);
  counts.set(s.id,(counts.get(s.id)||0)+1);return next;
 };
 const output=html.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g,b=>/class="[^"]*(?:subject-tile|qp-top10-tile|qp-feature-tile|qp-restored-visual-tile|qp-discovery-tile)/.test(b)?replace(b):b)
 .replace(/<details\b[^>]*class="[^"]*qp-contact-tile[^"]*"[^>]*>\s*<summary\b[\s\S]*?<\/summary>/g,replace);
 for(const id of Object.keys(active))if(counts.get(id)!==1)throw Error('Approved image must map to exactly one homepage slot: '+id+' ('+(counts.get(id)||0)+')');
 return output;
}
export function projectQ10Visuals({read,write,sourceRoot}){
 const project=validateProject(JSON.parse(fs.readFileSync(path.resolve('data/q10-visual-project.json'),'utf8')));
 const active=JSON.parse(fs.readFileSync(path.resolve('data/q10-visual-active.json'),'utf8'));
 const hashes=new Set();
 for(const [id,r] of Object.entries(active)){const s=project.slots.find(x=>x.id===id);if(!s||s.asset!==r.asset)throw Error('Unknown active visual: '+id);
 const relative=s.asset.replace(/^public\//,'');const bytes=fs.readFileSync(path.join(sourceRoot,relative));
 if(sha(bytes)!==r.sha256||hashes.has(r.sha256))throw Error('Missing/duplicate approved asset: '+id);
 hashes.add(r.sha256);write(relative,bytes);}
 for(const route of ['index.html','v2/index.html'])write(route,applyApprovedVisuals(read(route),project,active));
}
