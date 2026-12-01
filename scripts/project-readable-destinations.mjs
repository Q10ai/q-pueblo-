// Public reading projection: preserve original files; never send an ordinary reading link to raw text.
import crypto from 'node:crypto';
const host='https://qpueblo.pages.dev';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rawExt=/\.(md|txt|json|csv)$/i;
function targetFor(href,page,available){
 try{
  const u=new URL(href.replaceAll('&amp;','&'),host+'/'+page);
  if(u.origin!==host)return null;
  const p=decodeURIComponent(u.pathname).slice(1);
  return available.has(p)&&rawExt.test(p)?p:null;
 }catch{return null;}
}
// Deliberately limited, escaped Markdown subset. No executable markup or remote embeds.
function inlineText(s){
 const re=/\[([^\]\n]+)\]\((https:\/\/[^\s<>]+?)\)(?=\s|$|[.,;:!?])|\*\*([^*\n]+)\*\*|`([^`\n]+)`/g;
 let html='',pos=0;
 for(const m of s.matchAll(re)){
  html+=esc(s.slice(pos,m.index));pos=m.index+m[0].length;
  if(m[1]!==undefined){
   try{const u=new URL(m[2]);if(u.protocol!=='https:'||u.username||u.password)throw Error('Unsafe URL');html+='<a href="'+esc(m[2])+'" rel="noopener noreferrer">'+esc(m[1])+'</a>';}catch{html+=esc(m[0]);}
  }else if(m[3]!==undefined)html+='<strong>'+esc(m[3])+'</strong>';
  else html+='<code>'+esc(m[4])+'</code>';
 }
 return html+esc(s.slice(pos));
}
export function renderTextSource(text){
 const lines=text.replace(/\r\n?/g,'\n').split('\n');
 let result='',block=[],list=null;
 const flush=()=>{if(block.length){result+='<p class="qp-source-paragraph">'+inlineText(block.join('\n'))+'</p>';block=[];}};
 const closeList=()=>{if(list){result+='</'+list+'>';list=null;}};
 const cells=s=>s.trim().replace(/^\|/,'').replace(/\|$/,'').split('|').map(c=>c.trim());
 const sep=s=>/^\s*\|?(?:\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?\s*$/.test(s||'')||/^\s*\|(?:\s*:?-{3,}:?\s*\|)+\s*$/.test(s||'');
 for(let i=0;i<lines.length;i++){
  const line=lines[i],h=line.match(/^(#{1,6})\s+(.+)$/),li=line.match(/^\s*(?:(\d+)[.)]|[-*+])\s+(.+)$/);
  if(h){flush();closeList();const n=Math.min(6,h[1].length+1);result+='<h'+n+'>'+inlineText(h[2])+'</h'+n+'>';}
  else if(line.trim().startsWith('|')&&sep(lines[i+1])){
   const heads=cells(line);let end=i+2,rows=[];
   while(end<lines.length&&lines[end].trim().startsWith('|')&&cells(lines[end]).length===heads.length){rows.push(cells(lines[end]));end++;}
   flush();closeList();
   result+='<div class="qp-source-table-scroll" role="region" aria-label="Research table" tabindex="0"><table><thead><tr>'+heads.map(c=>'<th scope="col">'+inlineText(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(c=>'<td>'+inlineText(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';i=end-1;
  }else if(li){
   flush();const kind=li[1]?'ol':'ul';if(kind!==list){closeList();list=kind;result+='<'+kind+(kind==='ol'&&Number(li[1])!==1?' start="'+Number(li[1])+'"':'')+'>';}
   result+='<li>'+inlineText(li[2])+'</li>';
  }else if(!line.trim()){flush();closeList();}else{closeList();block.push(line);}
 }
 flush();closeList();return result;
}
export function projectReadableDestinations({read,write,paths}){
 const available=new Set(paths),readers=new Map();let downloads=0,readingLinks=0,pagesChanged=0;
 function readingRoute(p){
  if(readers.has(p))return readers.get(p);
  const id=crypto.createHash('sha256').update(p).digest('hex').slice(0,16);
  const route='v2/source-reader/'+id+'.html';
  const source=read(p),title=source.match(/^#\s+(.+)$/m)?.[1]?.trim()||p.split('/').pop().replace(/\.(md|txt)$/i,'').replaceAll('-',' ');
  write(route,'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+' | Q Pueblo</title><link rel="stylesheet" href="/v2/site.css"></head><body><a class="skip" href="#main">Skip to content</a><header class="site"><div class="wrap nav-inner"><a class="brand" href="/">Q Pueblo</a><nav class="nav-links" aria-label="Main navigation"><a href="/v2/library.html">Research library</a><a href="/v2/kos/index.html">Topics</a></nav></div></header><main id="main" class="wrap story-shell qp-source-reader"><p class="eyebrow">Original research text · readable edition</p><h1>'+esc(title)+'</h1><p>Original dated research, presented for reading. Formatting only; this is not a new finding or a fresh verification. The original file is unchanged.</p><p><a href="/'+esc(p)+'" download>Download original '+p.split('.').pop().toUpperCase()+' file</a></p><article aria-label="Original research text">'+renderTextSource(source)+'</article><p><a href="/v2/library.html">Return to the research library</a></p></main></body></html>');
  readers.set(p,route);return route;
 }
 for(const page of paths.filter(p=>p.endsWith('.html'))){
  const original=read(page);
  const updated=original.replace(/<a\b([^>]*?)>([\s\S]*?)<\/a>/gi,(whole,attrs,body)=>{
   const h=attrs.match(/\bhref\s*=\s*(["'])(.*?)\1/i);if(!h)return whole;
   const p=targetFor(h[2],page,available);if(!p)return whole;
   const ext=p.split('.').pop().toUpperCase();
   const isDownload=/(?:^|\s)download(?:\s|=|$)/i.test(attrs)||/\bdownload\b/i.test(body.replace(/<[^>]*>/g,' '));
   if(!isDownload&&(ext==='MD'||ext==='TXT')){
    readingLinks++;const route=readingRoute(p);
    return '<a'+attrs.replace(h[0],'href="/'+route+'"')+'>'+body+'</a>';
   }
   downloads++;
   const next=/(?:^|\s)download(?:\s|=|$)/i.test(attrs)?attrs:attrs+' download';
   const label=(isDownload?body:'Download '+body)+(/\b(?:JSON|CSV|TXT|MD|Markdown)\b/i.test(body.replace(/<[^>]*>/g,' '))?'':' <span class="micro">('+ext+' file)</span>');
   return '<a'+next+'>'+label+'</a>';
  });
  if(updated!==original){write(page,updated);pagesChanged++;}
 }
 // Search/navigation records must also lead to HTML, not to a raw text asset.
 const index='v2/library-index.v1.json';
 if(available.has(index)){
  const j=JSON.parse(read(index));let changed=0;
  for(const d of j.documents||[]){
   if(typeof d.url!=='string')continue;
   const p=targetFor(d.url,index,available);
   if(p&&/\.(md|txt)$/i.test(p)){d.url='/'+readingRoute(p);changed++;}
   else if(p)throw Error('Raw data search destination requires explicit reader mapping: '+d.url);
  }
  if(changed)write(index,JSON.stringify(j,null,2)+'\n');
 }
 const finalPaths=[...paths,...readers.values()];
 for(const page of finalPaths.filter(p=>p.endsWith('.html'))){
  for(const m of read(page).matchAll(/<a\b([^>]*?)>/gi)){
   const attrs=m[1],h=attrs.match(/\bhref\s*=\s*(["'])(.*?)\1/i);
   if(h&&targetFor(h[2],page,available)&&!/(?:^|\s)download(?:\s|=|$)/i.test(attrs))throw Error('Raw file reading link: '+page+' '+h[2]);
  }
 }
 const receipt={schema:'qp.readable-destinations.v1',pagesScanned:paths.filter(p=>p.endsWith('.html')).length,pagesChanged,readingLinks,downloads,readers:[...readers].map(([source,reader])=>({source,reader}))};
 write('v2/readable-destinations-receipt.json',JSON.stringify(receipt,null,2)+'\n');console.log('QP_READABLE_DESTINATIONS '+JSON.stringify(receipt));
 return receipt;
}
