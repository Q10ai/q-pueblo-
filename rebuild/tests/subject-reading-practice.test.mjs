import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readingPractice} from '../../scripts/subject-reading-practice.mjs';
test('reading practice is optional, grounded in a local example, and reveals feedback on request',()=>{
 for(const k of ['money','governance','help']){
  const block=readingPractice(k);
  assert.match(block,/<aside[^>]*>.*Quick check:.*<details><summary>See the answer<\/summary>.*href="\/[^"]+#[-a-z]+"/);
  assert(!block.includes('<details open'));
 }
 assert.equal(readingPractice('water'),'');
 assert.equal(readingPractice('toString'),'');
});
