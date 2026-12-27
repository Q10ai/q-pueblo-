import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {join} from 'node:path';
const read=p=>readFileSync('public/'+p,'utf8'), json=p=>JSON.parse(read(p));
const inv=json('data/qp-site-inventory.json'), html=read('site-inventory.html');
const walk=(dir,prefix='')=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name),prefix+e.name+'/'):[prefix+e.name]);
// The legacy directory intentionally inventories only legacy public routes.
// The clean v2 prototype has an independent tested manifest and must never be
// silently imported into the legacy identity/research inventory.
const actual=walk('public').filter(p=>p.endsWith('.html')&&!p.startsWith('v2/')).sort();
const v2Routes=walk('public/v2').filter(p=>p.endsWith('.html')).sort();
const publication=json('v2/publication-build.v1.json');
// Independently allowlist the clean KOS reader routes. Do NOT add them to
// the legacy site inventory, and fail if an unexpected HTML page is introduced.
const k=json('v2/kos/coverage-manifest.v1.json');
assert.equal(k.schema,'qp.clean-kos-entry-projection.v1');
assert.equal(k.entries.length,26);
assert.deepEqual(new Set(k.entries.map(e=>e.slug)).size,26);
// Authored research and LEAP are independently registered public routes.
const papers=json('v2/research-papers.v1.json');
assert.equal(papers.schema,'qp.kos.authored-papers.v1');
assert.ok(Array.isArray(papers.papers)&&papers.papers.length>0);
const paperRoutes=papers.papers.map(p=>{
 assert.match(p.id,/^paper:[a-z0-9-]+$/);
 const guideRoutes={'paper:pueblo-economic-heritage-2026-11-30':'/v2/economic-heritage.html','paper:public-records-access-2026-11-30':'/v2/records-access.html'};
 if(guideRoutes[p.id])assert.equal(p.url,guideRoutes[p.id]);else assert.match(p.url,/^\/v2\/research\/[a-z0-9-]+\.html$/);
 assert.match(p.download,/^\/v2\/research\/[a-z0-9-]+\.txt$/);
 assert.equal(read(p.download.slice(1)),p.text);
 assert.ok(p.abstract&&p.sources?.length);
 return p.url.slice(4);
});
assert.equal(new Set(paperRoutes).size,paperRoutes.length);
assert.ok(read('v2/research/atlas-visual-intelligence-2026-11-24.html').includes('atlas-technical-appendix-2026-11-24.html'),'Atlas technical appendix must remain linked from its registered paper');
const kRoutes=['kos/index.html','kos/sources.html','kos/ask.html',...k.entries.map(e=>'kos/'+e.slug+'.html')];
assert.deepEqual(v2Routes,[...new Set(['index.html','knowledge-explorer.html','issue.html','legal.html','now.html','subject.html','record.html','rumor-mill.html','visuals.html','maps.html','media-library.html','governance-lab.html','governance-research.html','fiscal-recovery-2026-11-28.html','ll-infrastructure-financing.html','rye-mountain-park.html','made-in-pueblo.html','community-resources.html','cultural-atlas.html','everyday-resources.html','regional-commerce.html','research/south-pueblo-traffic-2026.html','research/primary-jobs-calculator.html','research/news-media-information-infrastructure.html','research/public-asset-intelligence-2026-12-04.html','research/authorization-integrity-2026-12-04.html','research/pueblo-prohibition-history-2026-12-04.html','research/bessemer-creativity-hub.html','research/master-compendium-2026-12-08.html','research/atlas-technical-appendix-2026-11-24.html','research/regional-connections-2026-12-12.html','research/county-fiscal-accountability-2026-12-15.html','semantic-learning/index.html','leap.html',...paperRoutes,...publication.generatedFiles.filter(x=>x.file.endsWith('.html')).map(x=>x.file.slice(3)),...kRoutes])].sort(),'v2 public routes use separate publication and KOS allowlists');
assert.deepEqual(inv.rows.map(r=>r.route).sort(),actual,'Inventory must cover every HTML route exactly once');
assert.equal(inv.counts.htmlRoutes,actual.length);
const canonical=json(inv.registers.canonical).reports,living=json(inv.registers.living).rows,graph=json(inv.registers.connected),historical=json(inv.registers.historical),cross=json(inv.registers.identityCrosswalk),nav=json(inv.registers.priorities);
assert.equal(inv.counts.canonicalReports,canonical.length);assert.equal(inv.counts.livingResearchRoutes,living.length);assert.equal(inv.counts.connectedIssueRecords,graph.issues.length);assert.equal(inv.counts.historicalIssueRecords,historical.issues.length);assert.equal(inv.counts.entityLabels,graph.entities.length);assert.equal(inv.counts.identityCrosswalkRows,cross.rows.length);
assert.deepEqual(new Set(inv.rows.filter(r=>r.canonicalId).map(r=>r.canonicalId)),new Set(canonical.map(r=>r.id)));
assert.deepEqual(new Set(inv.rows.filter(r=>r.livingId).map(r=>r.livingId)),new Set(living.map(r=>r.id)));
for(const r of inv.rows){assert(html.includes('href="'+r.route+'"'),r.route);for(const f of r.supportingFiles||[])assert(existsSync('public/'+f),f);}
for(const g of inv.groups){if(nav.groups.some(n=>n.id===g.id)){assert.deepEqual(g.priorityIssueIds,nav.groups.find(n=>n.id===g.id).primaryIssueIds);assert.deepEqual(g.entityIds,nav.entityCrosswalk.filter(e=>e.groupIds.includes(g.id)).map(e=>e.id));}}
for(const p of ['index.html','living-research.html','priorities.html','governance-entities.html','learn-pueblo.html','twin.html'])assert(read(p).includes('href="site-inventory.html"'),p);
assert(read('sitemap.xml').includes('/site-inventory</loc>'));
console.log('PASS exact site route inventory, distinct register counts, topic associations and integrated directory links');

const county=json('v2/data/county-fiscal-accountability-2026-12-15.json');
assert.equal(county.status,'ADOPTED_DOCUMENT_LISTED_FINAL_RECONCILIATION_OPEN');
assert.equal(county.departments.length,22);
assert.equal(new Set(county.departments.map(d=>d.name)).size,22);
for(const d of county.departments){assert.equal(d.changeFrom2026,d.hearing2027-d.budget2026);assert.equal(d.changePct,d.changeFrom2026/d.budget2026*100);}
for(const k of ['actual2025','budget2026','starting2027','hearing2027'])assert.ok(Math.abs(county.departments.reduce((s,d)=>s+d[k],0)-county.reportedTotal[k])<=2,'County source table total difference '+k);
assert.equal(county.workforce.reductionInForce+county.workforce.otherSeparations+county.workforce.reducedHours+county.workforce.retirements,county.workforce.affected);
assert.equal(county.fiscal.jailScheduled+county.fiscal.otherScheduled,county.fiscal.scheduledThrough2056);
assert.ok(county.openDecisions.every(d=>d.outcome===null));
for(const ext of ['html','txt'])assert.ok(existsSync('public/v2/research/county-fiscal-accountability-2026-12-15.'+ext));
assert.ok(existsSync('public/v2/data/county-fiscal-accountability-2026-12-15.csv'));
console.log('PASS county fiscal accountability dated source and arithmetic checks; not factual certification');

const mediaLibrary=read('v2/media-library.html');
const newMediaSources=['https://pueblococo.portal.civicclerk.com/','https://www.steelworks.us/archives/oral-history/','https://www.rmpbs.org/shows/colorado-experience/episodes/colorado-experience-pueblo-border-wars','https://www.colorado.edu/amrc/pueblo','https://pueblocc.edu/video-tours'];
for(const url of newMediaSources)assert.equal(mediaLibrary.split('href="'+url+'"').length,2,'single verified source destination '+url);
assert.match(mediaLibrary,/not every meeting has video/i);
assert.match(mediaLibrary,/not reviewed every recording/i);
assert.match(mediaLibrary,/do not grant permission to copy or republish recordings/i);
assert.match(mediaLibrary,/No live collection, transcript search or personal-profile tracking is enabled/i);
assert.doesNotMatch(mediaLibrary,/<(?:script|iframe|video|audio)\b/i);
console.log('PASS media discovery destinations and scoped source, consent and no-copy boundaries');
