import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createPaper} from '../../scripts/project-intelligence-completion.mjs';
import {projectKnowledge} from '../../scripts/project-public-knowledge.mjs';
test('public research projection preserves actual canonical and living editions with exact subject links',()=>{
 const root=path.resolve('public'),out=fs.mkdtempSync(path.join(os.tmpdir(),'qp-knowledge-test-'));
 try{
  const read=p=>fs.readFileSync(path.join(out,p),'utf8');
  const write=(p,s)=>{const to=path.join(out,p);fs.mkdirSync(path.dirname(to),{recursive:true});fs.writeFileSync(to,s);};
  fs.cpSync(path.join(root,'v2','kos'),path.join(out,'v2','kos'),{recursive:true});
  const c=JSON.parse(fs.readFileSync(path.join(root,'data/qp-current-reports.json'),'utf8'));
  const l=JSON.parse(fs.readFileSync(path.join(root,'data/qp-living-research-discovery-2026-11-19.json'),'utf8'));
  for(const f of [...c.reports.map(r=>'report-'+r.slug+'.html'),...l.rows.map(r=>r.route),'packets.html',...['ai-education','ai-learn','ai-citizen-learning','ai-readiness','ai-world','culture-learning','museums-culture','learn-pueblo','regional-assurance','report-black-hills-rate-case-2026','surveillance-accountability','water-security','digital-twins','who-governs','creative-future','resilience'].map(s=>s+'.html')]){
   assert(fs.existsSync(path.join(root,f)),'Original report exists '+f);write(f,'Preserved prior public route');
  }
  for(const f of ['v2/research-papers.v1.json','v2/research/black-hills-energy-2026-12-04.html','v2/research/black-hills-energy-2026-12-04.txt','v2/data/qp-energy-packet-2026-12-04.json','v2/research/council-dec28-2026.html','v2/research/council-dec28-2026.txt'])write(f,fs.readFileSync(path.join(root,f),'utf8'));
  const newPaper=createPaper();
  const receipt=projectKnowledge({sourceRoot:root,stageRoot:out,read,write,additionalAuthoredPapers:[newPaper]});
  assert.equal(receipt.canonicalEditions,18);assert.equal(receipt.livingEditions,53);
  const authored=[...JSON.parse(fs.readFileSync(path.join(root,'v2/research-papers.v1.json'),'utf8')).papers,newPaper];
  assert.equal(receipt.existingAuthoredPapers,authored.length);assert(authored.length>=10);assert.equal(receipt.aspenPacketEditions,94);
  assert.equal(receipt.supplementalEditions,16);assert.equal(receipt.archivedCaseEditions,8);assert.equal(receipt.chapterEditions,19);assert.equal(receipt.duplicateQifiedEditionsPreservedByCanonical,14);
  assert.equal(receipt.distinctEditionIdentities,239+authored.length);assert.equal(receipt.gapClosureEditions,31);assert.equal(receipt.mappedSubtopics,176);assert(receipt.compactRepeatedReferences>0);assert.equal(receipt.editionIntegrityRecords,239+authored.length);assert.equal(receipt.unmappedSubtopics.length,176-receipt.mappedSubtopics);
  assert(receipt.mappedSubtopics>35);assert.equal(receipt.privateFilesImported,false);
  const registry=JSON.parse(read('v2/research/knowledge-editions.v1.json'));
  assert.equal(registry.papers.length,145);
  const integrity=JSON.parse(read('v2/research/edition-integrity.v1.json'));
  assert.equal(integrity.records.length,239+authored.length);assert(integrity.records.some(r=>r.id===newPaper.id&&r.targets.includes('money:1')&&r.targets.includes('kos:5')));assert(read('v2/kos/money.html').includes(encodeURIComponent(newPaper.id)));assert(integrity.records.some(r=>r.id==='paper:food-water-security-2026'),'New authored food/water edition must retain its identity');assert(integrity.records.some(r=>r.id==='paper:pueblo-airport-hangar-2026-11-26'&&r.targets.includes('infrastructure:2')&&r.targets.includes('money:7')),'Airport investigation must retain its identity and exact mappings');assert(read('v2/kos/infrastructure.html').includes('paper%3Apueblo-airport-hangar-2026-11-26'));assert(integrity.records.some(r=>r.id==='paper:contracts-public-assets'&&r.targets.includes('money:4')&&r.targets.includes('governance:10')));assert(read('v2/kos/money.html').includes('paper%3Acontracts-public-assets'));assert(integrity.records.every(r=>r.checks.textPresent&&r.checks.answerPresent&&r.checks.mapped));
  const e=JSON.parse(read('v2/research-papers.v1.json')).papers.find(r=>r.id==='paper:black-hills-energy-2026-12-04');assert.equal(e.sourceReviewDate,'2026-12-29');assert.equal(read(e.download.slice(1)),e.text);assert(read(e.url.slice(1)).includes('id="eia861-2025-replay"'));assert.equal(JSON.parse(read('v2/data/qp-energy-packet-2026-12-04.json')).primaryWorkbookReview20261229.rawWorkbookReconciliation,'REPRODUCED');
  const councilRecord=JSON.parse(read('v2/research-papers.v1.json')).papers.find(r=>r.id==='paper:council-dec28-2026');
  assert.equal(councilRecord.sourceReviewDate,'2026-12-29');assert.equal(read(councilRecord.download.slice(1)),councilRecord.text);assert(councilRecord.text.includes('$4,406,000')&&councilRecord.text.includes('$5,371,007.30')&&councilRecord.sourceReviewLimits.includes('AGENDA ONLY'));
  assert(read(councilRecord.url.slice(1)).includes('id="dec29-agenda-recheck"')&&read(councilRecord.url.slice(1)).includes('id="dec28-council-packet-7498"'));
  const leap=registry.papers.find(r=>r.id==='paper:living-year-end-leap');assert.equal(leap.sourceReviewDate,'2026-12-29');assert(leap.text.includes('January 11')&&leap.originalTextSha256);

  const humanSafety=integrity.records.find(r=>r.id==='paper:universal-ai-safety-2026-12-03');assert(humanSafety&&['ai-rights:1','ai:2','education:6','safety:5'].every(t=>humanSafety.targets.includes(t)));assert(read('v2/kos/ai-rights.html').includes('paper%3Auniversal-ai-safety-2026-12-03'));assert(read('v2/kos/ai.html').includes('paper%3Auniversal-ai-safety-2026-12-03'));
  const drone=integrity.records.find(r=>r.id==='paper:regional-drones-2026-12-01');assert(drone&&['safety:5','agriculture:3','money:4','ai-rights:1'].every(t=>drone.targets.includes(t)));assert(read('v2/kos/safety.html').includes('paper%3Aregional-drones-2026-12-01'));assert(read('v2/kos/agriculture.html').includes('paper%3Aregional-drones-2026-12-01'));
  assert(registry.papers.find(p=>p.id==='paper:living-gap-places-5').text.includes('168,162'));
  assert(registry.papers.find(p=>p.id==='paper:living-gap-help-3').text.includes('ROI multiples lack independently verified'));
  for(const p of registry.papers){
   const [file,id]=p.url.slice(1).split('#');assert(read(file).includes('id="'+id+'"'));
   assert.equal(read(p.download.slice(1)),p.text);assert(p.text.includes(p.title));assert(p.text.length>350);
  }
  const budget=registry.papers.find(p=>p.id==='paper:canonical-budget-2026');
  assert(budget.text.includes('$128,202,143'));assert(budget.text.includes('$43,655,487'));
  assert(budget.text.includes('not evidence that every appropriated dollar has been paid'));
  const energy=registry.papers.find(p=>p.id==='paper:living-energy-rates');
  assert(energy.text.includes('$26,663,479'));assert(energy.text.includes('$10.90'));
  assert(read('v2/kos/money.html').includes('qp-answer-first'));const hist=read('v2/kos/history.html');const area=hist.slice(hist.indexOf('id="topic-indigenous-histories"'),hist.indexOf('id="topic-early-pueblo-and-the-region"'));assert(area.indexOf('knowledge-living-chapter-indigenous-history')<area.indexOf('knowledge-living-extra-learn-pueblo'));assert(area.indexOf('qp-story-summary')<area.indexOf('qp-reading-edition'));assert(area.includes('qp-related-reading'));
  assert(read('v2/kos/money.html').includes('paper%3Acanonical-budget-2026'));
  assert(read('v2/kos/money.html').includes('$128,202,143'),'Currency values must not be interpreted as replacement tokens');
  let compact=0;for(const subject of JSON.parse(fs.readFileSync(path.join(root,'v2/subjects.v1.json'),'utf8')).subjects){const html=read('v2/kos/'+subject.slug+'.html');const starts=[...html.matchAll(/<article id="topic-[^"]+" class="kos-topic-panel">/g)];assert.equal(starts.length,subject.subtopics.length);for(let i=0;i<starts.length;i++){const section=html.slice(starts[i].index,starts[i+1]?.index??html.indexOf('</main>'));assert(section.includes('qp-answer-first'),'Every direct topic retains a visible answer');}for(const m of html.matchAll(/<div class="qp-knowledge-reading qp-related-reading qp-repeat-reference">([\s\S]*?)<\/div>/g)){compact++;assert(m[1].includes('Read the full story'));assert(m[1].includes('Find this exact record'));assert(!m[1].includes('qp-story-summary'));}}assert.equal(compact,receipt.compactRepeatedReferences);
 }finally{fs.rmSync(out,{recursive:true,force:true});}
});
