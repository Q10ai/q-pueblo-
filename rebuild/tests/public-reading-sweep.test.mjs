import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {replaceKnownSummaries} from '../../scripts/sweep-public-reading.mjs';
const entries=JSON.parse(fs.readFileSync('public/v2/data/public-explanations.v1.json','utf8')).papers;
test('authored and canonical research each have a public overview',()=>{
 const authored=JSON.parse(fs.readFileSync('public/v2/research-papers.v1.json','utf8')).papers;
 const canonical=JSON.parse(fs.readFileSync('public/data/qp-current-reports.json','utf8')).reports;
 for(const id of [...authored.map(p=>p.id),...canonical.map(p=>'paper:canonical-'+p.slug)])assert(entries[id]?.summary?.length>0,id);
});
test('rewrite exact generated summary and preserve source; unrelated text stays',()=>{
 const h='<p class="qp-story-summary">Technical record and evidence.</p><p id="other">Different text.</p>';
 const r=replaceKnownSummaries(h,new Map([['Technical record and evidence.',{summary:['Short explanation.','The price is unknown.']}]]));
 assert.equal(r.replaced,1);assert(r.html.includes('Short explanation.'));assert(r.html.includes('<summary>Original research summary</summary><p class="qp-story-summary">Technical record and evidence.</p>'));assert(r.html.includes('<p id="other">Different text.</p>'));
});
