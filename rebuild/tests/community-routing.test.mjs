import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {guidedQuestions} from '../../scripts/project-answer-delivery.mjs';
const require=createRequire(import.meta.url);
const {communityDestination}=require('../../public/v2/answer-delivery-core.js');
const html=readFileSync('public/v2/community-life.html','utf8');
test('community questions open actual matching directory anchors rather than research papers',()=>{
 const cases=[['Things to do, eat, see and create in Pueblo current findings',''],['where are food trucks','food-trucks'],['restaurants in Pueblo','dining'],['church bazaars','bazaars'],['churches','faith'],['specialty markets','shopping'],['art classes','arts'],['local concerts','entertainment'],['5ks','races'],['sports leagues','sports'],['holiday events','festivals'],['family activities','family'],['hiking trails','outdoors']];
 for(const [q,anchor] of cases){assert.equal(communityDestination(q)?.url,'/v2/community-life.html'+(anchor?'#'+anchor:''),q);if(anchor)assert.ok(html.includes('id="'+anchor+'"'));}
 assert.equal(communityDestination('Pueblo restaurant zoning ordinance'),null);
 assert.equal(communityDestination('city budget and parks funding'),null);
 assert.equal(communityDestination('Pueblo airport hangar veto'),null);
});
test('suggested practical questions resolve to verified directory fragments',()=>{
 for(const q of guidedQuestions('Things to do, eat, see and create in Pueblo')){assert.match(q.href,/^\/v2\/community-life\.html#[a-z-]+$/);assert.ok(html.includes('id="'+q.href.split('#')[1]+'"'));}
});
