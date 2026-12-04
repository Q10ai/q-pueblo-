import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {projectSemanticTopicQuality} from '../../scripts/project-semantic-topic-quality.mjs';
const require=createRequire(import.meta.url);
const {exactTopicDestination,exactTopicMatches}=require('../../public/v2/answer-delivery-core.js');
const staged=new Map();
const read=p=>staged.get(p)??readFileSync('public/'+p,'utf8');
const write=(p,v)=>staged.set(p,v);
test('all 176 exact topics receive distinct editorial guidance and preserve research panels',()=>{
 projectSemanticTopicQuality({read,write});
 const index=JSON.parse(read('v2/semantic-topic-index.v1.json'));
 const receipt=JSON.parse(read('v2/semantic-topic-quality-receipt.v1.json'));
 assert.equal(index.topics.length,176);
 assert.equal(new Set(index.topics.map(x=>x.answer)).size,176);
 assert.equal(receipt.repeatedIntroInstancesRemoved,176);
 assert.equal(receipt.independentFactCheck,false);
 for(const t of index.topics){
  const [route,anchor]=t.url.slice(1).split('#');
  const html=read(route);
  assert.ok(html.includes('id="'+anchor+'"'));
  assert.ok(html.includes('data-semantic-topic="'+t.id+'"'));
  const original=readFileSync('public/'+route,'utf8');
  assert.ok(original.includes('id="'+anchor+'"'));
 }
 assert.equal(exactTopicDestination(index.topics,'Sports and leagues in Pueblo').practicalRoute,'/v2/community-life.html#sports');
 assert.equal(exactTopicDestination(index.topics,'Utility rates and hearings in Pueblo').subject,'energy');
 assert.equal(exactTopicDestination(index.topics,'Pueblo airport hangar veto'),null);
 assert.equal(exactTopicDestination(index.topics,'What are the costs of sports leagues?'),null);
 assert.equal(exactTopicDestination(index.topics,'Digital access in Pueblo'),null);
 assert.equal(exactTopicMatches(index.topics,'Digital access in Pueblo').length,2);
 assert.equal(exactTopicDestination(index.topics,'Digital access in Pueblo','media').subject,'media');
});
