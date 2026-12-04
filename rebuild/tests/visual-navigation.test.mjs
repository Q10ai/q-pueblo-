import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
test('public map navigation links and metadata agree',()=>{
 const page=read('public/v2/maps.html'), meta=JSON.parse(read('public/v2/maps.v1.json'));
 assert.equal(meta.schema,'qp.public.visual-navigation.v1');
 assert.equal(meta.resources.length,9);
 assert.equal(meta.resources.filter(r=>r.id==='regional-commerce').length,1);
 for(const r of meta.resources){const u=new URL(r.url);assert.equal(u.origin,'https://qpueblo.pages.dev');assert.ok(page.includes('href="'+u.pathname+u.hash+'"'));const file='public'+u.pathname;assert.ok(fs.existsSync(file));if(u.hash)assert.ok(read(file).includes('id="'+u.hash.slice(1)+'"'));}
 for(const f of ['index.html','visuals.html','kos/ask.html'])assert.ok(read('public/v2/'+f).includes('href="/v2/maps.html"'));
 assert.doesNotMatch(page,/<iframe|navigator\.geolocation/i);
 assert.ok(page.includes('aria-label="Pueblo connects'));
 assert.ok(page.includes('rel="canonical"'));
});

test('external map providers are link-only, city-scoped and credential-free',()=>{
 const page=read('public/v2/maps.html'), meta=JSON.parse(read('public/v2/maps.v1.json'));
 const links=meta.locationResources.filter(x=>x.access==='external-link-only');
 assert.equal(links.length,14);
 assert.equal(meta.cityReference.name,'City of Pueblo, Colorado');
 for(const r of links){const u=new URL(r.url);assert.equal(u.protocol,'https:');assert.equal(u.username,'');assert.equal(u.password,'');assert.equal(u.searchParams.has('key'),false);assert.ok(page.includes(r.url.replaceAll('&','&amp;')));}
 assert.doesNotMatch(page,/<iframe|navigator\.geolocation/i);
});

test('atlas groups are complete, accessible, and linked from a standalone tile',()=>{
 const page=read('public/v2/maps.html'),meta=JSON.parse(read('public/v2/maps.v1.json')),home=read('public/v2/index.html'),js=read('public/v2/atlas-search.js');
 assert.equal(meta.atlas.groups.length,12);
 assert.equal(meta.atlas.groups.flatMap(g=>g.sources).length,62);
 assert.equal(new Set(meta.atlas.groups.map(g=>g.id)).size,12);
 for(const g of meta.atlas.groups){assert.ok(page.includes('id="atlas-'+g.id+'"'));assert.ok(page.includes('href="#atlas-'+g.id+'"'));for(const s of g.sources){const u=new URL(s.url);assert.equal(u.protocol,'https:');assert.equal(u.searchParams.has('key'),false);assert.ok(page.includes(s.url.replaceAll('&','&amp;')));assert.equal(s.access,'external-link-only');}}
 assert.ok(home.includes('aria-label="Regional Atlas"'));
 assert.equal((home.match(/data-entry-card\b/g)||[]).length,26);
 assert.ok(page.includes('id="atlas-search-status" role="status"'));
 assert.ok(page.includes('src="/v2/atlas-search.js"'));
 assert.doesNotMatch(js,/fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|innerHTML|navigator\.geolocation/);
});

test('official emergencies are separated from scientific observations and hypothetical shocks',()=>{
 const page=read('public/v2/maps.html'),meta=JSON.parse(read('public/v2/maps.v1.json'));
 for(const id of ['science','emergency','shocks'])assert.ok(meta.atlas.groups.some(g=>g.id===id));
 assert.ok(page.includes('Q Pueblo is not an emergency alert system'));
 assert.ok(page.includes('For immediate danger in the United States, call 911'));
 assert.ok(page.includes('not for preservation of life or property'));
 assert.equal(meta.atlas.shockScenarios.length,5);
 for(const s of meta.atlas.shockScenarios){assert.equal(s.status,'ILLUSTRATIVE_NOT_FORECAST');assert.ok(page.includes('<summary>'+s.name+'</summary>'));}
});

test('sandbox game uses bounded deterministic fictional allocation and explicit assumptions',async()=>{
 const {runInNewContext}=await import('node:vm');const context={module:{exports:{}}};
 runInNewContext(read('public/v2/atlas-sandbox.js'),context);
 const {simulate}=context.module.exports, meta=JSON.parse(read('public/v2/maps.v1.json')).atlas.sandbox;
 const page=read('public/v2/maps.html');assert.ok(page.includes('id="atlas-sandbox"'));assert.ok(page.includes('src="/v2/atlas-sandbox.js"'));
 assert.equal(meta.actualEmergencyUse,false);
 for(const [scenario,need] of Object.entries(meta.assumptions)){
  const r=simulate(scenario,[4,4,4]);assert.equal(r.status,'ILLUSTRATIVE_NOT_FORECAST');assert.equal(r.remaining,0);
  assert.equal(r.gap,need.reduce((s,n)=>s+Math.max(0,n-7),0));
  for(let a=0;a<=12;a++)for(let b=0;b<=12-a;b++)for(let c=0;c<=12-a-b;c++){
   const result=simulate(scenario,[a,b,c]);assert.ok(result.gap>=0);assert.equal(result.remaining,12-a-b-c);assert.ok(result.rows.every(x=>x.met+x.gap===x.need));
  }
 }
 for(const a of [[13,0,0],[-1,0,1],[4,4,5],[1.2,0,0],[1,2]])assert.throws(()=>simulate('weather',a));
 assert.throws(()=>simulate('unknown',[0,0,0]));
 assert.doesNotMatch(read('public/v2/atlas-sandbox.js'),/fetch\(|XMLHttpRequest|localStorage|navigator\.geolocation|innerHTML/);
});

test('Atlas Studio water arithmetic and bounded geometry import',async()=>{
 const {runInNewContext}=await import('node:vm');const context={module:{exports:{}}};
 const js=read('public/v2/atlas-studio.js'),page=read('public/v2/maps.html'),meta=JSON.parse(read('public/v2/maps.v1.json')).atlas.studio;
 runInNewContext(js,context);const {water,geo,project,frame}=context.module.exports;
 const r=water(15,20,10);assert.equal(r.supply,96);assert.equal(r.demand,103.5);assert.equal(r.balance,-7.5);assert.equal(r.breakEvenConservation,16.5217);
 for(let g=0;g<=50;g+=5)for(let d=0;d<=50;d+=5)for(let c=0;c<=40;c+=5){const x=water(g,d,c);assert.ok(Math.abs(x.supply-x.demand-x.balance)<0.0002);assert.equal(x.status,'ILLUSTRATIVE_NOT_FORECAST');assert.ok(x.demand>=0&&x.supply>=0);}
 for(const a of [[NaN,0,0],[-1,0,0],[0,51,0],[0,0,41],['15',20,10]])assert.throws(()=>water(...a));
 const fc=(type,coordinates)=>({type:'FeatureCollection',features:[{type:'Feature',properties:{private:'discard-me'},geometry:{type,coordinates}}]});
 const a=geo(fc('Point',[-104.6,38.2])),b=geo(fc('LineString',[[-104.7,38.1],[-104.5,38.3]])),c=geo(fc('Polygon',[[[-104.7,38.1],[-104.5,38.1],[-104.5,38.3],[-104.7,38.1]]]));
 assert.equal(a.coordinateCount,1);assert.equal(c.coordinateCount,4);assert.ok(!JSON.stringify(a).includes('discard-me'));
 const p=project([a,b,c]);assert.ok(p([-104.6,38.2]).every(Number.isFinite));
 for(const x of [fc('Point',[181,0]),fc('Point',[0,90]),fc('LineString',[[179,0],[-179,0]]),fc('Polygon',[[[0,0],[1,0],[1,1],[0,1]]]),fc('MultiPoint',[[0,0]]),{...fc('Point',[0,0]),crs:{}}])assert.throws(()=>geo(x));
 assert.throws(()=>project([geo(fc('Point',[0,0])),geo(fc('Point',[40,0]))]));
 assert.throws(()=>geo({type:'FeatureCollection',features:Array.from({length:251},()=>fc('Point',[0,0]).features[0])}));
 const story=frame({growth:15,reduction:20,conservation:10,layers:[{id:'water',opacity:.8}],effect:'immersive',stage:50});assert.equal(story.model.balance,-7.5);assert.equal(story.publicationAuthorized,false);assert.equal(story.mode,'SYNTHETIC');
 assert.equal(meta.nativePowerPointExport,false);assert.equal(meta.calibratedTwin,false);
 for(const id of ['atlas-studio','studio-map','studio-mode','studio-files','studio-model','studio-story','studio-export','studio-image'])assert.ok(page.includes('id="'+id+'"'));
 for(const id of meta.modes[0].layers)assert.ok(page.includes('id="studio-layer-'+id+'"'));
 assert.doesNotMatch(js,/fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|innerHTML|navigator\.geolocation/);
});

test('Atlas research is registered and directly accessible from studio',()=>{
 const registry=JSON.parse(read('public/v2/research-papers.v1.json'));
 const paper=registry.papers.find(x=>x.id==='paper:atlas-visual-intelligence-2026-11-24');
 assert.ok(paper);assert.equal(paper.sources.length,17);
 assert.ok(paper.text.includes('16.5217%'));assert.ok(paper.text.includes('No Gamma-equivalent'));
 assert.equal(read('public'+paper.download),paper.text);
 const html=read('public'+paper.url);assert.ok(html.includes('id="section-15"'));assert.ok(html.includes('id="sources"'));
 assert.ok(read('public/v2/maps.html').includes('href="'+paper.url+'"'));
});

test('Atlas leads with real external map choices and keeps practice distinct',()=>{
 const page=read('public/v2/maps.html'),meta=JSON.parse(read('public/v2/maps.v1.json')).atlas.entryViews;
 assert(page.indexOf('id="atlas-real-views"')<page.indexOf('id="atlas-studio"'));
 assert.equal(meta.views.length,14);assert.equal(meta.practicePresets.length,7);
 for(const v of meta.views){assert.equal(new URL(v.url).protocol,'https:');assert(page.includes(v.url.replaceAll('&','&amp;')));}
 for(const p of meta.practicePresets)assert(page.includes('data-studio-preset="'+p.id+'"'));
 assert.match(page,/id="studio-empty-map"/);assert.match(page,/id="studio-import"/);
});
