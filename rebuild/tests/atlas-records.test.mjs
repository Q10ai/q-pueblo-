import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {runInNewContext} from 'node:vm';
import {project} from '../../scripts/project-atlas-records.mjs';
import {projectLinks} from '../../scripts/project-public-links.mjs';
import {illustratedPage} from '../../scripts/project-illustrated-stories.mjs';
import {localArt,applyLocalArt} from '../../scripts/project-local-story-art.mjs';

const read=path=>fs.readFileSync('public/v2/'+path,'utf8');
const meta=JSON.parse(read('maps.v1.json')), html=read('maps.html');
const {waterSites:water,localRecords:local}=meta.atlas;
const byYear=year=>water.sites.filter(s=>s.series.some(p=>+p.start.slice(0,4)<=year && year<=+p.end.slice(0,4)));
test('Atlas topic directory and water records reproduce from the public registry',()=>{
  assert.equal(project(html,meta),html,'Run node scripts/project-atlas-records.mjs');
  assert.equal(local.records.length,20);
  assert.equal(new Set(local.records.map(s=>s.url)).size,local.records.length);
  for (const r of local.records) {
    assert.ok(r.period && r.scope && r.purpose && r.keywords && r.name);
    const u=new URL(r.url,meta.url);
    assert.equal(u.protocol,'https:');
    if (u.origin===new URL(meta.url).origin) {
      const target=fs.readFileSync('public'+u.pathname,'utf8');
      if (u.hash) assert.ok(target.includes('id="'+u.hash.slice(1)+'"'),r.url);
    }
  }
  assert.ok(local.records.some(r=>r.url.includes('county-fiscal-accountability-2026-12-15')));
  assert.ok(local.records.some(r=>r.url==='https://pueblocounty.gov/budget-and-finance-department/2027-budget'));
  assert.ok(local.records.some(r=>r.url==='https://www.pueblo.us/Archive/38'));
  assert.equal(local.edition,water.edition);
});
test('USGS coordinates, date spans and point-only GeoJSON stay separate from the simulation',()=>{
  assert.equal(water.datum,'WGS84');
  assert.equal(water.sites.length,6);
  assert.equal(new Set(water.sites.map(s=>s.id)).size,6);
  const context={module:{exports:{}}};
  runInNewContext(read('atlas-studio.js'),context);
  const {geo,project:projectPoints}=context.module.exports;
  const features=water.sites.map(s=>{
    assert.match(s.id,/^\d{8,15}$/);
    assert.equal(s.url,'https://waterdata.usgs.gov/monitoring-location/USGS-'+s.id+'/');
    assert.ok(s.longitude>-104.75 && s.longitude<-104.55 && s.latitude>38.24 && s.latitude<38.30);
    assert.ok(s.accuracyArcsec>0);
    for(const p of s.series){
      assert.ok(p.kind && p.start<=p.end && p.end<=water.edition);
      for(const d of [p.start,p.end]) assert.equal(new Date(d).toISOString().slice(0,10),d);
    }
    return {type:'Feature',geometry:{type:'Point',coordinates:[s.longitude,s.latitude]},properties:{id:s.id}};
  });
  const layer=geo({type:'FeatureCollection',features});
  assert.equal(layer.coordinateCount,6);
  assert.ok(!JSON.stringify(layer).includes('07099500'));
  const xy=projectPoints([layer]);
  for(const f of layer.features)assert.ok(xy(f.coordinates).every(Number.isFinite));
  assert.deepEqual(byYear(1921).map(s=>s.id),['07099500','07106500']);
  assert.equal(water.sites.find(s=>s.id==='07106500').series.find(p=>p.kind==='Daily data').start,'1922-01-01');
  assert.deepEqual(byYear(1978).map(s=>s.id),['07099400','381607104372500','07106500']);
  assert.equal(byYear(2026).length,4);
  assert.equal(byYear(2027).length,0);
  assert.match(html,/date range can have gaps/);
  assert.match(html,/no live readings or flood boundaries/);
});
test('Atlas links, fallback rows and 25 preview images survive the illustration and link steps',()=>{
  const route='v2/maps.html';
  let page=illustratedPage(html,route).html;
  for(const entry of localArt.filter(x=>x.route===route))page=applyLocalArt(page,entry);
  const r=projectLinks(page);
  assert.equal(r.totals.withheld,0);
  assert.equal((r.html.match(/data-atlas-art=/g)||[]).length,25);
  assert.equal((r.html.match(/data-marker=/g)||[]).length,6);
  assert.equal((r.html.match(/data-site=/g)||[]).length,6);
  assert.equal((r.html.match(/<li data-record /g)||[]).length,20);
  const ids=Array.from(r.html.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const [,target] of r.html.matchAll(/\shref="#([^"]+)"/g)) assert.ok(ids.includes(target),target);
  for (const file of ['atlas-water.js','atlas-search.js','atlas-studio.js']) {
    assert.doesNotMatch(read(file),/fetch\s*\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|innerHTML|navigator\.geolocation|indexedDB/);
  }
});
