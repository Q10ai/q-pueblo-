/* Section-local archive presentation. Dates change the display, never the underlying fact. */
(()=>{'use strict';
 const core=window.QPFreshness;if(!core)return;
 const el=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e;};
 const today=core.mountainDay();
 const pathname=location.pathname;
 const slug=pathname.match(/^\/v2\/kos\/([a-z0-9-]+)\.html$/)?.[1];
 const isNow=pathname==='/v2/now.html';
 const main=document.querySelector('main');if(!main||(!isNow&&!slug))return;
 fetch('/v2/data/qp-freshness.v1.json',{credentials:'omit',cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Unavailable');return r.json();}).then(data=>{
  if(data.schema!=='qp.evidence-freshness.v1'||!Array.isArray(data.records))return;
  const rows=data.records.filter(r=>isNow?r.kind==='featured':r.subjects?.includes(slug));
  const {archive}=core.partition(rows,today);
  if(!archive.length)return;
  const section=el('section');section.id='last-known-research';section.className='section';
  section.append(el('h2','Research due for an update'),el('p','These findings remain part of the same living research. Q Pueblo has not yet established later developments. The dates below identify the evidence available here, not the date you opened this page.'));
  if(isNow){
   const grid=el('div');grid.className='change-grid';
   for(const r of archive){const card=document.getElementById(r.anchor);if(!card)continue;
    card.prepend(el('p','Last known: '+r.asOf+' · Review date passed '+r.reviewDue));// Preserve the permanent entrance and its location. The dated review label is sufficient.}
   for(const r of archive){const li=el('p');const a=el('a',r.title);a.href=r.route;li.append(a,document.createTextNode(' — Last known '+r.asOf));grid.append(li);}
   section.append(grid);
   const featured=document.getElementById('featured');
   if(featured)featured.after(section);else main.append(section);
  }else{
   const list=el('ul');for(const r of archive){const li=el('li');const a=el('a',r.title);a.href=r.route;li.append(a,el('p','Last known: '+r.asOf+' · Review date passed '+r.reviewDue));list.append(li);}
   section.append(list);main.append(section);
   for(const a of main.querySelectorAll('a[href]')){if(section.contains(a))continue;const url=new URL(a.href,location.origin);const row=archive.find(r=>r.kind==='featured'&&url.pathname+url.hash===r.route);if(row&&!a.textContent.includes('Last known'))a.append(document.createTextNode(' · Last known '+row.asOf));}
  }
 }).catch(()=>{/* Dated source text remains available. */});
})();
