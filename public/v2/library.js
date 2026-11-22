'use strict';
(()=>{
 const form=document.getElementById('library-form'),input=document.getElementById('library-query'),collection=document.getElementById('library-collection');
 const status=document.getElementById('library-status'),root=document.getElementById('library-results');
 if(!form||!input||!root)return;
 const el=(tag,value)=>{const n=document.createElement(tag);if(value!==undefined)n.textContent=String(value);return n;};
 let prepared=null,timer;
 const params=new URLSearchParams(location.search);
 input.value=(params.get('q')||'').slice(0,180);
 if([...collection.options].some(o=>o.value===params.get('collection')))collection.value=params.get('collection');
 const render=()=>{
  if(!prepared)return;
  root.replaceChildren();
  const result=QPLibrarySearch.search(prepared,input.value,collection.value);
  if(result.needsQuery){status.textContent='Enter a subject or question. You can also browse the collections below.';return;}
  status.textContent=result.total?('Showing '+result.hits.length+' of '+result.total+' matching entries. Collections overlap; these are not unique investigation counts.'):'No close match. Try fewer words, another name, or browse the collections below.';
  const list=el('ol');
  for(const {doc} of result.hits){
   const row=el('li'),article=el('article'),h=el('h2'),link=el('a',doc.title);
   // Accept only site-relative reading destinations from the public index.
   if(!/^\/(?!\/)[a-zA-Z0-9/_.,?=&#%+-]+$/.test(doc.url))continue;
   link.href=doc.url;h.append(link);article.append(h);
   article.append(el('p',doc.status));
   const meta=el('p',doc.collections.join(' · ')+' · '+doc.editionMeaning+': '+(doc.edition||'Not recorded'));
   meta.className='micro';article.append(meta);
   const excerpt=doc.text.slice(0,320)+(doc.text.length>320?'…':'');
   article.append(el('p',excerpt));article.append(el('p','Record: '+doc.id));
   row.append(article);list.append(row);
  }
  root.append(list);
 };
 form.addEventListener('submit',e=>{e.preventDefault();clearTimeout(timer);render();});
 input.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(render,180);});
 collection.addEventListener('change',render);
 fetch('/v2/library-index.v1.json',{credentials:'omit'}).then(r=>{if(!r.ok)throw Error('Unavailable');return r.json();}).then(data=>{
  if(data.schema!=='qp.public-library-search.v1'||!Array.isArray(data.documents))throw Error('Invalid index');
  prepared=QPLibrarySearch.prepare(data.documents);render();
 }).catch(()=>{status.textContent='Search could not load. Browse the complete collections below; no results were invented.';});
})();

// Optional local guided suggestions; full public-library search remains independent.
(()=>{const script=document.createElement('script');script.src='/v2/search-guide-ui.js';script.defer=true;document.head.append(script);})();

// Existing curated public libraries and original-source directory; separate from
// local full-text results to prevent external links being misread as site reports.
(()=>{const script=document.createElement('script');script.src='/v2/public-resource-search.js';script.defer=true;document.head.append(script);})();


// Answer-first KOS starts from the existing local index, not a rival catalog.
// Add a clear option without altering generated library HTML/checksums.
(()=>{const link=document.createElement('a');link.href='/v2/kos/ask.html';
 link.textContent='Ask KOS: get connected research and source leads';
 const p=document.createElement('p');p.append(link);
 const title=document.querySelector('main#main h1');
 if(title)title.insertAdjacentElement('afterend',p);
})();
