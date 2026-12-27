// Search already published links, including the historical directory, without leaving the page.
'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const root = $('atlas-research'), input = $('atlas-search');
  if (!root || !input) return;
  const catalog = new Map(), selected = new Map(), max = 8, pageSize = 6;
  const edition = root.dataset.edition;
  const normalize = s => s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'')
    .replace(/[^a-z0-9]+/g,' ').trim();
  const clean = s => s.replace(/\s+/g, ' ').trim();
  const publicBase = 'https://qpueblo.pages.dev/v2/maps.html';
  const unknownPeriod = 'Check source date', unknownArea = 'Check source coverage';
  function add(a, name, note, scope, period, terms = '') {
    const href = a.getAttribute('href');
    if (!href) return;
    const url = new URL(href, publicBase);
    if (url.protocol !== 'https:' || url.username || url.password) return;
    const provider = url.origin === new URL(publicBase).origin ? 'Q Pueblo' : url.hostname.replace(/^www\./,'');
    const search = normalize([name, note, scope, period, terms, provider].join(' '));
    // One entry per destination, retaining aliases from all the collections in which it appears.
    const found = catalog.get(url.href);
    if (found) { found.search += ' ' + search; return; }
    const info = {name:clean(name), url:url.href, provider, scope:scope||unknownArea,
      period:period||unknownPeriod, note:clean(note)};
    catalog.set(url.href, {info, href, search, title:normalize(name)});
  }
  for (const row of root.querySelectorAll('[data-record]')) {
    const a = row.querySelector('a'), {scope,period,terms} = row.dataset;
    add(a, a.textContent, row.querySelector('p').textContent, scope, period, terms);
  }
  for (const row of document.querySelectorAll('#water-sources [data-site]')) {
    const a = row.querySelector('a'), {site} = row.dataset;
    const periods = Array.from(row.querySelectorAll('[data-start]'), span => span.textContent).join(' · ');
    add(a, a.textContent, 'USGS '+site+' · Selected records may have gaps.', 'Pueblo area', periods,
        'water monitoring station river history USGS ' + site + (site==='07106500'?' 1921 flood':''));
  }
  for (const a of document.querySelectorAll('[data-atlas-group] li > a')) {
    const group = a.closest('[data-atlas-group]'), item = a.parentElement;
    const topic = group.querySelector('h2').textContent;
    const historical = a.closest('#atlas-historical-maps'), aspen = a.closest('#aspen-acres');
    const note = item.querySelector('p')?.textContent || (historical ? 'Historical map collection' : topic);
    add(a, a.textContent, note, '', historical ? a.textContent.match(/\b\d{4}\b/)?.[0] : '',
        historical ? 'historical maps local history pueblo' : aspen ? 'Aspen Acres ' + topic : topic);
  }
  for (const a of document.querySelectorAll('#atlas-real-views .qp-atlas-view')) {
    add(a, a.querySelector('strong').textContent, a.querySelector('strong + span')?.textContent || '', '', '', 'map');
  }
  for (const a of document.querySelectorAll('#external-maps li > a')) {
    add(a, a.textContent, a.parentElement.textContent.slice(a.textContent.length).replace(/^\s*—\s*/,''), '', '', 'map');
  }
  // Rerendering the current results should not clear the shortlist or take focus from the search box.
  const results = $('atlas-results'), list = $('atlas-shortlist'), more = $('atlas-more');
  const notice = $('atlas-announcement'), status = $('atlas-search-status');
  let limit = pageSize;
  function el(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }
  function advise() {
    const entries = Array.from(selected.values(), r=>r.info);
    const notes = [];
    if (entries.length < 2) return 'Choose two or more search results to compare their coverage.';
    if (entries.some(e=>e.scope===unknownArea || e.period===unknownPeriod)) {
      notes.push('Some dates or boundaries still need a source check.');
    }
    if (new Set(entries.map(e=>e.scope).filter(s=>s!==unknownArea)).size>1) {
      notes.push('The places or authorities differ. Check for overlap before adding totals.');
    }
    if (new Set(entries.map(e=>e.period).filter(s=>s!==unknownPeriod)).size>1) {
      notes.push('The time labels differ. Match the reporting periods before comparing values.');
    }
    return notes.join(' ') || 'Similar labels alone cannot establish that the sources measure the same thing.';
  }
  function item(record, inList) {
    const {info,href} = record;
    const row = el('li',''), body = el('div',''), a = el('a',info.name);
    a.href = href;
    a.rel = 'noopener noreferrer';
    a.target = '_blank';
    const meta = el('small',[info.provider,info.scope,info.period].join(' · '));
    body.append(a,meta,el('p',info.note));
    const button = el('button','');
    button.type = 'button';
    const update = () => {
      const state = selected.has(info.url);
      button.textContent = inList ? 'Remove' : state ? 'Added ✓' : 'Add';
      button.setAttribute('aria-label',button.textContent+' · '+info.name);
      if (!inList) button.setAttribute('aria-pressed',String(state));
    };
    update();
    button.addEventListener('click',()=>{
      const index = Array.from(list.children).indexOf(row);
      if (selected.has(info.url)) {
        selected.delete(info.url);
        notice.textContent = 'Removed '+info.name+'.';
      } else if (selected.size===max) {
        notice.textContent = 'The list holds eight sources. Remove one to add another.';
        return;
      } else {
        selected.set(info.url,record);
        notice.textContent = 'Added '+info.name+'.';
      }
      renderList();
      if (inList) {
        search();
        (list.children[Math.min(index,list.children.length-1)]?.querySelector('button') ||
          $('atlas-list').querySelector('summary')).focus();
      } else update();
    });
    row.append(body,button);
    return row;
  }
  function renderList() {
    $('atlas-count').textContent = '('+selected.size+' of '+max+')';
    $('atlas-advice').textContent = advise();
    list.replaceChildren(...Array.from(selected.values(), r=>item(r,true)));
    $('atlas-save').disabled = $('atlas-clear-list').disabled = !selected.size;
  }
  function search() {
    const query = normalize(input.value);
    const words = query.split(' ');
    const ranked = query ? Array.from(catalog.values())
      .filter(entry=>words.every(w=>entry.search.includes(w)))
      .sort((a,b)=>Number(b.title.includes(query))-Number(a.title.includes(query))) : [];
    const shown = ranked.slice(0,limit);
    results.replaceChildren(...shown.map(r=>item(r,false)));
    more.hidden = ranked.length<=limit;
    status.textContent = !query ? 'Search '+catalog.size+' destinations or browse below.' :
      !ranked.length ? 'No matching sources. Try fewer words or browse the collections.' :
      'Showing '+shown.length+' of '+ranked.length+' matches. Links open in a new tab.';
    $('atlas-clear-query').disabled = !input.value;
    for (const b of root.querySelectorAll('[data-query]')) b.setAttribute('aria-pressed', String(normalize(b.dataset.query)===query));
  }
  function resetSearch() { limit=pageSize; notice.textContent=''; search(); }
  input.addEventListener('input',resetSearch);
  $('atlas-clear-query').addEventListener('click',()=>{input.value='';resetSearch();input.focus();});
  for (const b of root.querySelectorAll('[data-query]')) b.addEventListener('click',()=>{
    input.value=b.dataset.query;
    resetSearch();
  });
  more.addEventListener('click',()=>{
    const prev=limit;
    limit+=pageSize;
    search();
    results.children[prev]?.querySelector('a')?.focus();
  });
  $('atlas-clear-list').addEventListener('click',()=>{
    selected.clear(); renderList(); search();
    notice.textContent='Source list cleared.';
    $('atlas-list').querySelector('summary').focus();
  });
  $('atlas-save').addEventListener('click',()=>{
    if (!selected.size) return;
    const report = {schema:'qp.atlas.source-list.v1',edition,source:publicBase,
      note:advise(),sources:Array.from(selected.values(),r=>r.info)};
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)+'\n'],{type:'application/json'}));
    const a=el('a','');
    a.href=url; a.download='pueblo-atlas-sources.json'; a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
  });
  search();
  renderList();
  $('atlas-finder').hidden=false;
})();
