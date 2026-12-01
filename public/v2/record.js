/* Read-only public Q Pueblo record reader. Opens named records with their
 * available source leads; does not invent claims, fetch private material or log queries. */
'use strict';
(()=>{
 const h=document.getElementById('record-title'),root=document.getElementById('record-body');
 if(!h||!root)return;
 const key=new URLSearchParams(location.search).get('id')||'';
 const okay=/^(?:historical:REG-[0-9]{3}|connected:[a-z0-9-]{2,80}|entity:ent-[a-z0-9-]{6,50})$/i.test(key);
 const el=(tag,txt)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=String(txt);return n;};
 const add=(container,tag,txt)=>{const n=el(tag,txt);container.append(n);return n;};
 const link=(container,url,label)=>{const a=el('a',label);a.href=url;if(/^\/(?!\/)/.test(url)&&/\.(?:txt|md|json|csv)(?:[?#]|$)/i.test(url)){a.download='';if(!/\bdownload\b/i.test(label))a.textContent='Download '+label;}container.append(a);return a;};
 const safeExternal=url=>{try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password&&u.hostname.length>2;}catch{return false;}};
 const param=(type,id)=>'/v2/record.html?id='+encodeURIComponent(type+':'+id);
 const view=(name,subtitle)=>{h.textContent=name;root.replaceChildren();add(root,'p',subtitle).className='story-intro';};
 const source=(url,description)=>{
  const p=el('p');
  if(safeExternal(url)){const a=link(p,url,description);a.rel='noopener noreferrer external';}
  else p.textContent='A directly linked original public document has not been identified in this index.';
  root.append(p);
 };
 const ask=(title)=>{const p=el('p'),url='/v2/kos/ask.html?q='+encodeURIComponent(title.slice(0,160))+'&record='+encodeURIComponent(key);link(p,url,'Read the exact record in Ask Q');p.append(document.createTextNode(' · '));link(p,url+'#qified','Open Qified products for this record');root.append(p);};
 const status=(name,value)=>{const p=el('p');p.append(el('strong',name+': '),el('span',value||'Not established in this record'));root.append(p);};
 const section=(name)=>add(root,'h2',name);
 if(!okay){view('Choose a Pueblo research record','Use the public list to open an issue or organization.');const p=el('p');link(p,'/v2/index.html#pueblo-index','Browse available public records');root.append(p);return;}
 const [kind,id]=key.split(':');const loadResearch=window.QPAnswerDelivery?.loadPapers()||Promise.resolve([]);
 Promise.all([
  fetch('/data/q-pueblo-issue-index-2026-11-09.json',{credentials:'omit'}).then(r=>{if(!r.ok)throw Error('historical record unavailable');return r.json();}),
  fetch('/data/qp-three-hop-2026-11-13.json',{credentials:'omit'}).then(r=>{if(!r.ok)throw Error('connected records unavailable');return r.json();})
 ]).then(async ([historical,connected])=>{
  if(historical.schema!=='qp-issue-index-v1'||!Array.isArray(historical.issues)||!Array.isArray(connected.issues)||!Array.isArray(connected.entities))throw Error('Unsupported register');
  if(kind==='historical'){
   const r=historical.issues.find(x=>x.id===id);if(!r)throw Error('No matching record');
   view(r.title,'Historical issue — an earlier research entry. It is not a verified current finding.');
   status('Area',r.category);status('Last reviewed',r.lastReviewed);status('Research status',r.status);
   section('What the linked public sources show');
   const refs=(r.availableSourceUrls||[]).filter(safeExternal);
   if(refs.length){const ul=el('ul');for(const u of refs){const li=el('li');link(li,u,'Open original public document');ul.append(li);}root.append(ul);}
   else add(root,'p','This record does not yet include a mapped original source link. That means the index is incomplete, not that no evidence exists.');
   ask(r.title);
  }else if(kind==='connected'){
   const r=connected.issues.find(x=>x.id===id);if(!r)throw Error('No matching record');
   view(r.title,'Connected issue — a dated research lead, not a finding that someone acted improperly.');
   status('Area',r.category);status('Research status',r.state);status('Original source date',r.source_date||'Not recorded');
   section('Public source lead');source(r.source_url,'Open the named original public source');
   if(r.needed){section('Information still needed');add(root,'p',r.needed+'. This describes a missing verification step, not a requirement for you to research it.');}
   const edges=(r.edges||[]).filter(e=>connected.entities.some(x=>x.id===e.entity_id));
   if(edges.length){section('Related organizations and roles');add(root,'p','These are associations recorded in the public index. They do not prove legal authority, responsibility, funding or misconduct.');
    const ul=el('ul');for(const e of edges){const entity=connected.entities.find(x=>x.id===e.entity_id);const li=el('li');link(li,param('entity',entity.id),entity.name);li.append(el('span',' — '+(e.role||'Role not verified')));ul.append(li);}root.append(ul);
   }
   ask(r.title);
  }else{
   const r=connected.entities.find(x=>x.id===id);if(!r)throw Error('No matching record');
   view(r.name,'Organization or stakeholder label from the connected-issues index. A label does not by itself establish the correct legal entity or current officeholder.');
   status('Type',r.kind);status('Identity status',r.identity_state);section('Public source lead');source(r.source_url,'Open the original organization source');
   const issues=connected.issues.filter(x=>(x.edges||[]).some(e=>e.entity_id===id));
   section('Issues where this name appears');if(!issues.length)add(root,'p','No related issue is recorded in this edition.');else{
    const ul=el('ul');for(const r of issues){const li=el('li');link(li,param('connected',r.id),r.title);ul.append(li);}root.append(ul);}
   add(root,'p','An indexed association is not proof that this group controls the issue or made a decision. Q Pueblo has not verified a specific role from dated public records.');
   ask(r.name);
  }
  const papers=await loadResearch;const matches=window.QPAnswerDelivery?.rank(papers,h.textContent,'',key)||[];
  const old=el('details');old.append(el('summary','Available sources, related records and missing information'),...root.childNodes);
  const form=el('form');form.className='qp-followup-form';form.action='/v2/kos/ask.html';form.method='get';const label=el('label','Ask about this topic');const input=el('input');input.type='search';input.name='q';input.autocomplete='off';input.maxLength=180;input.required=true;input.placeholder='What else would you like to know?';label.append(input);const context=el('input');context.type='hidden';context.name='topic';context.value=h.textContent.slice(0,180);const button=el('button','Ask Q');button.type='submit';form.append(label,context,button);
  if(matches.length){add(root,'h2','What our research already establishes');add(root,'p','Related dated Q Pueblo findings supplement this earlier index; they do not certify its premises.');for(const [i,p] of matches.entries()){const a=el('article');a.className='qp-knowledge-reading';add(a,'h3',p.title);add(a,'h4','Abstract');add(a,'p',p.abstract).className='qp-story-summary';add(a,'p',p.edition+' · '+p.status).className='micro';const d=el('details');d.open=i===0;const b=el('div',p.text);b.className='qp-authored-body';d.append(el('summary','Read the complete research'),b);a.append(d);const refs=el('p');link(refs,p.url,'Supporting research');refs.append(document.createTextNode(' · '));link(refs,p.download,'Download research');a.append(refs);root.append(a);}}
  else {
   add(root,'p','Research lead — not a completed investigation. The available source and related records are below. We have not verified a finding about this specific topic.').className='qp-record-lead';
   const nav=el('div');nav.className='qp-record-next';link(nav,'/v2/library.html?q='+encodeURIComponent(h.textContent),'Search related published research');link(nav,'/v2/index.html#pueblo-index','Browse other issues and organizations');root.append(nav);
   old.open=true;old.className='qp-record-metadata';
  }
  const guidance=window.QPAnswerDelivery?.questionHelp(document,h.textContent);root.append(old);const questionPanel=el('details');questionPanel.className='qp-reading-question';questionPanel.append(el('summary','Ask an optional follow-up question'),form);if(guidance)questionPanel.append(guidance);root.append(questionPanel);const d=el('details'),s=el('summary','Technical record key');d.append(s,el('p',key));root.append(d);
 }).catch(()=>{view('Research record unavailable','The original public dataset or this exact record could not be opened. We have not invented missing information.');const p=el('p');link(p,'/v2/library.html','Search the published research library');root.append(p);});
})();
