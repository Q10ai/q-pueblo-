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
export function cleanHistoricPage(legacyPath,source,{asOf='2026-11-22'}={}){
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
  .replace(/<input\b[^>]*>/gi,' ')
  .replace(/<\/?(?:p|h[1-6]|li|ul|ol|section|article|div|table|tr|td|th|blockquote|details|summary|figure|figcaption|br|hr)\b[^>]*>/gi,'\n')
  .replace(/<[^>]*>/g,' ');
 const body=text(raw);
 if(body.length<20)throw Error('No substantive archival content');
 const paragraphs=body.slice(0,400000).split(/\n+/).map(x=>x.trim()).filter(x=>x.length>1);
 const wasTruncated=body.length>400000;
 const content=paragraphs.map(x=>'<p>'+escaped(x)+'</p>').join('\n');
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
  '<p class="micro">Original public route: /'+escaped(legacyPath)+' · Original content SHA-256: '+sourceHash+
  ' · Archival migration edition: '+escaped(asOf)+'</p>'+
  '<section class="archive-text"><h2>Preserved historical reading</h2>'+content+
  (wasTruncated?'<p class="micro">Full original source exceeded the safe public archival reader size; additional content requires original-file review.</p>':'')+
  '</section>'+sources+'<p><a href="/v2/kos/ask.html">Investigate this topic with KOS</a> · <a href="/v2/kos/sources.html">Evidence standards</a></p>'+
  '</main><footer class="site-footer"><div class="wrap">Q Pueblo · Historical record, not a verified current update</div></footer></body></html>\n';
 return {html,originalTitle,originalHash:sourceHash,
         externalSourceLinkCount:links.length,bodyCharacters:body.length,truncated:wasTruncated,
         originalRoute:'/'+legacyPath};
}
