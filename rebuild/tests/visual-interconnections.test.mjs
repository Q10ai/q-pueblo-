import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync('public/'+p,'utf8');
const json=p=>JSON.parse(read(p));
test('ten visual modules use only allowlisted public research and have a text alternative',()=>{
 const html=read('v2/visuals.html'),js=read('v2/visuals.js'),css=read('v2/visuals.css');
 for(const name of ['topics','sources','connected','entities','decisions','money','stages','timeline','proof','ai']){
  assert(html.includes('id="visual-'+name+'"'),name+' visualization missing');
  assert(html.includes('data-visual="'+name+'"'),name+' renderer missing');
  assert(js.includes("get('"+name+"')"),name+' JavaScript render missing');
 }
 for(const ref of ['/v2/now-2027.json','/v2/subjects.v1.json','/data/qp-three-hop-2026-11-13.json'])
  assert(js.includes(ref),'Missing provenance '+ref);
 assert(js.includes("make('a'"));
 assert(js.includes("View values as a table"));
 assert(js.includes("svgEl('desc'"));
 assert(js.includes('No charts or claims have been guessed'));
 assert(!/localStorage|sessionStorage|sendBeacon|document\.cookie|innerHTML\s*=/.test(js),'Must not track visitors or inject raw HTML');
 assert(!/https?:\/\//.test(js.replaceAll('http://www.w3.org/2000/svg','')),'No third-party libraries or outbound network calls');
 assert(css.includes('@media(max-width:680px)'));
 assert.equal(json('v2/now-2027.json').items.length,10);
});
test('Interconnections labels and article-card evidence links are present',()=>{
 const script=read('v2/detail.js'),home=read('v2/index.html'),css=read('v2/site.css');
 assert(script.includes('Interconnections: how issues link across subjects'));
 assert(script.includes('See the original sources for this story')||script.includes('View this story’s source records'));
 assert(script.includes('See the evidence and limits'));
 assert(!script.includes('Legacy Learning, Quilt and questions'));
 assert(home.includes('/v2/visuals.html#visual-money'));
 assert(home.includes('/v2/visuals.html#visual-connected'));
 assert(home.includes('Explore all ten visual explainers'));
 assert(css.includes('grid-template-columns:repeat(2,minmax(0,1fr))'));
});
test('subject guide generator has contextual visual links without altered research register schemas',()=>{
 const generator=fs.readFileSync('scripts/build-v2-publication.mjs','utf8');
 assert(generator.includes("visualByTopic={money:'visual-money'"));
 for(const name of ['money','governance','ai','energy','history','media','economy','infrastructure'])
  assert(generator.includes(name),'Missing topic mapping '+name);
 const paths=fs.readdirSync('public/v2/read').filter(x=>/^subject-[a-z-]+\.html$/.test(x));
 assert.equal(paths.length,25);
 for(const name of paths){
  const h=read('v2/read/'+name);
  assert(h.includes('See how this subject interconnects'),name);
  assert(h.includes('/v2/visuals.html#'),name);
 }
});
