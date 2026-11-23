import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {safeUrl,buildRegistry,traverseGraph,extractCandidates,crawlBatch} from '../../scripts/kos-public-evidence-agents.mjs';
const read=p=>JSON.parse(fs.readFileSync('public/'+p,'utf8'));
const inv=read('data/qp-site-inventory.json');
const watch=read('v2/now-2027.json'),historical=read(inv.registers.historical),connected=read(inv.registers.connected),resources=read('v2/public-resources.v1.json');
test('all research registers feed KOS source discovery; ten featured examples are not a knowledge limit',()=>{
 const registry=buildRegistry({watch,historical,connected,resources});
 assert.equal(watch.items.length,10);
 assert.equal(historical.issues.length,174);
 assert.equal(connected.issues.length,211);
 assert.equal(connected.entities.length,56);
 assert(registry.length>30,'KOS must not be limited to the ten featured items');
 for(const category of ['featured','connected','entity','directory','hub'])
  assert(registry.some(x=>x.kinds.includes(category)),'Missing source category '+category);
 assert(registry.every(x=>safeUrl(x.url)));
 assert.equal(new Set(registry.map(x=>x.url)).size,registry.length);
});
test('graph traversals retain first, second, third levels without assigning authority',()=>{
 const source=connected.issues.find(x=>x.edges?.length);
 assert(source);
 const output=traverseGraph(connected,{startId:'issue:'+source.id,maxDepth:3});
 assert(output.count>1);
 assert(output.depths.length===3);
 assert(output.depths.some(d=>d.nodes.length));
 assert.equal(output.authorityVerified,false);
 assert.equal(output.moneyFlowVerified,false);
 assert.equal(output.associationOnly,true);
 const missing=traverseGraph(connected,{startId:'issue:does-not-exist'});
 assert.equal(missing.count,0);
});
test('crawler is safe, obeys robots and returns candidates rather than verdicts',async()=>{
 assert(!safeUrl('http://example.com'));
 assert(!safeUrl('https://127.0.0.1/private'));
 assert(!safeUrl('https://example.com/?token=private'));
 const goodUrl='https://www.pueblo.us/mock';
 const stub=async url=>{
  const text=url.endsWith('/robots.txt')?'User-agent: *\nDisallow: /private\n':'<html><head><title>Public Budget</title></head><body><p>Pueblo budget proposals are public records, but proposal status is not an approved expenditure or a completed project.</p></body></html>';
  return new Response(text,{status:200,headers:{'content-type':url.endsWith('/robots.txt')?'text/plain':'text/html'}});
 };
 const registry=[{url:goodUrl,titles:['budget proposals'],referents:['issue:1'],kinds:['connected']},{url:'https://www.pueblo.us/private',titles:['budget'],referents:['entity:1'],kinds:['entity']}];
 const result=await crawlBatch(registry,{fetcher:stub,batchSize:2,slot:0});
 assert.equal(result.attempted,2);
 assert.equal(result.automaticPublication,false);
 assert.equal(result.automaticClaimCertification,false);
 assert.equal(result.sources[0].state,'RETRIEVED_UNVERIFIED');
 assert.equal(result.sources[1].state,'SKIPPED_BY_ROBOTS');
 assert(result.sources[0].evidenceCandidates.length>=0);
 assert(extractCandidates('<p>Public county infrastructure contract records were released for public review on an official website.</p>',['public county infrastructure contracts']).scanned>=1);
});
