// Build the local Atlas block from the public index. No network, bundler or provider keys.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';

const escape = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const line = n => Number(n.toFixed(2));
const link = (href, label) => {
  if (!/^\/(?!\/)|^https:\/\//.test(href)) throw Error('Expected a public source link');
  return '<a rel="noreferrer" href="' + escape(href) + '">' + escape(label) + '</a>';
};

function plot(water, city) {
  // Local equirectangular projection about 38.27 N, constant extent across filters.
  const scale = 6050, xScale = scale * Math.cos(38.27 * Math.PI / 180);
  const x = lon => line(391 + (lon + 104.66) * xScale);
  const y = lat => line(161 - (lat - 38.27) * scale);
  const scaleKm = line(2 * scale / 111.195);
  const markers = water.sites.map((s, i) => {
    const cx = x(s.longitude), cy = y(s.latitude);
    if (cx < 30 || cy < 30 || cx > 750 || cy > 308) throw Error('Check Atlas extent for ' + s.id);
    const shape = s.river === 'Arkansas River' ? '<circle r="21" fill="#84e1d9"/>' :
      '<path d="M0 -27 L27 0 L0 27 L-27 0 Z" fill="#ffd68d"/>';
    return `<a href="#site-${s.id}" data-marker="${s.id}" aria-label="${i + 1}. ${escape(s.river)} · ${escape(s.label)}">
      <g transform="translate(${cx} ${cy})"><circle r="30" fill="transparent" class="atlas-halo"/>${shape}
      <text y="9" text-anchor="middle" font-size="26" font-weight="800" fill="#12263b">${i + 1}</text></g></a>`;
  }).join('\n');
  const columns = [-104.72,-104.69,-104.66,-104.63,-104.60].map(lon =>
    `<path d="M${x(lon)} 34V286"/>`).join('');
  const rows = [38.25,38.26,38.27,38.28,38.29].map(lat =>
    `<path d="M50 ${y(lat)}H739"/>`).join('');
  const tx=x(city.longitude),ty=y(city.latitude);
  return `<svg class="atlas-plot" viewBox="0 0 782 342" role="group" aria-label="Water sites near Pueblo. North is up. Numbers correspond to the USGS site list.">
    <rect width="782" height="342" fill="#10253c"/>
    <g stroke="#36506b" stroke-width="1.4" fill="none">${columns}${rows}</g>
    <g fill="#c2dbeb" font-size="20"><text x="27" y="32">104.72° W</text><text x="389" y="32" text-anchor="middle">104.66° W</text>
    <path d="M740 83V27m-10 16 10-16 10 16" stroke="#e4eafe" stroke-width="3" fill="none"/><text x="732" y="109">N</text>
    <path d="M50 302v9h${scaleKm}v-9" stroke="#c2dbeb" stroke-width="3" fill="none"/><text x="174" y="318">≈ 2 km</text>
    <text x="738" y="318" text-anchor="end">38.25° N</text>
    <circle cx="${tx}" cy="${ty}" r="5" fill="#fffbf4"/><path d="M${tx} ${ty}l-61 62h-16" stroke="#f9efdb" stroke-width="2" fill="none"/>
    <text x="${tx-85}" y="${ty+70}" text-anchor="end" fill="#fffbf4" font-size="24">Pueblo</text></g>
    ${markers}
  </svg>`;
}

export function atlasRecords(meta) {
  const {localRecords: local, waterSites: water} = meta.atlas;
  const groups = [...new Set(local.records.map(r => r.group))];
  const records = groups.map(group => `<div><h3>${escape(group)}</h3><ul>${local.records.filter(r => r.group===group).map(r =>
    `<li data-record data-scope="${escape(r.scope)}" data-period="${escape(r.period)}" data-terms="${escape(r.keywords)}">${link(r.url,r.name)}<p>${escape(r.purpose)}</p></li>`).join('\n')}</ul></div>`).join('\n');
  const rows = water.sites.map((s, i) => {
    const name = s.river + ' · ' + s.label;
    const series = s.series.map(p =>
      `<span data-start="${p.start}" data-end="${p.end}">${escape(p.kind)} · ${p.start} to ${p.end}</span>`).join(' ');
    return `<li id="site-${s.id}" data-site="${s.id}" data-river="${escape(s.river)}" data-lon="${s.longitude}" data-lat="${s.latitude}" data-accuracy="${s.accuracyArcsec}" data-number="${i+1}">
      ${link(s.url,name)} <small>USGS ${s.id}</small>
      <p>${series}</p><small>${s.latitude.toFixed(5)}° N, ${(-s.longitude).toFixed(5)}° W · ±${s.accuracyArcsec} arcsec</small></li>`;
  }).join('\n');
  const yearMin = Math.min(...water.sites.flatMap(s => s.series.map(p=>Number(p.start.slice(0,4)))));
  const yearMax = Number(water.edition.slice(0,4));
  const stamp = date => new Date(date+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
  return `<section class="qp-visual-card atlas-records" id="atlas-research" aria-labelledby="atlas-find-title" data-edition="${local.edition}">
  <h2 id="atlas-find-title">Find a map or public record</h2>
  <div id="atlas-finder" hidden>
    <div class="atlas-input"><label for="atlas-search">Search the Atlas</label>
      <div class="atlas-controls"><input type="search" id="atlas-search" maxlength="100" autocomplete="off" placeholder="County budget, 1921 flood, zoning…"><button id="atlas-clear-query" type="button">Clear</button></div>
    </div>
    <div class="atlas-controls atlas-examples" aria-label="Suggested searches" role="group">
      ${['Budget','1921 flood','Airport','Project Falcon','Data centers','Transit','Water'].map(q=>`<button type="button" data-query="${q}">${q}</button>`).join('')}
    </div>
    <p id="atlas-search-status" role="status" aria-live="polite"></p>
    <ul id="atlas-results" class="atlas-items"></ul>
    <button type="button" id="atlas-more" hidden>Show more matches</button>
    <details id="atlas-list"><summary>Compare sources <span id="atlas-count">(0 of 8)</span></summary>
      <p>Keep up to eight links in this tab. Check the place, date, units and definitions before combining figures. The list clears on reload.</p>
      <p id="atlas-advice"></p>
      <ul id="atlas-shortlist" class="atlas-items"></ul>
      <div class="atlas-controls"><button id="atlas-save" type="button" disabled>Download source list (JSON)</button><button type="button" id="atlas-clear-list" disabled>Clear list</button></div>
    </details>
    <p id="atlas-announcement" role="status"></p>
  </div>
  <details id="atlas-local-records"><summary>Browse ${local.records.length} local resources by topic · ${stamp(local.edition)}</summary>
    <div class="atlas-topics">${records}</div>
  </details>
  <noscript>Use the local resources above or <a href="#atlas-directory">browse all collections</a>.</noscript>
</section>
<section class="qp-visual-card atlas-records" id="atlas-water" aria-labelledby="water-title" data-edition="${water.edition}">
  <p class="eyebrow">Pueblo waterways · USGS records · ${stamp(water.edition)}</p>
  <h2 id="water-title">Which water records reach back to 1921?</h2>
  <p>At Pueblo, Fountain Creek’s peak measurements start on June 4, 1921. Its daily records start in 1922. Choose a year to see which records could help answer a question about that time.</p>
  <div id="water-controls" hidden>
    <div class="atlas-controls" role="group" aria-label="Waterway layers">
      <label><input type="checkbox" id="water-arkansas" value="Arkansas River" checked> <span class="atlas-ark" aria-hidden="true">●</span> Arkansas River</label>
      <label><input type="checkbox" id="water-fountain" value="Fountain Creek" checked> <span class="atlas-fc" aria-hidden="true">◆</span> Fountain Creek</label>
    </div>
    <div class="atlas-controls water-years" role="group" aria-label="Filter by year">
      <label for="water-year">Year</label><input type="number" min="${yearMin}" max="${yearMax}" step="1" id="water-year" placeholder="All" inputmode="numeric">
      <button type="button" data-year="1921">1921</button><button type="button" data-year="1978">1978</button><button type="button" data-year="${yearMax}">${yearMax}</button><button type="button" id="water-reset">Reset all</button>
    </div>
    <p role="status" id="water-status"></p>
  </div>
  <div class="water-layout">
    <div class="water-map">
      ${plot(water,meta.cityReference)}
      <p class="atlas-small">Select a numbered point or use the site list. The white dot marks the <a href="${escape(meta.cityReference.source)}" rel="noreferrer">city reference point</a>. Positions are approximate and can change over time.</p>
    </div>
    <div class="water-detail" id="water-detail" hidden>
      <label for="water-choice">USGS site</label><select id="water-choice"></select>
      <div id="water-reading" aria-live="polite"></div>
    </div>
  </div>
  <p class="atlas-small">Points show catalog locations only. A date range can have gaps and covers just the listed measurements. This map shows no live readings or flood boundaries.</p>
  <div class="atlas-controls"><a href="https://pubs.usgs.gov/publication/wsp487" rel="noreferrer">Read the 1921 flood study</a><a href="#atlas-historical-maps">See historic maps</a><button type="button" id="water-export" hidden>Download sites (GeoJSON)</button></div>
  <details id="water-sources"><summary>All ${water.sites.length} sites, sources and coordinates</summary>
    <p>USGS Water Data for the Nation reports coordinates in WGS84. Arcseconds describe the position uncertainty. Dates below are the first and last dates listed for selected record types when reviewed. Open each USGS record for updates.</p>
    <ol>${rows}</ol>
    <p>To view the points with your own authorized layers, save the GeoJSON and add it in <a href="#studio-import">Atlas Studio</a>. The studio drops labels and other attributes. Keep this list for reference.</p>
  </details>
</section>`;
}

export function project(page,meta) {
  const block=/<!-- atlas-records:start -->[\s\S]*?<!-- atlas-records:end -->/g;
  if ((page.match(block)||[]).length!==1) throw Error('Expected one Atlas records block');
  return page.replace(block,()=> '<!-- atlas-records:start -->\n'+atlasRecords(meta)+'\n<!-- atlas-records:end -->');
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const path='public/v2/maps.html';
  const before=fs.readFileSync(path,'utf8');
  const after=project(before,JSON.parse(fs.readFileSync('public/v2/maps.v1.json','utf8')));
  if(process.argv.includes('--check')) {
    if (before!==after) throw Error('Regenerate the Atlas block with node scripts/project-atlas-records.mjs');
  } else fs.writeFileSync(path,after);
}
