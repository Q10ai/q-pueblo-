import {test} from 'node:test';
import assert from 'node:assert/strict';
import {food,validateFood,projectResidentTrust} from '../../scripts/project-resident-trust.mjs';
test('food referrals require dated reviews, known statuses, safe links and an available first option',()=>{
 validateFood(food);
 for(const edit of [x=>x.reviewBy=x.checked,x=>x.entries[0].status='guaranteed',x=>x.entries[0].source='http://example.test',x=>x.entries.reverse(),x=>x.entries.push(x.entries[0])]){
  const x=structuredClone(food);edit(x);assert.throws(()=>validateFood(x));
 }
});
test('resident guidance preserves previous text and distinguishes contact from data handling',()=>{
 const files=new Map([['v2/community-resources.html','<h2>Food &amp; groceries</h2>Original directory'],['v2/connect.html','<h1 id="contact">Contact</h1>Original options'],['v2/public-trust.html','<h1>Public trust, disclosures and corrections</h1>Original corrections']]);
 projectResidentTrust({read:p=>files.get(p),write:(p,v)=>files.set(p,v)});
 const help=files.get('v2/community-resources.html'),trust=files.get('v2/public-trust.html');
 assert(help.indexOf('Find a nearby food pickup')<help.indexOf('not taking new pantry applications'));
 assert.match(help,/Holiday hours and same-day availability were not confirmed/);
 assert.match(trust,/browser history or hosting logs/);
 assert.match(trust,/not completed a production-wide network/);
 for(const content of files.values())assert.match(content,/Original/);
});
