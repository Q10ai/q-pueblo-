// Q Pueblo source directory: reuses existing canonical curated 35-link registry.
// Local public JSON only. No remote querying, logging, account access or model calls.
'use strict';
(()=>{
 const query=document.getElementById('library-query');
 const anchor=document.getElementById('library-results');
 if(!query||!anchor)return;
 const section=document.createElement('section');
 section.id='public-resource-matches';
 section.setAttribute('aria-label','External public resource directory');
 const title=document.createElement('h2');title.textContent='External public sources and research libraries';
 const explanation=document.createElement('p');
 explanation.textContent='Previously curated public records, libraries, databases and research portals. These are links to source collections—not a live search of every external website or verification of their contents.';
 const status=document.createElement('p');status.setAttribute('role','status');status.className='micro';
 const list=document.createElement('ol');list.className='qp-public-resources';
 section.append(title,explanation,status,list);
 anchor.insertAdjacentElement('afterend',section);
 const normalize=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const safeUrl=s=>{
  try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false;}
 };
 let resources=null;
 const render=()=>{
  if(!resources)return;
  const terms=normalize(query.value).split(' ').filter(x=>x.length>=2).slice(0,9);
  const matches=resources.filter(x=>{
   const text=normalize([x.title,x.publisher,x.description,x.role,x.format,...(x.tags||[])].join(' '));
   return terms.every(t=>text.includes(t));
  });
  list.replaceChildren();
  const shown=matches.slice(0,20);
  for(const r of shown){
   const li=document.createElement('li'),heading=document.createElement('h3');
   const link=document.createElement('a');link.href=r.url;link.rel='noopener noreferrer external';
   link.textContent=r.title+' — '+r.publisher;
   heading.append(link);
   const meta=document.createElement('p');meta.className='micro';
   meta.textContent=[r.format,r.role,r.checked?'Last catalog check: '+r.checked:null,
     r.reviewBy?'Review due: '+r.reviewBy:null].filter(Boolean).join(' · ');
   const description=document.createElement('p');description.textContent=r.description;
   const caution=document.createElement('p');caution.className='micro';
   caution.textContent='External link · Source content not independently reverified by this directory · '+r.rights;
   li.append(heading,description,meta,caution);list.append(li);
  }
  status.textContent=matches.length?('Showing '+shown.length+' of '+matches.length+' matching external sources from '+resources.length+' previously curated records.'):('No cataloged external-source match. Broader live web search is not active.');
 };
 fetch('/v2/public-resources.v1.json',{credentials:'omit'})
  .then(r=>{if(!r.ok)throw Error('Not available');return r.json();})
  .then(data=>{
   if(data.schema!=='qp.v2.public-resources-projection.v1'||!Array.isArray(data.resources)||
     data.resources.length!==data.indexedResourceCount)throw Error('Source version mismatch');
   resources=data.resources.filter(x=>safeUrl(x.url));
   render();
  }).catch(()=>{
   status.textContent='The previously curated public-source directory is unavailable. Existing site search remains accessible.';
  });
 query.addEventListener('input',render);
 document.getElementById('library-form')?.addEventListener('submit',()=>render());
})();
