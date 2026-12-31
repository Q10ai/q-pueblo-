import {decodeAuditImage} from './audit-image-decode.mjs';
import assert from 'node:assert/strict';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(path.join(process.env.AUDIT_TOOLS,'package.json')),{chromium}=require('playwright');
const browser=await chromium.launch({headless:true});
try{for(const width of [360,390,768,1440,1920]){
 const page=await browser.newPage({viewport:{width,height:900}});
 await page.goto('http://127.0.0.1:8766/',{waitUntil:'networkidle'});
 assert.equal(await page.locator('#qp-research-archive').evaluate(e=>e.open),false);assert.equal(await page.locator('#qp-current-stories').evaluate(e=>e.open),false);
 // Follow the new public reading path before checking the original inner content.
 const openPanels=async()=>{for(const summary of await page.locator('.ke-home-group > summary, .ke-welcome-background > summary, #qp-ai-reading > summary').all()){assert.equal(await summary.locator('..').evaluate(e=>e.open),false);await summary.click();assert.equal(await summary.locator('..').evaluate(e=>e.open),true);}};
 assert.equal(await page.locator('.ke-home-group').count(),5);
 const search=page.locator('#qp-front-search-open');
 assert(await search.isVisible(),'The single search entrance must be available without expanding a topic');assert.equal(await search.count(),1);assert.equal(await page.locator('#ke-front-q').count(),0);
 const searchBox=await search.boundingBox(),lastDoor=await page.locator('#qp-door-research').boundingBox();assert(searchBox&&lastDoor&&searchBox.y+searchBox.height<=lastDoor.y&&searchBox.height>=44,'Single search precedes topics with a usable tap target');assert(await page.evaluate(()=>document.querySelector('#help-first').nextElementSibling===document.querySelector('.qp-compact-tools')&&document.querySelector('.qp-compact-tools').nextElementSibling===document.querySelector('.qp-welcome-scene')),'Welcome follows the compact help and tools');
 await openPanels();
 await page.locator('#qp-research-archive > summary').click();await page.locator('#qp-current-stories > summary').click();
 const frame=await page.evaluate(()=>{
  const box=s=>{const e=document.querySelector(s),b=e?.getBoundingClientRect();return b?{x:b.x,y:b.y,w:b.width,h:b.height,right:b.right,bottom:b.bottom}:null};
  const img=document.querySelector('.qp-top-masthead img'),banner=box('.qp-top-masthead'),art=box('.qp-top-masthead img');
  return {banner,art,background:getComputedStyle(document.querySelector('.qp-top-masthead'),'::before').backgroundImage,source:img.currentSrc,artFilter:getComputedStyle(img).filter,artMask:getComputedStyle(img).maskImage,naturalRatio:img.naturalWidth/img.naturalHeight,openingBorders:['header.site .nav-inner','.qp-compact-welcome','.qp-first-discovery'].map(s=>{const c=getComputedStyle(document.querySelector(s));return [c.borderLeftWidth,c.borderRightWidth]}),welcomeText:document.querySelector('.qp-compact-welcome').innerText,welcomeOrder:!!(document.querySelector('.qp-compact-welcome>div').compareDocumentPosition(document.querySelector('.qp-first-discovery'))&Node.DOCUMENT_POSITION_FOLLOWING),nav:box('header.site .nav-inner'),welcome:box('.qp-compact-welcome'),welcomeCopy:box('.qp-compact-welcome>div'),discovery:box('.qp-first-discovery'),topic:box('#subject-jump'),needs:box('#resident-needs'),prompt:box('#q10-prompt-builder'),contacts:box('#contact-pueblo'),fit:img&&getComputedStyle(img).objectFit,loaded:img?.complete&&img.naturalWidth>0,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth};
 });
 assert(frame.loaded&&frame.fit==='contain'&&frame.art.y>=frame.banner.y-1&&frame.art.bottom<=frame.banner.bottom+1,'Full original banner must fit without cropping');
 assert(frame.banner.h<=Math.max(355,frame.banner.w/frame.naturalRatio+3),'Masthead uses excessive vertical space at '+width+': '+frame.banner.h);
 for(const k of ['banner','nav','welcome','contacts']){
  assert(frame[k]&&Math.abs(frame[k].x-frame.welcome.x)<=2&&Math.abs(frame[k].right-frame.welcome.right)<=2,'Shared content frame mismatch: '+k+' at '+width);
 }
 assert(frame.background==='none'&&frame.artFilter==='none'&&frame.artMask==='none','No blurred or duplicated banner layers');
 assert(frame.source.endsWith(width<=760?'q-pueblo-approved-logo.jpg':'pueblo-riverwalk-hero.webp'),'Expected approved logo on phones and panorama on larger screens');
 assert(frame.welcomeOrder&&frame.welcomeText.includes('Welcome to Q Pueblo')&&frame.welcomeText.includes('people in control'),'Welcome and mission remain in About Q Pueblo');
 assert(frame.topic.h>=44&&frame.discovery.w>0,'Original subject selector remains available in Explore');
 assert.equal(await page.locator('.qp-first-discovery a[href="#rrr"]').count(),1,'Original Ask Q shortcut preserved');
 assert(frame.openingBorders.slice(0,2).every(b=>b.every(v=>parseFloat(v)>=1)),'Aligned masthead and welcome frame missing');
 for(const k of ['needs','prompt'])assert(frame[k]&&frame[k].x>=0&&frame[k].right<=width+1,'Expanded section must fit: '+k);
 assert(frame.overflow<=3,'Horizontal page overflow at '+width);
 assert.equal(await page.locator('header.site').evaluate(e=>getComputedStyle(e).backgroundImage),'none','Header color must not extend into the margins');
 const rail=page.locator('#coco-research a.subject-tile');assert.equal(await rail.count(),1);const railArt=await rail.locator('img.art').evaluate(decodeAuditImage);assert(railArt.ok&&railArt.width===504&&railArt.height===504,'Restore dedicated rail artwork');
 const railBox=await rail.boundingBox(),railSection=await page.locator('#coco-research').boundingBox();assert(railBox&&railSection&&railBox.x>=railSection.x-1&&railBox.x+railBox.width<=railSection.x+railSection.width+1,'Rail tile stays inside common frame');

 // All 26 subject entrances use the same size and full-bleed artwork, independent of priority group.
 const tiles=await page.evaluate(()=>{
  const rect=e=>e.getBoundingClientRect();
  return [...document.querySelectorAll('a[data-entry-card]')].map(e=>{
   const b=rect(e),a=rect(e.querySelector('.art')),t=rect(e.querySelector('.tile-body')),title=e.querySelector('.tile-title'),q=e.querySelector('.tile-question');
   return {topic:e.dataset.topic,group:e.closest('section')?.id,x:b.x,y:b.y,w:b.width,h:b.height,artW:a.width,artH:a.height,art:e.querySelector('.art svg image')?.getAttribute('href')||getComputedStyle(e.querySelector('.art')).backgroundImage,bodyBottom:t.bottom,cardBottom:b.bottom,title:getComputedStyle(title).textAlign,question:getComputedStyle(q).display,clipped:t.top<b.top-1||t.bottom>b.bottom+1||title.scrollWidth>title.clientWidth+2||q.scrollWidth>q.clientWidth+2};
  });
 });
 assert.equal(tiles.length,26,'All stable subjects remain');
 assert.equal(new Set(tiles.map(t=>t.topic)).size,26,'Subject identities remain unique');
 assert(tiles.every(t=>t.w>100&&t.h>=t.w*.95&&t.h<=t.w*1.35&&t.artW>=t.w-5&&t.artH>=t.h-5&&t.art!=='none'&&t.title==='center'&&t.question!=='none'&&!t.clipped),'Illustrated subject tile geometry or text mismatch at '+width+' '+JSON.stringify(tiles));
 const sizes=tiles.map(t=>t.w);
 assert(Math.max(...sizes)-Math.min(...sizes)<5,'Subject entrances must use the same width across sections at '+width);
 const ai=tiles.filter(t=>t.group==='ai-future');assert.equal(ai.length,2);
 const aiCards=await page.locator('#ai-future .qp-priority-subjects>a').evaluateAll(es=>es.map(e=>{const b=e.getBoundingClientRect(),a=e.querySelector('.art').getBoundingClientRect();return {safety:e.classList.contains('qp-ai-safety-entrance'),href:e.getAttribute('href'),x:b.x,y:b.y,w:b.width,h:b.height,artW:a.width,artH:a.height};}));
 assert.equal(aiCards.length,3,'Three AI entrances including safety');assert(aiCards[0].safety&&aiCards[0].href==='/v2/research/universal-ai-safety-2026-12-03.html','Safety is first');assert(aiCards.every(c=>Math.abs(c.w-ai[0].w)<5&&c.artW>=c.w-5&&c.artH>=c.h-5),'AI entrances share illustrated geometry');
 assert(Math.abs(aiCards[0].y-aiCards[1].y)<3&&aiCards[1].x>aiCards[0].x,'First two AI entrances share a row');
 if(width>650)assert(Math.abs(aiCards[1].y-aiCards[2].y)<3&&aiCards[2].x>aiCards[1].x,'Three AI entrances share a row on larger displays');
 else assert(aiCards[2].y>aiCards[0].y,'Third AI entrance wraps on phones');
 // The six stable everyday subjects are joined by a separate resource entrance.
 // Check the actual complete visual grid, not a filtered subset that skips its first tile.
 const daily=tiles.filter(t=>t.group==='resident-needs');assert.equal(daily.length,7);
 const grid=page.locator('#resident-needs .qp-priority-subjects');
 const entrances=grid.locator(':scope > a.subject-tile');
 assert.equal(await entrances.count(),8,'Eight resident essentials');
 assert.equal(await entrances.first().getAttribute('href'),'/v2/everyday-resources.html');
 assert.equal(await entrances.nth(1).getAttribute('href'),'/v2/kos/help.html');assert.equal(await entrances.nth(2).getAttribute('href'),'/v2/kos/social.html');
 const cultureArt=await page.locator('#living-heritage a[href="/v2/cultural-atlas.html"] img.art').evaluate(decodeAuditImage);assert(cultureArt.ok&&cultureArt.width>=192&&cultureArt.height>=192,'Cultural discovery artwork must load');
 const bessemer=page.locator('#living-heritage a[href="/v2/research/bessemer-creativity-hub.html"]');assert.equal(await bessemer.getAttribute('href'),'/v2/research/bessemer-creativity-hub.html');
 const bessemerArt=await bessemer.locator('img.art').evaluate(decodeAuditImage);assert(bessemerArt.ok&&bessemerArt.width>=192&&bessemerArt.height>=192,'Bessemer tile illustration must load');
 const help=grid.locator('[data-topic="help"]');assert.equal(await help.count(),1);
 const resourceArt=entrances.first().locator('img.art');
 const decodedResourceArt=await resourceArt.evaluate(decodeAuditImage);assert(decodedResourceArt.ok&&decodedResourceArt.width>=192&&decodedResourceArt.height>=192,'Dedicated resource artwork must load: '+JSON.stringify(decodedResourceArt));
 const actual=await entrances.evaluateAll(es=>es.map(e=>{const b=e.getBoundingClientRect(),a=e.querySelector('.art').getBoundingClientRect(),t=e.querySelector('.tile-body').getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,artW:a.width,artH:a.height,clipped:t.top<b.top-1||t.bottom>b.bottom+1};}));
 assert(actual.every(t=>Math.abs(t.w-daily[0].w)<3&&t.h>=t.w*.95&&t.h<=t.w*1.35&&t.artW>=t.w-5&&t.artH>=t.h-5&&!t.clipped),'Resource and everyday subject tiles must share the illustrated geometry at '+width);
 if(width<=650){
  for(let i=0;i+1<actual.length;i+=2)assert(Math.abs(actual[i].y-actual[i+1].y)<3&&actual[i+1].x>actual[i].x,'Everyday entrances must remain two across');
  assert(Math.abs(actual[6].y-actual[7].y)<3,'The eighth tile completes the fourth pair');
 }
 // Actual research summaries and detailed budget panels preserve their readable layouts.
 const editorial=await page.evaluate(()=>[...document.querySelectorAll('.qp-research-feature .qp-feature-tile')].map(e=>{const art=e.querySelector('.qp-research-picture').getBoundingClientRect(),b=e.getBoundingClientRect(),copy=e.querySelector('.qp-feature-label').getBoundingClientRect();return {w:b.width,h:b.height,artW:art.width,artH:art.height,inside:copy.top>=b.top-1&&copy.bottom<=b.bottom+1};}));
 assert(editorial.length===6&&editorial.every(x=>x.w>100&&x.h>=x.w*.95&&x.h<=x.w*1.35&&x.artW>=x.w-5&&x.artH>=x.h-5&&x.inside),'All research entrances must use full-image, readable tiles');
 const visual=await page.locator('.qp-restored-visual-tile').evaluateAll(xs=>xs.map(e=>{const b=e.getBoundingClientRect(),a=e.querySelector('.qp-visual-art-slot').getBoundingClientRect();return {w:b.width,h:b.height,aw:a.width,ah:a.height};}));
 assert(visual.length===4&&visual.every(x=>x.h>=x.w*.95&&x.h<=x.w*1.35&&x.aw>=x.w-5&&x.ah>=x.h-5),'Visual tools use the same full-image tile geometry');
 console.log('UNIFIED_TILES',width,JSON.stringify({count:tiles.length,minWidth:Math.min(...sizes),maxWidth:Math.max(...sizes)}));
 const budget=page.locator('#budget-focus .qp-finance-feature');
 assert.equal(await budget.count(),3,'City, County and community-perspective budget cards expected');
 assert.equal(await budget.locator('a[href="/v2/research/county-fiscal-workforce-2026-12-04.html#community-perspectives"]').count()+await page.locator('#budget-focus a.qp-finance-feature[href="/v2/research/county-fiscal-workforce-2026-12-04.html#community-perspectives"]').count(),1,'Community-perspective entrance must be present exactly once');
 const budgetMetrics=()=>budget.evaluateAll(cards=>cards.map(c=>{const b=c.getBoundingClientRect(),t=c.querySelector('.tile-body').getBoundingClientRect(),a=c.querySelector('.art')?.getBoundingClientRect();return {width:b.width,height:b.height,copyWidth:t.width,inside:t.left>=b.left&&t.right<=b.right+1,artWidth:a?.width||0,artHeight:a?.height||0};}));
 assert((await budgetMetrics()).every(x=>Math.abs(x.width-daily[0].w)<5&&x.height>=x.width*.95&&x.height<=x.width*1.35&&x.inside&&x.artWidth>=x.width-5&&x.artHeight>=x.height-5),'Finance cards must share approved illustrated subject geometry');
 await budget.first().locator('.art').evaluate(art=>art.remove());
 assert((await budgetMetrics())[0].copyWidth>=(await budgetMetrics())[0].width-5,'Budget text must remain legible if art is absent');
 await page.reload({waitUntil:'networkidle'});
 await openPanels();
 await page.locator('#qp-research-archive > summary').click();await page.locator('#qp-current-stories > summary').click();
 const prompt=await page.locator('#q10-prompt-builder').boundingBox();
 assert(prompt&&prompt.x>=0&&prompt.x+prompt.width<=width+1,'Prompt Builder exceeds viewport');
 const connect=page.locator('#contact-pueblo .qp-connect-link');assert.equal(await connect.count(),1);assert.equal(await connect.getAttribute('href'),'/v2/connect.html');assert.equal(await page.locator('#contact-pueblo .qp-contact-tile').count(),0);assert.equal(await page.locator('main > section').last().getAttribute('id'),'contact-pueblo');
 for(const [name,dimension] of [['qp-corrected-airport',504],['qp-dimensional-heritage-stories',1024],['qp-dimensional-heritage-atlas',1024]]){const img=page.locator('img[src="/assets/story-tiles/'+name+'.webp"]');assert.equal(await img.count(),1);const d=await img.evaluate(decodeAuditImage);assert(d.ok&&d.width===dimension&&d.height===dimension,'Recovered illustration '+name);}




 // Confirm the same illustrated entrance treatment on the standalone subject directory.
 const directory=await browser.newPage({viewport:{width,height:900}});
 await directory.goto('http://127.0.0.1:8766/v2/kos/index.html',{waitUntil:'domcontentloaded'});
 const directoryTiles=directory.locator('.qp-illustrated-directory .qp-directory-tile');
 assert.equal(await directoryTiles.count(),26);
 const ds=await directoryTiles.evaluateAll(es=>es.map(e=>{const b=e.getBoundingClientRect(),a=e.querySelector('img').getBoundingClientRect();return {w:b.width,h:b.height,artW:a.width,artH:a.height};}));
 assert(ds.every(t=>t.w>100&&t.h>=t.w*.95&&t.h<=t.w*1.35&&t.artW>=t.w-5&&t.artH>=t.h-5),'Directory artwork geometry at '+width);
 assert(await directory.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),'Directory overflow');
 await directory.close();
 // Public safety is one subject; its two agencies have separate reading sections.
 assert.equal(await page.locator('#regional-priorities a[href="/nov18-sheriff-workforce.html"]').count(),0,'No duplicate sheriff staffing homepage tile');
 assert.equal(await page.locator('#resident-needs a[href="/v2/kos/safety.html"]').count(),1,'One public safety entrance in resident priorities');
 const safetyPage=await browser.newPage({viewport:{width,height:900}});
 await safetyPage.goto('http://127.0.0.1:8766/v2/kos/safety.html',{waitUntil:'domcontentloaded'});
 assert.equal(await safetyPage.locator('#city-police').count(),1);assert.equal(await safetyPage.locator('#county-sheriff').count(),1);
 assert.equal(await safetyPage.locator('#county-sheriff a[href="/nov18-sheriff-workforce.html"]').count(),1,'Retain original staffing research');
 assert.equal(await safetyPage.locator('#city-police a[href$="#deputy-recruitment-20261204"]').count(),1);
 assert(await safetyPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),'Public safety reading overflow');
 await safetyPage.close();
 // Direct discovery: one link from home to named topic index and one to entity directory.
 const direct=page.locator('nav[aria-label="Find information directly"]');
 assert.equal(await direct.count(),1);
 await direct.getByRole('link',{name:'Who & what is involved?'}).click();
 await page.waitForURL('**/v2/who-what.html');
 assert((await page.locator('[data-entity-card]').count())>=76,'Recovered entity directory missing baseline entries');
 await page.locator('#entity-find').fill('PEDCO');
 assert((await page.locator('[data-entity-card]:visible').count())>0,'Entity search returned no known PEDCO record');
 await page.locator('#entity-find').fill('');
 await page.locator('#subject-economy h3 a').click();
 await page.waitForURL('**/v2/kos/economy.html');
 assert.equal(await page.locator('#who-involved').count(),1,'Subject must connect directly to entities');
 assert.equal(await page.locator('nav[aria-label="Jump to information"] a[href="#scope"]').count(),1);
 // Follow the reported broken destination using the actual public reading path.
 await page.goto('http://127.0.0.1:8766/v2/research/data-centers-2026-11-30.html',{waitUntil:'networkidle'});
 const paper=page.getByRole('link',{name:'Read the full research paper',exact:true});
 assert.equal(await paper.count(),1,'Full data-center research reading link missing');
 await paper.click();
 await page.waitForURL('**/v2/source-reader/*.html');
 assert.equal(await page.locator('article[aria-label="Original research text"]').count(),1);
 assert.match(await page.locator('h1').innerText(),/Data Centers/i);
 assert((await page.locator('.qp-source-reader h2,.qp-source-reader h3').count())>=6,'Research headings not rendered');
 assert.equal(await page.locator('.qp-source-reader a[download]').count(),1,'Original file download must remain available');
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+3),'Research reader overflows viewport');
 const receipt=await page.request.get('http://127.0.0.1:8766/v2/readable-destinations-receipt.json').then(r=>r.json());
 assert(receipt.pagesScanned>=250&&receipt.readingLinks>=4&&receipt.downloads>0,'Site-wide source-link audit incomplete');
 // Exercise both the existing jobs example and finite dollar-flow scenario.
 await page.goto('http://127.0.0.1:8766/v2/research/primary-jobs-calculator.html#follow-dollar',{waitUntil:'networkidle'});
 assert(await page.locator('#flow fieldset').isEnabled(),'Local circulation controls are not enabled');
 await page.locator('#flow [name=amount]').fill('1000000');
 await page.locator('#flow [name=rate]').fill('80');
 await page.locator('#flow [name=rounds]').fill('5');
 await page.getByRole('button',{name:'Calculate circulation'}).click();
 assert.match(await page.locator('#flow-result').innerText(),/3,361,600\.00/);
 assert.equal(await page.locator('#flow-rounds li').count(),5);
 await page.getByRole('button',{name:'Reset circulation'}).click();
 await page.waitForFunction(()=>document.getElementById('flow-result').textContent.includes('$230.56'));
 await page.locator('#econ button[type=submit]').click();
 assert.match(await page.locator('#result').innerText(),/16,200,000/);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),'Economic calculator overflows viewport');
 await page.goto('http://127.0.0.1:8766/v2/research/follow-dollar-2026-12-22.html',{waitUntil:'networkidle'});
 assert.equal(await page.locator('h1').count(),1);
 assert((await page.locator('a[href="/v2/pdfs/follow-dollar-2026-12-22.pdf"]').count())>=1,'New research PDF link missing');
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),'Economic research overflows viewport');
 await page.close();
}}finally{await browser.close();}
console.log('PASS actual clean production layout at phone, tablet and desktop widths');
