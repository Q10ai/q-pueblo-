// Selected USGS site metadata. This viewer never reads or changes the fictional model or local files.
'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const panel = $('atlas-water');
  if (!panel) return;
  const year = $('water-year'), choice = $('water-choice'), detail = $('water-detail');
  const status = $('water-status'), save = $('water-export');
  const filters = [$('water-arkansas'),$('water-fountain')];
  const sites = Array.from(panel.querySelectorAll('[data-site]'),row=>{
    const {site:id,river,lon,lat,number,accuracy} = row.dataset;
    const a = row.querySelector('a');
    const series = Array.from(row.querySelectorAll('[data-start]'),s=>({
      kind:s.textContent.split(' · ')[0], start:s.dataset.start, end:s.dataset.end
    }));
    return {id,number,river,name:a.textContent,url:a.href,series,accuracyArcsec:Number(accuracy),
      coordinates:[Number(lon),Number(lat)],marker:panel.querySelector('[data-marker="'+id+'"]')};
  });
  const included = (s, y) => !y || (Number(s.start.slice(0,4))<=y && y<=Number(s.end.slice(0,4)));
  const selectedYear = () => year.value ? year.valueAsNumber : null;
  let active = [];
  function reading() {
    const node = $('water-reading');
    node.replaceChildren();
    const s = active.find(s=>s.id===choice.value);
    for (const site of sites) {
      if (s===site) site.marker.setAttribute('aria-current','true');
      else site.marker.removeAttribute('aria-current');
    }
    if (!s) return;
    const [lon,lat] = s.coordinates;
    const title = document.createElement('strong');
    title.textContent=s.number+' · '+s.name;
    node.append(title);
    for (const series of s.series.filter(p=>included(p,selectedYear()))) {
      const span = document.createElement('p');
      span.textContent=series.kind+' · '+series.start.slice(0,4)+'–'+series.end.slice(0,4);
      node.append(span);
    }
    const position = document.createElement('small');
    position.textContent=lat.toFixed(5)+'° N, '+Math.abs(lon).toFixed(5)+'° W';
    node.append(position);
    const map = 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(lat+','+lon);
    for (const [url,label] of [[s.url,'USGS '+s.id+' ↗'],[map,'See nearby streets ↗']]) {
      const a=document.createElement('a');
      a.href=url; a.textContent=label; a.target='_blank'; a.rel='noopener noreferrer';
      node.append(a);
    }
  }
  function render() {
    const y=selectedYear(), previous=choice.value || '07106500';
    const rivers=filters.filter(b=>b.checked).map(b=>b.value);
    const valid=year.validity.valid && (y===null || Number.isInteger(y));
    active=valid ? sites.filter(s=>rivers.includes(s.river) && s.series.some(p=>included(p,y))) : [];
    for (const s of sites) s.marker.classList.toggle('atlas-off',!active.includes(s));
    for (const b of panel.querySelectorAll('[data-year]')) b.setAttribute('aria-pressed',String(Number(b.dataset.year)===y));
    choice.replaceChildren(...active.map(s=>new Option(s.number+' · '+s.name,s.id)));
    if (active.some(s=>s.id===previous)) choice.value=previous;
    detail.hidden=!active.length;
    save.disabled=!active.length;
    status.textContent=!valid ? 'Enter a whole year from '+year.min+' to '+year.max+'.' :
      !rivers.length ? 'Choose a waterway or reset all layers.' :
      !active.length ? 'No selected record spans this year. Other records may exist.' :
      (y ? y+' · ' : 'All years · ')+active.length+' of '+sites.length+' sites in the selected ranges.';
    reading();
  }
  for (const s of sites) s.marker.addEventListener('click',e=>{
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    choice.value=s.id;
    reading();
  });
  for (const b of panel.querySelectorAll('[data-year]')) b.addEventListener('click',()=>{
    year.value=b.dataset.year;
    render();
  });
  choice.addEventListener('change',reading);
  year.addEventListener('input',render);
  for (const b of filters) b.addEventListener('change',render);
  $('water-reset').addEventListener('click',()=>{
    filters.forEach(b=>b.checked=true);
    year.value=''; choice.value=''; render();
  });
  save.addEventListener('click',()=>{
    if (!active.length) return;
    const selected = {type:'FeatureCollection',features:active.map(s=>({
      type:'Feature',id:s.id,geometry:{type:'Point',coordinates:s.coordinates},
      properties:{name:s.name,river:s.river,source:s.url,agency:'USGS',edition:panel.dataset.edition,
        siteNumber:s.id,accuracyArcsec:s.accuracyArcsec,classification:'PUBLISHED_SITE_METADATA',
        selectedYear:selectedYear(),series:s.series.filter(p=>included(p,selectedYear())),
        limits:'Selected category spans may contain gaps. Catalog position only. No current flow or flood information.'}
    }))};
    const url=URL.createObjectURL(new Blob([JSON.stringify(selected,null,2)+'\n'],{type:'application/geo+json'}));
    const a=document.createElement('a');
    a.download='pueblo-water-sites-'+(selectedYear()||'all')+'.geojson'; a.href=url; a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
  });
  render();
  $('water-controls').hidden=false;
  save.hidden=false;
})();
