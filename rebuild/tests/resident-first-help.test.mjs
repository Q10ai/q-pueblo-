import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {projectHomepage} from '../../scripts/project-homepage.mjs';
const read=p=>fs.readFileSync('public/'+p,'utf8');const json=p=>JSON.parse(read(p));
const root='v2/',html=read(root+'community-resources.html'),legacy=json(root+'data/community-resources-2026-12-01.json'),current=json(root+'data/community-resources-2026-12-26.json');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
test('All 72 historical identities and 18 service categories preserved with seven added referrals',()=>{
 assert.equal(legacy.records.length,72);assert.equal(current.records.length,79);assert.equal(current.categories.length,18);assert.equal(new Set(current.records.map(r=>r.id)).size,79);
 for(const r of legacy.records)assert(current.records.some(n=>n.id===r.id&&n.url===r.url));
 for(const r of current.records){assert.equal(r.availability,'not_verified');assert.equal(r.directConfirmation,false);assert.equal(r.capacity,null);assert.equal(r.hours,null);assert(html.includes(r.url.replaceAll('&','&amp;')));assert(r.cost&&r.medicaid&&r.uninsured&&r.walkIns);}
});
test('Immediate contacts and 21 need links before service search and research',()=>{
 for(const tel of ['911','988','211','7199248413','8007997233','8002221222'])assert(html.includes('href="tel:'+tel+'"'));
 assert(html.indexOf('id="urgent-help"')<html.indexOf('id="needs"'));assert(html.indexOf('id="needs"')<html.indexOf('id="resource-search"'));
 assert(html.indexOf('id="research-and-money"')>html.indexOf('id="disaster"'));assert(html.indexOf('id="service-continuity"')>html.indexOf('id="disaster"'));
 for(const route of current.needsNavigation)assert(html.includes('href="#'+route.category+'">'+route.label.replaceAll('&','&amp;')+'</a>'));
 assert.equal(current.needsNavigation.length,21);
});
test('All local directory fragment links exist; twenty topics inherit actual research, not twenty paper claims',()=>{
 assert.equal(ids.length,new Set(ids).size);
 for(const m of html.matchAll(/href="#([^"]+)"/g))assert(ids.includes(m[1]),m[1]);
 const paper=read(root+'research/regional-service-continuity-2026-12-01.html');
 for(const m of html.matchAll(/href="\/v2\/research\/regional-service-continuity-2026-12-01.html#([^"]+)"/g))assert(paper.includes('id="'+m[1]+'"'),m[1]);
 assert.equal(ids.filter(i=>/^qp-r\d\d$/.test(i)).length,20);
 assert(html.includes('do not establish 20 independently completed papers'));
 assert(html.includes('lang="es"'));assert(html.includes('No account or personal questionnaire'));
});
test('Homepage projection preserves help-first and original 26 topic identities',()=>{
 const projected=projectHomepage(read(root+'index.html'),json(root+'entry-stories.v1.json').entries,json(root+'now-2027.json').items);
 assert(projected.html.indexOf('id="help-first"')<projected.html.indexOf('class="hero"'));assert.equal(Object.keys(projected.keywords.entries).length,26);
 assert(projected.html.includes('/v2/community-resources.html#needs'));assert(projected.html.includes('/v2/community-help.css'));
});
test('No client networking or persistence in help search; CSS provides low-width and print rules',()=>{
 assert(!/fetch\(|localStorage|sessionStorage|XMLHttpRequest|sendBeacon/.test(read(root+'community-resource-search.js')));
 assert(read(root+'community-help.css').includes('@media print'));assert(read(root+'community-help.css').includes('min-height:44px'));
});
test('Community conditions are reached from urgent help and media without presenting live incident claims',()=>{
 const media=read(root+'media-library.html'),start=html.indexOf('id="community-status"'),stop=html.indexOf('id="research-and-money"');
 assert(start>0&&stop>start);const s=html.slice(start,stop);
 assert(html.indexOf('href="#community-status"')<html.indexOf('id="needs"'));
 assert(media.includes('/v2/community-resources.html#community-status'));
 for(const url of ['https://www.weather.gov/pub/','https://www.pueblosheriff.org/441/Emergency-Alerts','https://www.codot.gov/programs/dmo/faq','https://www.airnow.gov/','https://www.blackhillsenergy.com/outages','https://www.ready.gov/sites/default/files/2024-08/ready.gov_power-outage_info-sheet.pdf','https://sos.state.co.us/biz/BusinessEntityCriteria.do'])assert(s.includes(url),url);
 assert(s.includes('Q Pueblo does not issue alerts or show live incidents'));
 assert(s.includes('not confirmation that conditions are safe'));
 assert(s.includes('not a confirmed restoration'));
 assert(s.includes('not proof that a business is operating'));
 assert(!/<form\b|<script\b|<iframe\b/.test(s));
});

test('Pet care barriers are addressed from housing, safety and recovery; provider bounds remain explicit',()=>{
 const p=current.records.find(r=>r.id==='pueblo-shelter'),m=current.records.find(r=>r.id==='mariposa'),food=current.records.find(r=>r.id==='pet-pantry');
 assert.equal(m.phone,'719-545-8195');assert.equal(m.address,null);assert.equal(m.availability,'not_verified');assert.equal(m.directConfirmation,false);
 assert.equal(m.verificationSource,'https://mariposacenterforsafety.org/contact-us/');
 assert(p.description.includes('pets cannot stay indoors'));assert(p.childrenAndPets.includes('not guaranteed placement'));assert(p.childrenAndPets.includes('service-animal'));assert(p.childrenAndPets.includes('not verified open'));
 for(const id of ['housing','safety','addiction']) {
  const fragment=html.slice(html.indexOf('id="'+id+'"'),html.indexOf('</section>',html.indexOf('id="'+id+'"')));
  assert(fragment.includes('href="#pet-continuity"'),id);
 }
 const pet=html.slice(html.indexOf('id="pet-continuity"'),html.indexOf('</div>',html.indexOf('id="pet-continuity"')));
 assert(pet.includes('href="tel:7195458195"'));assert(pet.includes('href="tel:7199248413"'));
 assert(pet.includes('https://www.safehavensforpets.org/'));assert(pet.includes('https://www.respetcolorado.org/are-you-in-crisis'));
 assert(pet.includes('not confirmed placements'));assert(pet.includes('reports a waiting list'));assert(pet.includes('not verified open'));
 assert(!/<form\b|<script\b|<iframe\b/.test(pet));
 assert.equal(food.verificationSource,'https://coloradopetpantry.org/events/');
 const event=current.petAccessReview.datedEvent;
 assert.equal(event.date,'2027-01-28');assert.equal(event.status,'provider_posted_not_confirmed');
 assert.equal(event.expiresAfter,'2027-01-28T13:00:00-07:00');
 assert(pet.includes('dated record, not an assurance of availability or a recurring schedule'));
 assert(pet.includes('current calendar is authoritative'));assert(!pet.includes('December 31'));
 assert(!/next (?:event|distribution)|upcoming event/.test(pet));
});

test('Every help category offers direct purpose and two fallback stages; all records retained',()=>{
 const groups=[...html.matchAll(/<section id="([^"]+)" class="section resource-group"[^>]*>([\s\S]*?)<\/section>/g)];
 assert.equal(groups.length,18);
 for(const [,id,section] of groups){
  assert.match(section,/^<h2>[^<]+<\/h2><div class="qp-help-guide">/,id);
  assert(section.includes('<strong>Start here:</strong>'),id);
  assert(section.includes('<strong>If the first route does not work:</strong>'),id);
  assert(section.includes('1. Start with these options'),id);
  assert(section.includes('2. More help and backup routes')||section.includes('3. Related support'),id);
  assert(section.includes('Call before travel'),id);
 }
 assert.equal((html.match(/id="resource-search"/g)||[]).length,1);
 assert(html.includes('id="resource-no-answer"'));
 assert(html.includes('https://www.pueblocounty.gov/human-services/colorado-leap-program'));
 assert(html.includes('https://pueblocounty.gov/human-services-department/energy-outreach-colorado-eoc-formerly-pueblo-county-human-services'));
 assert(html.includes('https://pueblowater.org/customer-service/'));
});
