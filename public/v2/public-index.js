/* Public-safe Q Pueblo index. No private source files, browsing profiles,
   remote AI endpoints, DOM HTML injection, or search history are used. */
'use strict';
(() => {
 const groups=[...document.querySelectorAll('[data-qp-index]')];
 if(!groups.length)return;
 let pending=null;
 const types={
  entities:{prefix:'entity:',title:'institutional and stakeholder labels'},
  historical:{prefix:'historical:',title:'historical issue records'},
  connected:{prefix:'connected:',title:'connected issue records'}
 };
 const safeLocal=(href)=>typeof href==='string' &&
  /^\/(?:v2\/reconciliation\.html|issues\.html|connections\.html)(?:#[a-zA-Z0-9_%=+.-]+)?$/.test(href);
 const status=(node,msg)=>{node.textContent=msg;};
 const load=async()=>{
  if(!pending)pending=fetch('/v2/library-index.v1.json',{credentials:'omit',cache:'force-cache'})
    .then(r=>{if(!r.ok)throw Error('Index unavailable');return r.json();})
    .then(data=>{
      if(data.schema!=='qp.public-library-search.v1'||!Array.isArray(data.documents))
        throw Error('Unexpected index format');
      return data.documents;
    }).catch(err=>{pending=null;throw err;});
  return pending;
 };
 for(const group of groups){
  group.addEventListener('toggle',async()=>{
   if(!group.open||group.dataset.loaded==='true'||group.dataset.loading==='true')return;
   const kind=group.dataset.qpIndex,def=types[kind],list=group.querySelector('.qp-index-list');
   const message=group.querySelector('.qp-index-status'),count=group.querySelector('.qp-index-count');
   if(!def||!list||!message||!count)return;
   group.dataset.loading='true';status(message,'Loading public records…');
   try{
    const documents=await load();
    const records=documents.filter(d=>d&&typeof d.id==='string'&&d.id.startsWith(def.prefix)&&
      typeof d.title==='string'&&safeLocal(d.url))
      .sort((a,b)=>a.title.localeCompare(b.title,undefined,{sensitivity:'base'}));
    const fragment=document.createDocumentFragment();
    for(const d of records){
     const li=document.createElement('li'),a=document.createElement('a');
     a.href=d.url;a.textContent=d.title;
     li.append(a);
     if(d.status&&typeof d.status==='string'){
      const span=document.createElement('span');span.className='qp-index-record-status';
      span.textContent=' — '+d.status.slice(0,90);li.append(span);
     }
     fragment.append(li);
    }
    list.replaceChildren(fragment);
    count.textContent='— '+records.length+' '+def.title;
    status(message,records.length?'Links below reflect the published research index.':'No matching public entries in this edition.');
    group.dataset.loaded='true';
   }catch{status(message,'The index cannot be loaded right now. Use the full directory link below.');}
   finally{delete group.dataset.loading;}
  });
 }
})();
