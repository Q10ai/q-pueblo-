// Structural validation of the November 23 Pueblo production portfolio.
// Does not verify facts, votes, employer hiring, or publication authority.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
const root=path.resolve('public');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const entry='v2/research/pueblo-production-portfolio-20261123.html';
const jsonPath='data/qp-production-portfolio-20261123.json';
const page=read(entry),record=JSON.parse(read(jsonPath));
const now=read('v2/now.html'),economy=read('v2/kos/economy.html');
const manifest=JSON.parse(read('v2/publication-build.v1.json'));
const sitemap=read('sitemap.xml');
assert.equal(record.schema,'qp.production-portfolio.v1');
assert.equal(record.id,'QP-ECON-PRODUCTION-20261123');
assert.equal(record.edition,'2026-11-23');
assert.equal(record.approval,'PENDING_HUMAN_EDITORIAL_REVIEW');
assert.equal(record.publicationStatus,'EXACT_RELEASE_READBACK_REQUIRED');
assert.equal(record.projects.length,4);
assert.equal(new Set(record.projects.map(x=>x.id)).size,record.projects.length);
assert.equal(record.sources.length,7);
assert.equal(new Set(record.sources.map(x=>x.id)).size,record.sources.length);
assert(record.sources.find(x=>x.id==='SRC-1')?.url==='https://puebloco.portal.civicclerk.com/event/1691/overview');
for(const source of record.sources){
 assert(source.publisher&&source.title&&source.role,'Incomplete source');
 if(source.url){const u=new URL(source.url);assert.equal(u.protocol,'https:');assert(!u.username&&!u.password);}
}
for(const p of record.projects){
 assert(p.name&&p.lifecycleState&&p.claimAttribution==='SRC-7','Project attribution/stage not present');
 assert(Array.isArray(p.openChecks)&&p.openChecks.length>=4,'Project needs verification gates');
 assert(Array.isArray(p.subjects)&&p.subjects.includes('economy'),'Missing economy crosswalk');
}
const little=record.projects.find(x=>x.name==='Little Leaf Farms');
const falcon=record.projects.find(x=>x.name==='Project Falcon');
assert(little&&falcon);
assert.equal(little.proposedCityAppropriationUSD,6169600);
assert.deepEqual(little.decision.items,['R12','R13']);
assert.deepEqual(falcon.decision.items,['N7']);
assert.equal(falcon.decision.outcome,'UNVERIFIED');
assert.equal(little.decision.outcome,'UNVERIFIED');
assert.equal(record.illustrations.find(x=>x.project==='Falcon').valueUSD,23440000);
assert.equal(record.illustrations.find(x=>x.project==='Little Leaf').valueUSD,11800000);
assert(/<!doctype html>/i.test(page)&&page.includes('id="main"')&&page.includes('<h1>'),'Report HTML shell');
assert(page.includes('https://puebloco.portal.civicclerk.com/event/1691/overview'),'Primary docket link');
assert(!page.includes('research/pueblo-production-portfolio-20261123.html"') || page.includes('/v2/research/pueblo-production-portfolio-20261123.html'),'Canonical path');
const publicPath='/'+entry;
for(const [origin,html] of [['Now',now],['Economy',economy]]){
 assert(html.includes('href="'+publicPath+'"'),origin+' missing report');
 assert(html.includes('href="/'+jsonPath+'"'),origin+' missing evidence data');
}
assert(sitemap.includes('<loc>https://qpueblo.pages.dev/'+entry+'</loc>'));
assert(!sitemap.includes('<loc>https://qpueblo.pages.dev/research/pueblo-production-portfolio-20261123.html</loc>'));
const m=manifest.generatedFiles.find(x=>x.file===entry);
assert(m,'Report absent from deterministic publication allowlist');
const hash=crypto.createHash('sha256').update(page).digest('hex');
assert.equal(m.sha256,hash,'Report manifest drift');
assert(read('v2/now.html').includes('id="production-portfolio-20261123"'),'Missing feature');
assert(read('v2/now.html').includes('id="now-root"'),'Top 10 may not be replaced by extra coverage');
assert(read('v2/publication-build.v1.json').includes('"humanEditorialApproval": "PENDING"'),'Publication approval gate');
console.log(JSON.stringify({status:'STRUCTURAL_PASS_NOT_EDITORIAL_APPROVAL',projects:4,sources:7,sourceRecord:record.edition,report:entry,sha256:hash,publication:'PENDING_HUMAN_APPROVAL'}));
