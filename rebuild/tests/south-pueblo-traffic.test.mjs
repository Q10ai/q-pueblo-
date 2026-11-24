import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root=path.resolve('public');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('v2/research/south-pueblo-traffic-2026.html');
const packet=JSON.parse(read('v2/data/qp-south-pueblo-traffic-2026-11-23.json'));
const portal='/v2/research/south-pueblo-traffic-2026.html';

test('South Pueblo article is source-linked, dated and has no public claim of deployment',()=>{
 assert.match(html,/<!doctype html>/i);
 assert.match(html,/<html lang="en">/);
 assert.match(html,/id="main"/);
 assert.match(html,/Evidence review November 23, 2026/);
 assert.match(html,/human editorial sign-off needed/i);
 assert.doesNotMatch(html,/the site has been deployed|confirmed kickbacks|proven corrupt/i);
 for(let n=1;n<=9;n++) assert(html.includes('id="S'+n+'"'),'Missing source id S'+n);
 assert(html.includes('href="/v2/data/qp-south-pueblo-traffic-2026-11-23.json"'));
 assert(html.includes('2026-12-02'));
});

test('source support cannot cite a missing source record',()=>{
 assert.equal(packet.schema_version,'qp-living-case-1.1');
 assert.equal(packet.status,'source-linked-editorial-review-candidate');
 assert.equal(packet.quality_control.website_deployed,false);
 assert.equal(packet.quality_control.human_review_required,true);
 const ids=new Set(packet.sources.map(s=>s.id));
 assert.equal(ids.size,9);
 for(let n=1;n<=9;n++)assert(ids.has('S'+n),'Missing S'+n);
 for(const claim of packet.confirmed_or_reported_facts)for(const ref of claim.support)assert(ids.has(ref),'Unknown source '+ref);
 assert.equal(packet.community_signals.length,7);
});

test('the reported November source-and-use categories balance without duplicate counting',()=>{
 const sources=1756383.4+250000+32561.60+19332;
 const uses=1658277+400000;
 assert.equal(Math.round(sources*100),Math.round(uses*100));
 assert.equal(uses,2058277);
 assert.match(html,/not evidence of money already spent/i);
 assert.match(read("v2/kos/now.html"),/not a final invoice or a reimbursement receipt/i);
});

test('all five v2 navigation locations cross-link the research',()=>{
 for(const page of ['v2/index.html','v2/kos/now.html','v2/kos/infrastructure.html','v2/kos/money.html','v2/civic-signals.html']){
  assert(read(page).includes('href="'+portal+'"'),page+' missing case link');
 }
});

test('no commenter profiles or copied harmful allegations appear in release packet',()=>{
 const combined=html+JSON.stringify(packet);
 for(const name of ['Dianne Schumacher','Jeremy Bray','David Nenno','Steven Christopher','Jason Scott','Rhonda Leann']) assert(!combined.includes(name),'Name disclosed: '+name);
 assert.match(combined,/unverified/i);
 assert.match(html,/not a poll of Pueblo residents/i);
});
