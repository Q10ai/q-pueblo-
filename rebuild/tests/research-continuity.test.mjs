import test from 'node:test';
import assert from 'node:assert/strict';
import {reconcileHomes,duplicateGroups,compareSnapshots} from '../../scripts/project-research-continuity.mjs';
test('explicit homes are distinct from suggestions and dormant records',()=>{
 const queue={historical:[{id:'A',title:'Older item'}],intakeAmendments:[{records:[{intakeId:'P',title:'Parent',homeRoutes:['/read.html#detail'],subjects:['water']},{intakeId:'S',title:'Splinter',kind:'splinter',parentIntakeId:'P',subjects:['water']},{intakeId:'D',title:'Dormant'},{intakeId:'M',title:'Missing',homeRoutes:['/missing.html']}]}]};
 const records=reconcileHomes(queue,new Set(['read.html','v2/kos/water.html','v2/record.html']),[{id:'historical:A',url:'/v2/record.html?id=historical%3AA'}]);
 assert.equal(records.length,5);assert.equal(records[0].state,'READING_HOME_PRESENT');
 assert.equal(records[1].state,'READING_HOME_PRESENT');assert.equal(records[2].state,'CANDIDATE_HOME_REVIEW');
 assert.equal(records[2].parent,'intake:P');assert.equal(records[3].state,'DORMANT_NO_HOME');
 assert.deepEqual(records[4].missing,['/missing.html']);
});
test('duplicate texts are review groups, never identity merges',()=>{
 const a=duplicateGroups([{id:'one',text:'same'},{id:'two',text:'same'},{id:'three',text:'different'}]);
 assert.deepEqual(a[0].ids,['one','two']);assert.equal(a[0].disposition,'REVIEW_ONLY_PRESERVE_IDENTITIES');
});
test('build comparison identifies changed, missing and repeated research without inventing a baseline',()=>{
 const p={schema:'qp.research-continuity.v1',fingerprints:[{id:'a',sha256:'1'},{id:'b',sha256:'2'},{id:'c',sha256:'3'}]};
 const n={...p,fingerprints:[{id:'a',sha256:'1'},{id:'b',sha256:'4'},{id:'d',sha256:'5'}]};
 assert.equal(compareSnapshots(null,n).state,'BASELINE_NOT_AVAILABLE');
 assert.deepEqual(compareSnapshots(p,n),{state:'RESEARCH_CONTENT_CHANGED',added:['d'],changed:['b'],removed:['c'],unchanged:['a']});
 assert.equal(compareSnapshots(p,p).state,'SAME_RESEARCH_FINGERPRINTS');
});
