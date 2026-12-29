import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
test('December 28 agenda preserves all 36 decisions as pending and separates budget measures',()=>{
 const x=JSON.parse(fs.readFileSync('rebuild/data/municipal-reconciliation-2026-12-28.v1.json','utf8'));
 assert.equal(x.count,36); assert.equal(x.records.length,36); assert.equal(new Set(x.records.map(r=>r.item)).size,36);
 for(const r of x.records){assert.match(r.decision_status,/scheduled; not voted/);assert.match(r.source,/^https:\/\/puebloco\.portal\.civicclerk\.com\/event\/1692\/files\/report\/\d+$/);}
 const get=id=>x.records.find(r=>r.item===id);
 assert.equal(get('M13').proposed_amount_usd,4406000);
 assert.equal(get('Q1').proposed_amount_usd,4671007.30);
 assert.equal(get('M2').proposed_amount_usd,60827);
 assert.match(get('S1').boundary,/No override/);
 assert.match(get('S10').boundary,/not new money/);
 assert.match(get('M10').proposal,/Obvio/);
 let p=JSON.parse(fs.readFileSync('public/v2/research-papers.v1.json','utf8')).papers.find(p=>p.id==='paper:council-dec28-2026');
 assert(p);assert.equal(p.text,fs.readFileSync('public/v2/research/council-dec28-2026.txt','utf8'));
 assert.equal(p.sources.length,47);
 assert.equal(p.sources.filter(s=>s.url.includes("fileId%3D7497")).length,1);
 assert.equal(new Set(p.sources.map(s=>s.url)).size,47);
 assert.equal(x.packet.pages,524); assert.equal(x.latestPacket.pages,537); assert.equal(x.latestPacket.file_id,7498); assert.equal(x.latestPacket.sha256,"a6480ec50dca2b48eae2e6e1813a8b11d4108f769151d92f0d497c29e4e59dda"); assert.equal(x.latestPacket.decisionItems,36); assert.equal(x.latestPacket.agendaEntries,38); assert.equal(p.sources.filter(s=>s.url==="https://puebloco.portal.civicclerk.com/event/1692/files/agenda/7498").length,1); assert.match(p.text,/14 payments of \$220,000 and six of \$221,000/); assert.equal(14*220000+6*221000,4406000); assert.equal(4406000*0.0105,46263); assert.match(p.text,/one staff paragraph says R-2/);
 assert.equal(x.packet.sha256,"13959212c5497a6a7539931c426450a453d52de1c9df9fa6bffc45011b833061");
 assert.deepEqual(get("S1").reviewed_packet_pages,[361,362,363,364,365,366,367,368]);
 assert(p.abstract.includes('do not establish passage'));
});
