import test from 'node:test';
import assert from 'node:assert/strict';
import {policy,assessReview,projectCivicGovernance} from '../../scripts/project-civic-governance.mjs';
const good={claims:[{classification:'DOCUMENTED',sourceIds:['s1']},{classification:'SIMULATION',assumptions:'Fixed input',limits:'Illustrative only'}],privacyReviewed:true,competingExplanationsReviewed:true,lenses:policy.reviewLenses,openBlockers:[]};
test('review assessment cannot authorize publication and requires explicit evidence boundaries',()=>{
 assert.equal(assessReview(good).readyForHumanReview,true);
 assert.equal(assessReview(good).publicationAuthorized,false);
 for(const bad of [{claims:[{classification:'DOCUMENTED'}]},{claims:[{classification:'SIMULATION'}]},{claims:[{classification:'APPROVED_BY_AI'}]},{privacyReviewed:false},{competingExplanationsReviewed:false},{lenses:[]},{openBlockers:['UNRESOLVED_ARTIFACT_INTEGRITY']}]){
  const r=assessReview({...good,...bad});assert.equal(r.readyForHumanReview,false);assert.equal(r.publicationAuthorized,false);
 }
});
test('governance page is static, accessible and linked; existing reading retained',()=>{
 const files=new Map(['v2/library.html','v2/legal.html','v2/now.html','v2/research/project-falcon-2026-11-24.html'].map(p=>[p,'<main><h1>Existing title</h1><p>Existing content</p></main>']));
 const receipt=projectCivicGovernance({read:p=>files.get(p),write:(p,c)=>files.set(p,c)});
 assert.equal(receipt.publicationAuthorized,false);
 assert.equal(receipt.lenses,12);
 const page=files.get('v2/research-principles.html');
 assert.match(page,/lang="en"/);assert.match(page,/id="main"/);assert.match(page,/viewport/);assert(!/<(?:script|form|iframe)\b/i.test(page));
 assert(page.includes('not an official government service'));
 for(const p of ['v2/library.html','v2/legal.html','v2/now.html','v2/research/project-falcon-2026-11-24.html'])assert(files.get(p).includes('Existing content'));
 assert(files.get('v2/now.html').includes('project-falcon-2026-12-08.html'));
 assert(files.get('v2/library.html').includes('/v2/research-principles.html'));
});
