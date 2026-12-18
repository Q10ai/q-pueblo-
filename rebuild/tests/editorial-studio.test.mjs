import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {applyEditorialHomepage} from '../../scripts/project-editorial-homepage.mjs';
import {projectHomepage} from '../../scripts/project-homepage.mjs';
const read=p=>fs.readFileSync(p,'utf8');
const baseline=()=>({schema:'qp.editorial.homepage.v1',regionalPriorities:{heading:'🏙️ What’s happening now',description:'Follow significant decisions and developments shaping the Pueblo region, and see how they connect to everyday life.'},regionalResilience:{heading:'Long-running regional issues',description:'Follow the changing conditions and long-term consequences beyond any one news cycle.'},contact:{heading:'Connect, ask & contribute',description:'Help us learn what is missing, incorrect or changing in Pueblo. Share a question, local resource, experience, public record or idea. Choose a tile to prepare an editable message; nothing is sent until you send it yourself.'}});
const projected=()=>projectHomepage(read('public/v2/index.html'),JSON.parse(read('public/v2/entry-stories.v1.json')).entries,JSON.parse(read('public/v2/now-2027.json')).items).html;
test('editorial fields change exactly three allowlisted text areas, not navigation or evidence',()=>{
 const src=projected(),data=baseline();
 const out=applyEditorialHomepage(src,data);
 assert.equal(out,src,'Initial CMS content must preserve the published copy');
 data.regionalPriorities.heading='New & improved <script>';
 data.regionalPriorities.description='Updated wording only.';
 const revised=applyEditorialHomepage(src,data);
 assert.match(revised,/New &amp; improved &lt;script&gt;/);
 assert.match(revised,/Updated wording only\./);
 assert.equal(revised.replace('New &amp; improved &lt;script&gt;', '🏙️ What’s happening now').replace('Updated wording only.',baseline().regionalPriorities.description),src);
});
test('editor rejects unsupported fields and missing or ambiguous targets',()=>{
 const html=projected(),data=baseline();
 assert.throws(()=>applyEditorialHomepage(html,{...data,extra:'code'}),/schema/);
 assert.throws(()=>applyEditorialHomepage(html.replace('id="regional-resilience"','id="lost"'),data),/target/);
 data.contact.heading='';assert.throws(()=>applyEditorialHomepage(html,data),/field/);
});

test('current CMS fields project safely and queue files remain structured',()=>{
 assert.doesNotThrow(()=>applyEditorialHomepage(projected(),JSON.parse(read('editorial/homepage.json'))));
 for(const name of ['corrections','signals','priority-candidates'])assert(Array.isArray(JSON.parse(read('editorial/'+name+'.json'))));
});
