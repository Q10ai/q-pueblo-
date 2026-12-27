// Shareable, text-edition PDFs generated only from the staged public paper registry.
// No network, private archive reads, remote assets, personal intake or new findings.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
const policy=createRequire(import.meta.url)('../public/v2/public-link-policy.js');
const origin='https://qpueblo.pages.dev';
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
const html=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const substitutions={'−':'-','←':'<-','↑':'[up]','→':'->','↓':'[down]','↔':'<->','↕':'[up/down]','↖':'[up-left]','↗':'[up-right]','↘':'[down-right]','↙':'[down-left]','≈':'~','≤':'<=','≥':'>=','\u00a0':' ','\u202f':' ','\u200b':'','\u00ad':'','\r':''};
const windows={'€':128,'‚':130,'ƒ':131,'„':132,'…':133,'†':134,'‡':135,'ˆ':136,'‰':137,'Š':138,'‹':139,'Œ':140,'Ž':142,'‘':145,'’':146,'“':147,'”':148,'•':149,'–':150,'—':151,'˜':152,'™':153,'š':154,'›':155,'œ':156,'ž':158,'Ÿ':159};
function normalized(s){
 return Array.from(String(s??'').normalize('NFC'),c=>substitutions[c]??c).join('').replace(/\t/g,'    ');
}
function literal(s){
 return '('+Array.from(normalized(s),c=>{
  const n=windows[c]??c.codePointAt(0);
  if(n===10||n===13)return ' ';
  if(n<32||n===127||n>255)throw Error('Unsupported PDF character U+'+c.codePointAt(0).toString(16));
  if(n>=128)return '\\'+n.toString(8).padStart(3,'0');
  return c==='\\'||c==='('||c===')'?'\\'+c:c;
 }).join('')+')';
}
function wrap(value,limit=82){
 const lines=[];
 for(const raw of normalized(value).split('\n')){
  let s=raw.trim();
  if(!s){lines.push('');continue;}
  while(s.length>limit){
   let end=s.lastIndexOf(' ',limit);
   if(end<1)end=limit;
   lines.push(s.slice(0,end));s=s.slice(end).trimStart();
  }
  lines.push(s);
 }
 return lines;
}
function https(value){
 try{const u=typeof value==='string'&&/^\/(?!\/)/.test(value)?new URL(value,origin):new URL(value);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href;}catch{}
 throw Error('Invalid registered public source URL');
}
export function renderPaperPdf(p){
 const pageURL=https(origin+p.url);
 const rows=[];
 const add=(s,style='body',url=null)=>wrap(s,style==='title'?53:82).forEach(text=>rows.push({text,style,url}));
 add(p.title,'title');
 add('Edition: '+p.edition,'label');
 add(p.status,'label');
 if(p.editionMeaning)add(p.editionMeaning);
 add('Read online: '+pageURL,'body',pageURL);
 add('Text edition of existing Q Pueblo research. Original dates and caveats apply; this is not a new audit, live finding, or interactive simulation. Direction arrows may be represented by equivalent text; the online edition preserves original symbols.');
 add('Source text SHA-256: '+digest(p.text),'body');
 add('');
 const hasCanonicalBibliography=p.id==='paper:human-creativity-ai-2026-12-21'&&p.sources.every(s=>p.text.includes(s.id+' — ')&&p.text.includes(s.url));
 if(hasCanonicalBibliography){
  for(const line of p.text.split('\n')){
   const source=p.sources.find(s=>line.startsWith(s.id+' — ')&&line.endsWith(s.url));
   if(source&&policy.classify(source.url).status!=='block'){
    add(line.slice(0,-source.url.length).trim());add(source.url,'body',https(source.url));
   }else add(line);
  }
 }else{
  add(p.text);
  add('');
  add('Registered original sources','title');
  if(!p.sources?.length)add('No independent source links were registered for this preserved edition; do not treat it as verified evidence.');
  for(const [i,s] of (p.sources||[]).entries()){
   add((i+1)+'. '+s.title,'label');
   if(policy.classify(s.url).status==='block'){add('Destination withheld under public link policy. Consult the original reading.');continue;}
   const url=https(s.url);add(url,'body',url);
  }
 }
 add('');
 add('Online corrections and updated editions: '+pageURL,'body',pageURL);
 // Pages use fixed-width, standard PDF fonts and a white paper background.
 // No external fonts, JavaScript, embedded files, forms or remote rendering.
 const chunks=[];let chunk=[],y=710;
 for(const row of rows){
  const h=row.style==='title'?22:row.text?14:8;
  if(y-h<55){chunks.push(chunk);chunk=[];y=710;}
  chunk.push({...row,y});y-=h;
 }
 if(chunk.length)chunks.push(chunk);
 const objects=['']; const obj=x=>{objects.push(x);return objects.length-1;};
 const catalog=obj(''),pages=obj(''),bodyFont=obj('<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>'),boldFont=obj('<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>');
 const pageIds=[];
 const draw=(text,x,y,font,size,color)=>'BT /'+font+' '+size+' Tf '+color+' rg 1 0 0 1 '+x+' '+y+' Tm '+literal(text)+' Tj ET\n';
 for(const [i,lines] of chunks.entries()){
  let stream='0.10 0.18 0.28 rg 0 748 612 44 re f\n'+draw('Q PUEBLO | INDEPENDENT REGIONAL RESEARCH',48,765,'F2',12,'1 1 1');
  const links=[];
  for(const row of lines){
   if(!row.text)continue;
   const size=row.style==='title'?15:10, font=row.style==='body'?'F1':'F2';
   stream+=draw(row.text,48,row.y,font,size,row.url?'0.05 0.27 0.48':'0.10 0.14 0.19');
   if(row.url)links.push(obj('<< /Type /Annot /Subtype /Link /Rect [48 '+(row.y-3)+' '+Math.min(564,48+row.text.length*size*0.6)+' '+(row.y+size)+'] /Border [0 0 0] /A << /S /URI /URI '+literal(row.url)+' >> >>'));
  }
  stream+='0.73 0.77 0.80 RG 48 43 m 564 43 l S\n'+draw('QPueblo | '+p.edition+' | '+(i+1)+' / '+chunks.length,48,27,'F1',9,'0.30 0.34 0.40');
  const content=obj('<< /Length '+Buffer.byteLength(stream,'ascii')+' >>\nstream\n'+stream+'endstream');
  pageIds.push(obj('<< /Type /Page /Parent '+pages+' 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 '+bodyFont+' 0 R /F2 '+boldFont+' 0 R >> >> /Contents '+content+' 0 R'+(links.length?' /Annots ['+links.map(n=>n+' 0 R').join(' ')+']':'')+' >>'));
 }
 objects[catalog]='<< /Type /Catalog /Pages '+pages+' 0 R >>';
 objects[pages]='<< /Type /Pages /Count '+pageIds.length+' /Kids ['+pageIds.map(n=>n+' 0 R').join(' ')+'] >>';
 const info=obj('<< /Title '+literal(p.title)+' /Author (Q Pueblo) /Subject (Dated public research text edition) >>');
 let pdf='%PDF-1.4\n',offsets=[0];
 for(let i=1;i<objects.length;i++){offsets.push(Buffer.byteLength(pdf,'ascii'));pdf+=i+' 0 obj\n'+objects[i]+'\nendobj\n';}
 const xref=Buffer.byteLength(pdf,'ascii');
 pdf+='xref\n0 '+objects.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+objects.length+' /Root '+catalog+' 0 R /Info '+info+' 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
 return Buffer.from(pdf,'ascii');
}
export function projectShareablePdfs({out,read,write}){
 const load=route=>JSON.parse(read(route));
 const authored=load('v2/research-papers.v1.json').papers;
 const recovered=load('v2/research/knowledge-editions.v1.json').papers;
 const aspen=load('v2/research/aspen-acres-packets.v1.json').papers;
 const integrity=load('v2/research/edition-integrity.v1.json').records;
 const subjects=load('v2/subjects.v1.json').subjects;
 const byId=new Map(integrity.map(x=>[x.id,x]));
 const labels=new Map(subjects.map(x=>[x.slug,x.title]));
 labels.set('other','Additional research and archives');
 const entries=[],seen=new Set(),skipped=[],touched=new Map();
 const pools=[['authored',authored],['recovered',recovered],['aspen',aspen]];
 for(const [collection,records] of pools){
  if(!Array.isArray(records)||!records.length)throw Error('Missing public edition collection: '+collection);
  for(const p of records){
   if(!/^paper:[a-z0-9-]+$/.test(p.id)||!/^\/v2\/[a-z0-9/-]+\.html(?:#[a-zA-Z0-9_.:-]+)?$/.test(p.url)||!p.title||!p.status||!p.edition||!p.text||!Array.isArray(p.sources))throw Error('Incomplete public edition record: '+p.id);
   const slug=p.id.slice(6),[route,anchor]=p.url.slice(1).split('#'),pdfRoute='/v2/pdfs/'+slug+'.pdf';
   if(seen.has(slug))throw Error('Duplicate PDF identity: '+slug);seen.add(slug);
   const fail=reason=>{skipped.push({id:p.id,collection,reason});};
   if(!fs.existsSync(path.join(out,route))){fail('PUBLIC_READING_ROUTE_NOT_IN_STAGE');continue;}
   const h=touched.get(route)??read(route);
   if(anchor&&!h.includes('id="'+anchor+'"')&&!h.includes("id='"+anchor+"'")){fail('PUBLIC_READING_ANCHOR_NOT_IN_STAGE');continue;}
   let bytes;
   try{bytes=renderPaperPdf(p);}catch(err){
    // Never silently drop an entire text edition or replace an unsupported glyph.
    if(/^Unsupported PDF character/.test(err.message)){fail(err.message);continue;}throw err;
   }
   write(pdfRoute.slice(1),bytes);
   const link='<a href="'+html(pdfRoute)+'">Read or share PDF (text edition)</a>';
   if(!anchor){
    if(!/<\/h1>/i.test(h))throw Error('Public paper heading missing: '+route);
    touched.set(route,h.replace(/<\/h1>/i,'</h1><p class="qp-pdf-access">'+link+' · <a href="/v2/pdfs/index.html">All PDF reports</a></p>'));
   }else{
    // Add only at the registered original anchor, not every repeated topical placement.
    const open=new RegExp('<(?:div|article|section|details|h[1-6])\\b[^>]*\\bid=["\\x27]'+anchor.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&')+'["\\x27][^>]*>');
    if(open.test(h)){
     const tag=h.match(open)[0];
     if(!/^<h[1-6]\b/i.test(tag))touched.set(route,h.replace(open,m=>m+'<p class="qp-pdf-access">'+link+'</p>'));
    }
   }
   const targets=(byId.get(p.id)?.targets||[]).map(t=>t.split(':')[0]).filter(s=>labels.has(s));
   entries.push({id:p.id,title:p.title,edition:p.edition,status:p.status,web:p.url,pdf:pdfRoute,collection,subjects:[...new Set(targets)],primarySubject:targets[0]||'other',sourceTextSha256:digest(p.text),pdfSha256:digest(bytes),sources:p.sources.length,sourceGap:p.sources.length===0});
  }
 }
 for(const [route,h] of touched)write(route,h);
 if(!entries.length)throw Error('No shareable public paper PDFs generated');
 // Coverage and categories inherit existing IDs and crosswalks; do not count editions as unique investigations.
 const index='/v2/pdfs/index.html';
 const groups=[...labels].map(([slug,title])=>({slug,title,items:entries.filter(e=>e.primarySubject===slug)})).filter(g=>g.items.length);
 const toc=groups.map(g=>'<li><a href="#pdf-'+html(g.slug)+'">'+html(g.title)+' ('+g.items.length+')</a></li>').join('');
 const listing=groups.map(g=>'<section id="pdf-'+html(g.slug)+'"><h2>'+html(g.title)+'</h2><details><summary>Browse '+g.items.length+' PDF editions</summary><ol>'+g.items.sort((a,b)=>b.edition.localeCompare(a.edition)||a.title.localeCompare(b.title)).map(e=>'<li><h3>'+html(e.title)+'</h3><p>'+html(e.edition)+' · '+html(e.status)+(e.sourceGap?' · No registered source links':'')+'</p><p><a href="'+html(e.pdf)+'">Open PDF</a> · <a href="'+html(e.web)+'">Read online</a></p></li>').join('')+'</ol></details></section>').join('');
 write(index.slice(1),'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Shareable research PDFs | Q Pueblo</title><link rel="stylesheet" href="/v2/site.css"></head><body><a class="skip" href="#main">Skip to content</a><header class="site"><div class="wrap nav-inner"><a class="brand" href="/">Q Pueblo</a><nav aria-label="Navigation"><a href="/v2/library.html">Research library</a></nav></div></header><main id="main" class="wrap story-shell"><h1>Shareable research PDFs</h1><p>Open or share a dated PDF directly. These are text editions of existing public research, including preserved historical work, not new findings. Check dates and source gaps; use the web edition for interactive tools, artwork and subsequent corrections.</p><p>'+entries.length+' PDF editions available; '+skipped.length+' registered editions remain in PDF conversion review. Editions may cover the same issue.</p><nav aria-label="PDF report subjects"><h2>Browse by subject</h2><ul>'+toc+'</ul></nav>'+listing+'</main></body></html>\n');
 write('v2/pdfs/manifest.json',JSON.stringify({schema:'qp.public-pdf-library.v1',scope:'Registered authored, recovered public and Aspen public packet text editions',counts:{registered:seen.size,generated:entries.length,skipped:skipped.length},entries,skipped,versionBoundary:'Stable latest-edition URLs; source and PDF hashes identify an edition. Prior release retained by normal rollback; no permanent PDF history implied.'},null,2)+'\n');
 for(const g of groups){
  if(g.slug==='other')continue;
  const route='v2/kos/'+g.slug+'.html';if(!fs.existsSync(path.join(out,route)))continue;
  const h=read(route);
  if(/<\/h1>/i.test(h))write(route,h.replace(/<\/h1>/i,'</h1><p class="qp-pdf-access"><a href="'+index+'#pdf-'+html(g.slug)+'">Browse shareable PDFs in this subject</a></p>'));
 }
 for(const route of ['index.html','v2/index.html','v2/library.html']){
  const h=read(route);if(!/<\/main>/i.test(h))throw Error('PDF library entrance missing main: '+route);
  const section='<section class="section wrap"><h2>Shareable research reports</h2><p><a href="'+index+'">Browse PDF reports by subject</a> — read, print or share directly.</p></section>';
  if(route==='v2/library.html')write(route,h.replace(/<\/main>/i,section+'</main>'));
  else {
   const contact=/<section\b[^>]*id="contact-pueblo"[^>]*>/;
   if(!contact.test(h))throw Error('Preserve final homepage contact section: '+route);
   write(route,h.replace(contact,m=>section+m));
  }
 }
 return {registered:seen.size,generated:entries.length,skipped:skipped.length,sourceGapEditions:entries.filter(e=>e.sourceGap).length,subjectGroups:groups.length};
}
