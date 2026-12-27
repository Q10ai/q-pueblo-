import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync('public/'+p,'utf8');
const parse=p=>JSON.parse(read(p));
const box={module:{exports:{}}};
vm.runInNewContext(read('v2/knowledge-explorer-catalog.js'),box);
const {normalize,valid}=box.module.exports;
for(const bad of ['//example.org/x','https://example.org','/../private','/%2e%2e/private','/%2fexample.org','javascript:alert(1)'])assert(!valid(bad),bad);
assert(valid('/v2/now.html#issue-falcon'));
const src=[parse('v2/library-index.v1.json').documents,parse('v2/research-papers.v1.json').papers,parse('v2/research/aspen-acres-packets.v1.json').papers];
const rye=parse('v2/rye-mountain-park.v1.json');
src.push([{title:rye.displayTitle,url:'/v2/rye-mountain-park.html'}]);
const optional='v2/research/knowledge-editions.v1.json';
if(fs.existsSync('public/'+optional))src.push(parse(optional).papers);
const result=normalize(src);
assert.equal(result.length,new Set(result.map(r=>r.url)).size);
for(const r of src.flat())assert(result.some(x=>x.url===r.url),'Missing indexed link: '+r.url);
assert(result.some(r=>r.url==='/v2/research/project-falcon-2026-12-08.html'&&r.abstract));
const merged=normalize([[{url:'/a.html',title:'A',collections:['pages']}],[{url:'/a.html',title:'A',collections:['living'],abstract:'Reviewed text'}]]);
assert.equal(merged.length,1);assert.equal(merged[0].abstract,'Reviewed text');assert(merged[0].collections.includes('pages')&&merged[0].collections.includes('living'));
const home=read('v2/index.html'),explore=read('v2/knowledge-explorer.html');
assert(fs.readFileSync('scripts/project-taco-home.mjs','utf8').includes('/v2/knowledge-explorer.html'));
assert(explore.includes('id="ke-live-catalog"')&&explore.includes('/v2/knowledge-explorer-catalog.js'));
for(const row of parse('data/qp-site-inventory.json').rows)assert(explore.includes('href="/'+row.route.replaceAll('&','&amp;')+'"'),'Missing catalog route: '+row.route);
for(const row of parse('v2/subjects.v1.json').subjects)assert(explore.includes('/v2/read/subject-'+row.slug+'.html'),'Missing guide: '+row.slug);
console.log('KNOWLEDGE_EXPLORER_CHECK=PASS; DISTINCT_INDEXED_LINKS='+result.length);

const {validate,record}=await import('./qp-intake.mjs');
const {tmpdir}=await import('node:os');
const path=await import('node:path');
const tmp=fs.mkdtempSync(path.join(tmpdir(),'qp-intake-'));
try{
 const sample={id:'QP-EXAMPLE-20261216',kind:'correction',receivedAt:'2026-12-16T17:25:00Z',title:'Example',summary:'Fictional test only',target:'/v2/library.html',sources:[],verification:'review-required',supersedes:'example-v1'};
 assert.equal(validate(sample).state,'RECEIVED_NOT_PUBLISHED');
 const one=record(sample,tmp);assert.equal(one.state,'RECEIVED_NOT_PUBLISHED');
 assert.equal(record(sample,tmp).state,'ALREADY_RECEIVED');
 assert.throws(()=>record({...sample,summary:'changed'},tmp));
 assert.throws(()=>validate({...sample,supersedes:''}));
 assert.throws(()=>validate({...sample,target:'/../private'}));
 assert.throws(()=>validate({...sample,verification:'source-linked'}));
 assert.equal(fs.readdirSync(tmp).length,1);
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
console.log('INTAKE_CHECK=PASS; NO_PUBLIC_WRITES');


// First report adapters: every question is a working native deep link, even without scripting.
const reportQuestionPaths=["v2/research/project-falcon-2026-12-08.html","v2/fiscal-recovery-2026-11-28.html","v2/research/pueblo-airport-hangar-2026-11-26.html"];
let questionCount=0;
for(const path of reportQuestionPaths){
 const report=read(path);
 assert(report.includes('href="/v2/knowledge-explorer.css"'),path);
 assert(report.includes('src="/v2/knowledge-explorer-nav.js"'),path);
 const guide=report.match(/<section class="ke-question-guide" data-ke-question-guide[\s\S]*?<\/section>/)?.[0];
 assert(guide,'Missing question guide: '+path);
 const questions=[...guide.matchAll(/<a class="ke-question-link" data-ke-question href="#([a-zA-Z0-9_-]+)">([^<]+)<\/a>/g)];
 assert(questions.length>=3,'Too few contextual questions: '+path);
 for(const [,id,label] of questions){
  assert(label.trim().length>0,id);
  const matches=[...report.matchAll(new RegExp('<(?:h2|section)\\b[^>]*\\bid="'+id+'"','gi'))];
  assert.equal(matches.length,1,'Missing or ambiguous target: '+path+'#'+id);
  questionCount++;
 }
}
const reportUI=read('v2/knowledge-explorer-nav.js');
assert(reportUI.includes('showModal()')&&reportUI.includes("dialog.addEventListener('close'"));
assert(!/\b(fetch|XMLHttpRequest|WebSocket|localStorage|sessionStorage)\b\s*\(/.test(reportUI),'Question drawer must not perform network or storage operations');
assert(read('v2/site.js').includes('input.closest(".ke-home-group")'),'Direct search results must appear beside reorganized home search');
console.log('REPORT_QUESTION_LINKS=PASS; REPORTS='+reportQuestionPaths.length+'; QUESTIONS='+questionCount+'; BROWSER_VALIDATION_SEPARATE');
