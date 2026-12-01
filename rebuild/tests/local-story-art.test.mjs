import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {localArt,applyLocalArt} from '../../scripts/project-local-story-art.mjs';
test('seven original landmark illustrations use unique intact bytes and unique explicit placements',()=>{
 assert.equal(localArt.length,7);
 assert.equal(new Set(localArt.map(x=>x.name)).size,7);
 assert.equal(new Set(localArt.map(x=>x.gitBlob)).size,7);
 assert.equal(new Set(localArt.map(x=>x.route+'#'+x.slot)).size,7);
 for(const entry of localArt){
  const bytes=fs.readFileSync('public/assets/local-story-art/'+entry.name+'.webp');
  assert(bytes.length<200000&&bytes.length>1000);
  assert.equal(bytes.subarray(0,4).toString(),'RIFF');
  assert.equal(bytes.subarray(8,12).toString(),'WEBP');
  assert.equal(crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),entry.gitBlob);
  assert(fs.existsSync('public/'+entry.route));
  const mock=entry.slot==='hero'?'<div class="qp-story-hero" data-qp-illustrated-story="true"><img class="qp-story-picture" src="/old.webp"><h1>Heading</h1><span class="qp-art-note">Concept illustration</span></div>':'<button type="button" data-studio-preset="water"><img src="/old.webp">Water</button>';
  const rendered=applyLocalArt(mock,entry);
  assert(rendered.includes('/assets/local-story-art/'+entry.name+'.webp'));
  assert(rendered.includes('AI-generated illustration'));
  assert(!rendered.includes('/old.webp'));
 }
});
