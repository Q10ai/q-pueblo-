/* Migrate PREVIOUSLY-PUBLIC historical HTML to clean text-only reader pages.
 * Never imports legacy JS, styles, iframes, forms, scripts, handlers, API calls,
 * graphics, or historical text as CURRENT findings. Archive is noindex.
 * Entire source bytes remain represented by a SHA256 continuity receipt.
 *
 * A public page is NOT independently source-verified just because it used to
 * be served. Original author/title/source context is explicitly retained.
 */
import {createHash} from 'node:crypto';

const escaped=s=>String(s).replace(/[&<>"']/g,c=>
 ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function decode(s){
 const chars={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',mdash:'—',ndash:'–',
  hellip:'…',ldquo:'“',rdquo:'”',lsquo:'‘',rsquo:'’',bull:'•',copy:'©',reg:'®'};
 return String(s).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,(raw,key)=>{
  const k=key.toLowerCase();
  if(chars[k])return chars[k];
  let n=k[0]==='#'?(k[1]==='x'?parseInt(k.slice(2),16):parseInt(k.slice(1),10)):0;
  return n>31&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):' ';
 });
}
const text=s=>decode(String(s||'').replace(/<[^>]*>/g,' ')
 .replace(/[ \t\r\f\v]+/g,' ').replace(/ *\n */g,'\n')).trim();
function priorMain(source){
 const match=source.match(/<main\b[^>]*>([\s\S]*?)<\/main\s*>/i);
 return match?match[1]:'';
}
function safePublicLink(value){
 try{
  const u=new URL(value);
  const host=u.hostname.toLowerCase();
  if(u.protocol!=='https:'||!host||u.username||u.password||u.hash||
   host==='localhost'||host.endsWith('.internal')||host.endsWith('.local')||
   /^(?:127\.|10\.|192\.168\.|169\.254\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(host))return null;
  if([...u.searchParams.keys()].some(k=>/^(token|key|api_key|secret|signature|password|access_token|sig|auth)$/i.test(k)))
   return null;
  return u.href;
 }catch{return null;}
}

/* Rebuild public reading navigation with only inert semantic markup.
 * Exact graph IDs and reading routes are resolved against the published index.
 * A historical source lead is not evidence of the underlying allegation. */
function readingNavigation(raw,legacyPath,context={}){
 const docs=context.documents||[], graph=context.graph||{}, groups=context.groups||[];
 const byURL=new Map(docs.map(d=>[d.url,d]));
 const byId=new Map(docs.map(d=>[d.id,d]));
 const ids=new Set([...raw.matchAll(/\bid=["']([a-zA-Z0-9_-]{1,100})["']/g)].map(m=>m[1]));
 const a=(url,label)=>'<a href="'+escaped(url)+'">'+escaped(label)+'</a>';
 const p=s=>s?'<p>'+escaped(s)+'</p>':'';
 const ask=label=>'/v2/kos/ask.html?q='+encodeURIComponent(label.slice(0,180));
 function resolve(href,label){
  if(/^#[a-zA-Z0-9_-]{1,100}$/.test(href)&&ids.has(href.slice(1)))return {url:href,group:legacyPath==='priorities.html'?groups.find(g=>g.id===href.slice(1)):null};
  const external=safePublicLink(href);
  if(external)return {url:external};
  if(!/^(?:\/|\.\/|\.\.\/)?[a-zA-Z0-9_./-]+\.html(?:[?#][a-zA-Z0-9_=&%.-]+)?$/.test(href))return {url:ask(label)};
  let u;try{u=new URL(href,'https://qpueblo.pages.dev/'+legacyPath);}catch{return {url:ask(label)};}
  const issue=u.pathname==='/connections.html'&&u.searchParams.get('issue');
  const entity=u.pathname==='/governance-entities.html'&&u.searchParams.get('entity');
  const key=issue?'connected:'+issue:entity?'entity:'+entity:null;
  if(key&&byId.has(key)){
   const record=issue?(graph.issues||[]).find(x=>x.id===issue):(graph.entities||[]).find(x=>x.id===entity);
   return {url:byId.get(key).url,doc:byId.get(key),record};
  }
  const doc=byURL.get(u.pathname);
  if(doc)return {url:doc.url,doc};
  return {url:ask(label)};
 }
 function mini(label,href){
  const x=resolve(href,label),r=x.record,d=x.doc,g=x.group;
  let body='';
  if(g){
   body+=p(g.reason)+p('Explore the available research, connected issues and organizations below. Editorial ordering is from the earlier regional priority review, not a measured ranking.');
  }else if(r){
   body+=p(r.title?'Earlier research identifies this as a question for review: '+r.title+'.':'The regional index identifies '+r.name+' as an organization or stakeholder label.');
   body+=p('Recorded status: '+(r.state||r.identity_state||'Not established')+'. Source date: '+(r.source_date||'Not recorded')+'.');
   if(r.needed)body+=p('What is still needed to establish the answer: '+r.needed+'.');
   if(r.edges?.length){const names=r.edges.map(e=>(graph.entities||[]).find(n=>n.id===e.entity_id)?.name).filter(Boolean);if(names.length)body+=p('Recorded connections (not proof of responsibility): '+[...new Set(names)].join(', ')+'.');}
   const url=safePublicLink(r.source_url||'');if(url)body+='<p>'+a(url,'Original public source lead')+'</p>';
  }else if(d){
   body+=p('Earlier published reading: '+d.title+'. '+(d.edition?'Edition: '+d.edition+'. ':'')+(d.status||'Source status not recorded')+'.');
   body+=p('Open the complete earlier report for its substantive findings. This index entry is not an answer or a new fact-check.');
  }else{
   body+=p('Q Pueblo does not have an exact, verified mini-report mapped to this entry. The linked source or related published research remains available; no answer has been invented.');
  }
  body+='<p>'+a(x.url,g?'Open this priority':r?'Read the exact record':d?'Read the complete earlier report':'Open available information')+' · '+a(ask(label),'Explore related Q Pueblo research')+'</p>';
  const productUrl=ask(label)+(d?.id?'&record='+encodeURIComponent(d.id):'')+'#qified';
  body+='<p>'+a(productUrl,'Make a Qified product about this topic')+'</p>';
  return '<details class="qp-kos-popout"><summary>'+escaped(label)+'</summary><div class="qp-kos-mini">'+body+'</div></details>';
 }
 const stored=[];
 const token=html=>{stored.push(html);return '\uE000'+(stored.length-1)+'\uE001';};
 // Only simple, single-link list items are converted into native, accessible popouts.
 // A list item can contain a source citation ID or trailing source context.
 // Do not let a single-link match consume adjacent items or erase source IDs.
 raw=raw.replace(/<li\b([^>]*)>\s*<a\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>((?:(?!<\/?(?:a|li)\b)[\s\S])*?)<\/a>\s*<\/li>/gi,(all,attrs,href,label)=>{
  const id=attrs.match(/\bid=["']([a-zA-Z0-9_-]{1,100})["']/)?.[1];
  const external=safePublicLink(decode(href));
  // Keep citation anchors and direct evidence links; avoid an unnecessary
  // popout, redundant search and Qified prompt for each citation.
  if(id||external)return all;
  return '<li>'+token(mini(text(label),decode(href)))+'</li>';
 });
 raw=raw.replace(/<a\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi,(all,href,label)=>token(a(resolve(decode(href),text(label)).url,text(label))));
 const allowed=new Set(['p','h1','h2','h3','h4','h5','h6','li','ul','ol','section','article','div','table','thead','tbody','tr','td','th','blockquote','details','summary','figure','figcaption','br','hr','strong','em','b','i']);
 return raw.split(/(<[^>]*>)/g).map(part=>{
  if(part.startsWith('<')){
   const m=part.match(/^<(\/?)([a-z0-9]+)\b[^>]*>$/i);if(!m||!allowed.has(m[2].toLowerCase()))return '';
   const tag=m[2].toLowerCase();if(m[1])return '</'+tag+'>';
   const id=part.match(/\bid=["']([a-zA-Z0-9_-]{1,100})["']/);
   return '<'+tag+(id?' id="'+id[1]+'"':'')+'>';
  }
  return escaped(decode(part)).replace(/\uE000(\d+)\uE001/g,(_,n)=>stored[Number(n)]||'');
 }).join('');
}

export function cleanHistoricPage(legacyPath,source,{asOf='2026-11-22',context={}}={}){
 if(!/^(?:research\/)?[a-z0-9][a-z0-9_.-]{1,120}\.html$/.test(legacyPath)||
  ['index.html','404.html'].includes(legacyPath)||
  typeof source!=='string'||source.length>1500000)throw Error('Unapproved bounded public archive page');
 const sourceHash=createHash('sha256').update(source,'utf8').digest('hex');
 const originalTitle=text(source.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]||legacyPath).slice(0,180);
 let raw=priorMain(source);
 if(!raw)throw Error('Legacy source has no identifiable main content');
 const links=[];
 for(const m of raw.matchAll(/<a\b[^>]*\bhref\s*=\s*["']([^"']+)["']/gi)){
  const u=safePublicLink(decode(m[1]));
  if(u&&!links.includes(u)&&links.length<60)links.push(u);
 }
 raw=raw
  .replace(/<!--[\s\S]*?-->/g,' ')
  .replace(/<(script|style|noscript|template|svg|iframe|object|embed|form|button|select|textarea|canvas|video|audio|nav|header|footer)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,' ')
  .replace(/<input\b[^>]*>/gi,' ');
 // Historical index metadata remains in the underlying record, not in the title.
 if(legacyPath==='issues.html'){
  raw=raw.replace(/<summary>\s*<span class="issue-number">([^<]+)<\/span>\s*<span class="issue-title">([\s\S]*?)<\/span>\s*<span class="record-tag">([^<]+)<\/span>\s*<\/summary>/g,(_,id,title,count)=>'<summary>'+title+'</summary><p><small>Historical record: '+id+' · '+count+'</small></p>');
  raw=raw.replace(/<p class="metadata">([\s\S]*?)<\/p>/g,(_,body)=>'<details><summary>Historical record details</summary><p>'+body.replace(/<\/span>\s*<span>/g,'</span> · <span>')+'</p></details>');
 }
 const structured=readingNavigation(raw,legacyPath,context);
 raw=raw
  .replace(/<\/?(?:p|h[1-6]|li|ul|ol|section|article|div|table|tr|td|th|blockquote|details|summary|figure|figcaption|br|hr)\b[^>]*>/gi,'\n')
  .replace(/<[^>]*>/g,' ');
 const body=text(raw);
 if(body.length<20)throw Error('No substantive archival content');
 const paragraphs=body.slice(0,400000).split(/\n+/).map(x=>x.trim()).filter(x=>x.length>1);
 const wasTruncated=body.length>400000;
 const content=wasTruncated?paragraphs.map(x=>'<p>'+escaped(x)+'</p>').join('\n'):structured;
 const sources=links.length?'<section aria-label="Original outbound references"><h2>Original public outbound references</h2><p>Links were present in the historical public page and have not been independently rechecked. They are not a certification of factual support.</p><ol>'+
  links.map(u=>'<li><a rel="noopener noreferrer external" href="'+escaped(u)+'">'+escaped(u)+'</a></li>').join('')+'</ol></section>':'';
 const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
  '<meta name="robots" content="noindex, follow"><title>'+escaped(originalTitle)+' — historical public edition | Q Pueblo</title>'+
  '<link rel="stylesheet" href="/v2/site.css"><link rel="icon" href="/assets/pueblo-mark.webp">'+
  '</head><body><a class="skip" href="#main">Skip to content</a><header class="site">'+
  '<div class="wrap nav-inner"><a class="brand" href="/v2/index.html">Q Pueblo</a><nav class="nav-links" aria-label="Main navigation"><a href="/v2/kos/ask.html">Ask KOS</a><a href="/v2/library.html">Current research library</a></nav></div></header>'+
  '<main id="main" class="wrap story-shell" data-migration="source-hash-verified-text-only">'+
  '<p class="eyebrow">Previously public historical edition · Not a current verified finding</p><h1>'+escaped(originalTitle)+'</h1>'+
  '<p class="kos-qualifier"><strong>Historical public-page preservation.</strong> This text was extracted from the earlier Q Pueblo publication, without its JavaScript or old frontend. It is not updated, independently reverified, or approved as current legal, financial, civic, medical or policy advice. Use current original records before making decisions.</p>'+
  '<details class="archive-provenance"><summary>Edition and technical source details</summary><p class="micro">Original public route: /'+escaped(legacyPath)+' · Original content SHA-256: '+sourceHash+
  ' · Archival migration edition: '+escaped(asOf)+'</p></details>'+
  '<section class="archive-text"><h2>Preserved historical reading</h2>'+content+
  (wasTruncated?'<p class="micro">Full original source exceeded the safe public archival reader size; additional content requires original-file review.</p>':'')+
  '</section>'+sources+'<p><a href="/v2/kos/ask.html">Investigate this topic with KOS</a> · <a href="/v2/kos/sources.html">Evidence standards</a></p>'+
  '</main><footer class="site-footer"><div class="wrap">Q Pueblo · Historical record, not a verified current update</div></footer></body></html>\n';
 return {html,originalTitle,originalHash:sourceHash,
         externalSourceLinkCount:links.length,bodyCharacters:body.length,truncated:wasTruncated,
         originalRoute:'/'+legacyPath};
}
