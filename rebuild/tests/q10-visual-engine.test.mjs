import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {plan,resolveSlot,validateProject,duplicateFlags} from '../../scripts/q10-visual-engine.mjs';
import {applyApprovedVisuals} from '../../scripts/project-q10-visual.mjs';
const project=JSON.parse(fs.readFileSync(new URL('../../data/q10-visual-project.json',import.meta.url)));
test('73 independent artwork jobs and no reused motifs or filenames',()=>{
 assert.equal(validateProject(project).slots.length,73);const jobs=plan(project);
 assert.equal(jobs.length,73);assert.equal(new Set(jobs.map(j=>j.motif)).size,73);
 assert.equal(new Set(jobs.map(j=>j.asset)).size,73);
 assert.ok(jobs.every(j=>j.prompt.length<=1000));
});
test('plain language replacement selects one slot, keeps route and filename',()=>{
 const slot=resolveSlot(project,'replace the Ecoasis image');
 const before=plan(project,{replace:'Ecoasis'})[0];
 const after=plan(project,{replace:'replace the Ecoasis image with an aerial view'});
 assert.equal(after.length,1);assert.equal(after[0].id,slot.id);assert.equal(after[0].asset,before.asset);
 assert.notEqual(after[0].jobHash,before.jobHash);assert.match(after[0].prompt,/aerial view/);
});
test('ambiguous requests cannot modify multiple slots; accepted items skip routine regeneration',()=>{
 assert.throws(()=>resolveSlot(project,'budget'));
 const j=plan(project,{replace:'Ecoasis'})[0];
 assert.equal(plan(project,{accepted:{[j.id]:j}}).length,72);
});
test('duplicate image bytes and near-duplicate fingerprints are flagged',()=>{
 const a={id:'x',sha256:'abc',dhash:'0'.repeat(64)};
 assert.deepEqual(duplicateFlags(a,[{id:'y',sha256:'abc'},{id:'z',sha256:'different',dhash:'0'.repeat(63)+'1'}]),['y','z']);
});
test('approval changes exactly one target in projected HTML, leaves other links alone',()=>{
 const s=project.slots.find(s=>s.id==='ecoasis');
 const html='<a class="subject-tile" href="/ecoasis"><span class="art qp-original-scene" aria-hidden="true"></span><strong class="tile-title">Ecoasis</strong></a><a class="subject-tile" href="/other"><img class="art" src="/other.webp"><strong>Other</strong></a>';
 assert.equal(applyApprovedVisuals(html,project,{}),html);
 const active={ecoasis:{asset:s.asset}};
 const out=applyApprovedVisuals(html,project,active);
 assert.ok(out.includes(s.asset.replace(/^public\//,'')));
 assert.ok(out.includes('href="/ecoasis"'));assert.ok(out.includes('src="/other.webp"'));
 assert.throws(()=>applyApprovedVisuals(html+html,project,active));
});
