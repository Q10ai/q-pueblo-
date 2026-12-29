import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {plan,resolveSlot,validateProject,duplicateFlags} from '../../scripts/q10-visual-engine.mjs';
import {applyApprovedVisuals} from '../../scripts/project-q10-visual.mjs';
const project=JSON.parse(fs.readFileSync(new URL('../../data/q10-visual-project.json',import.meta.url)));
test('74 independent artwork jobs and no reused motifs or filenames',()=>{
 assert.equal(validateProject(project).slots.length,74);const jobs=plan(project);
 assert.equal(jobs.length,74);assert.equal(new Set(jobs.map(j=>j.motif)).size,74);
 assert.equal(new Set(jobs.map(j=>j.asset)).size,74);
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
 assert.equal(plan(project,{accepted:{[j.id]:j}}).length,73);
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

test('screenshot batch selects exactly twelve independent targets',()=>{
 const ids=project.repairBatches['screenshot-2026-12-05'];
 const jobs=plan(project,{batch:'screenshot-2026-12-05'});
 assert.equal(ids.length,12);
 assert.deepEqual(jobs.map(j=>j.id),ids);
 assert.equal(new Set(jobs.map(j=>j.asset)).size,12);
 assert.ok(jobs.every(j=>j.prompt.length<=1000));
 assert.throws(()=>plan(project,{batch:'missing'}));
 assert.throws(()=>plan(project,{batch:'screenshot-2026-12-05',replace:'Ecoasis'}));
});
test('nested visual preview is replaced intact without touching the destination or title',()=>{
 const s=project.slots.find(s=>s.id==='visual-connected');
 const html='<a class="qp-restored-visual-tile" href="/v2/visuals.html#visual-connected"><span class="qp-visual-art-slot"><svg viewBox="0 0 10 10"></svg><span class="qp-visual-picture qp-original-scene qp-isolated-scene"><svg class="qp-scene-crop"></svg></span></span><span class="qp-feature-label"><strong>Interconnections</strong><span>See which research subjects intersect</span></span></a>';
 const out=applyApprovedVisuals(html,project,{[s.id]:{asset:s.asset}});
 assert.ok(out.includes(s.asset.replace(/^public\//,'')));
 assert.ok(out.includes('href="/v2/visuals.html#visual-connected"'));
 assert.ok(out.includes('<strong>Interconnections</strong>'));
 assert.ok(!out.includes('qp-scene-crop'));
 assert.ok(out.includes('viewBox="0 0 10 10"'));
});

test('all owner-marked screenshots map to exactly 25 distinct existing asset slots',()=>{
 const ids=project.repairBatches['screenshot-2026-12-05-all'];
 const jobs=plan(project,{batch:'screenshot-2026-12-05-all'});
 assert.equal(ids.length,25);
 assert.deepEqual(jobs.map(j=>j.id),ids);
 assert.equal(new Set(jobs.map(j=>j.asset)).size,25);
 assert.ok(jobs.every(j=>j.prompt.length<=1000));
});

test('routine and batch planning preserve registered artwork without legacy design hashes',()=>{
 const active=JSON.parse(fs.readFileSync(new URL('../../data/q10-visual-active.json',import.meta.url)));
 const jobs=plan(project,{accepted:active});
 assert.equal(jobs.length,project.slots.length-Object.keys(active).length);
 assert.ok(jobs.every(j=>!active[j.id]));
 const batch=plan(project,{accepted:active,batch:'screenshot-2026-12-05-all'});
 assert.ok(batch.every(j=>!active[j.id]));
 assert.equal(plan(project,{accepted:active,batch:'screenshot-2026-12-05-all',force:true}).length,25);
 assert.equal(plan(project,{accepted:active,replace:'budget-county'}).length,1);
});

test('Pueblo visual prompts enforce subject association and local references',()=>{
 const jobs=plan(project);
 assert.ok(jobs.every(j=>j.prompt.includes('Subject must be recognizable at tile size')));
 assert.ok(jobs.every(j=>j.prompt.includes('no substitute county landmarks')));
});
