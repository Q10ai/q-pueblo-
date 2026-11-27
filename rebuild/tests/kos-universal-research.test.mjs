import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const kos=require('../../public/v2/kos-research-core.js');
const search=require('../../public/v2/library-search-core.js');

const sources=JSON.parse(fs.readFileSync('public/v2/public-resources.v1.json','utf8'));
const cats=JSON.parse(fs.readFileSync('public/v2/kos/public-search-categories.v1.json','utf8'));
const subjects=JSON.parse(fs.readFileSync('public/v2/subjects.v1.json','utf8'));
const families=new Set(cats.categories.flatMap(c=>c.sourceFamilyIds));

test('all 61 existing public source-family lanes remain mapped to 25 subjects',()=>{
 assert.equal(sources.indexedResourceCount,70); // Reviewed catalog expansion: 70 distinct records, still source leads only.
 assert.equal(sources.resources.length,sources.indexedResourceCount);
 assert.equal(cats.sourceFamilyCount,61);
 assert.equal(cats.categories.length,22);
 assert.equal(families.size,61);
 const tiles=new Set(subjects.subjects.map(s=>s.slug));
 for(const c of cats.categories){
  assert(c.relatedTileSlugs.length&&c.sourceFamilyIds.length);
  assert(c.relatedTileSlugs.every(t=>tiles.has(t)));
  assert.equal(c.scope,'DISCOVERY_LANE_NOT_VERIFIED_PROVIDER_CONNECTION');
 }
 assert.equal(new Set(sources.resources.map(x=>x.id)).size,70);
});

test('source leads are evidence leads, not a public-web completeness claim',()=>{
 const r=kos.rankSources('water in Pueblo',sources.resources,{today:'2026-11-22'});
 assert(r.length>=1);
 assert(r.every(x=>x.evidenceStatus==='PUBLIC_SOURCE_LEAD_UNVERIFIED'));
 assert(r.every(x=>x.url.startsWith('https://')));
 assert.equal(kos.rankSources('zzzzzzzzzzzzz',sources.resources,{today:'2026-11-22'}).length,0);
});

test('source-specific TTL warns about overdue reviews and does not erase history',()=>{
 assert.equal(kos.freshness({checked:'2026-11-14',reviewBy:'2026-11-20'},'2026-11-22'),'REVIEW_OVERDUE');
 assert.equal(kos.freshness({checked:'2026-11-14',reviewBy:'2026-12-01'},'2026-11-22'),'CATALOG_REVIEW_NOT_CLAIM_VERIFICATION');
 assert.equal(kos.freshness({checked:'2026-11-14'},'2026-11-22'),'SOURCE_REVIEW_DATE_UNKNOWN');
 assert.equal(kos.freshness({checked:'2026-11-14',reviewBy:'2026-11-20'},''),'SOURCE_REVIEW_DATE_UNKNOWN');
});

test('parallel research paths and other cities are framed as proposals',()=>{
 const p=kos.plan('Compare utility rates and water options',{place:'Other Colorado city'});
 assert(p.paths.length>=2);
 assert(p.paths.length<=5);
 assert(p.paths.every(x=>x.status==='SUGGESTED_RESEARCH_PATH_NOT_EXECUTED'));
 assert.equal(p.mode,'RESEARCH_PLAN_ONLY');
 assert.equal(p.claimVerification,'NOT_PERFORMED');
 assert(p.paths.some(x=>x.id==='comparable-places'));
 assert.equal(p.comparisonPlace,'Other Colorado city');
});

test('KOS reader joins existing index with source leads without fabricating findings',()=>{
 globalThis.QPKOSAnswer={
  assemble:({query,result,asOf})=>({
   state:'EXISTING_READING',title:'Closest existing research reading',
   summary:'Prior local research preview; not newly verified',
   report:result.hits[0]?.doc??null,leads:[],asOf
  })
 };
 try{
  const local=[{doc:{url:'/v2/read/issue-county-budget-2027.html',title:'County budget',
   text:'This is previous source-linked content.',collections:['current'],status:'DATED_READING',edition:'2026-11-21'}}];
  const answer=kos.summarize({
   question:'County budget and spending',localSearch:{hits:local,total:1},
   publicSources:sources.resources,categories:cats.categories,asOfDay:'2026-11-22',
   comparisonPlace:'Another city'
  });
  assert.equal(answer.state,'EXISTING_READING');
  assert.equal(answer.priorReading.title,'County budget');
  assert.equal(answer.publicClaimStatus,'NO_NEW_FACTUAL_CLAIMS_VERIFIED');
  assert.equal(answer.autoPublish,false);
  assert.equal(answer.otherCityStatus,'CITY_COMPARISON_REQUESTED_NOT_PERFORMED');
  assert(answer.originalSourceLeads.every(x=>x.evidenceStatus==='PUBLIC_SOURCE_LEAD_UNVERIFIED'));
  // A specific query may have no matching curated source; do not fabricate one.
 }finally{delete globalThis.QPKOSAnswer;}
});

test('malicious URLs and credentials are excluded from source search',()=>{
 const altered=[...sources.resources,{id:'fake-source',title:'Water',
  publisher:'X',url:'https://secret@example.org/token',description:'water',tags:['water']},
  {id:'fake-2',title:'Water',publisher:'X',
   url:'https://example.org/search?token=KEY',description:'water',tags:['water']}];
 const result=kos.rankSources('water',altered,{today:'2026-11-22'});
 assert(!result.some(x=>x.id.startsWith('fake')));
});

test('answer and human-governed static route exist without private content',()=>{
 const html=fs.readFileSync('public/v2/kos/ask.html','utf8');
 assert(html.includes('<h1>Ask Q Pueblo</h1>'));
 assert(html.includes('id="ask-kos-query"'));
 assert(html.includes('id="ask-kos-compare"'));
 assert(html.includes('id="ask-kos-consent"'));
 assert(html.includes('id="ask-kos-paper-consent"'));
 assert(html.includes('/v2/kos-paper-ui.js'));
 assert(html.includes('Generate a sourced research paper'));

 assert(html.includes('/v2/kos-research-core.js'));
 assert(html.includes('/v2/kos-search-ui.js'));
 assert(!html.includes('QP_KOS_RATE_SALT'));
});


test('every one of 26 entry paths and 176 topic sections reaches the same Ask KOS engine',()=>{
 const entries=JSON.parse(fs.readFileSync('public/v2/entry-stories.v1.json','utf8')).entries;
 const subjects=JSON.parse(fs.readFileSync('public/v2/subjects.v1.json','utf8')).subjects;
 assert.equal(entries.length,26);
 let count=0;
 for(const e of entries){
  const html=fs.readFileSync('public/v2/kos/'+e.slug+'.html','utf8');
  assert(html.includes('href="/v2/kos/ask.html?q='),e.slug+' lacks KOS search');
  const sub=subjects.find(s=>s.slug===e.slug)?.subtopics||[];
  const matches=(html.match(/Ask Q Pueblo about this topic/g)||[]).length;
  assert.equal(matches,sub.length,e.slug+' KOS topic links');
  count+=matches;
 }
 assert.equal(count,176);
});
