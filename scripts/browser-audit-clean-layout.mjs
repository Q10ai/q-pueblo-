import {decodeAuditImage} from './audit-image-decode.mjs';
import assert from 'node:assert/strict';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(path.join(process.env.AUDIT_TOOLS,'package.json')),{chromium}=require('playwright');
const browser=await chromium.launch({headless:true});
try{for(const width of [360,390,768,1440,1920]){
 const page=await browser.newPage({viewport:{width,height:900}});
 await page.goto('http://127.0.0.1:8766/',{waitUntil:'networkidle'});
 const subjects=await page.request.get('http://127.0.0.1:8766/v2/community-stories.html').then(r=>r.text());
 for(const [id,href] of [['children','/v2/children-families.html'],['health','/v2/people-pets-wellbeing.html'],['growth','/v2/where-pueblo-is-going.html']]){
  assert.equal(await page.locator('#resident-needs a[href="'+href+'"]').count(),0,'No loose unrelated links in everyday tile section');
  const match=subjects.match(new RegExp('<section id="'+id+'"[^>]*>[\\s\\S]*?<\\/section>'));assert(match?.[0].includes('href="'+href+'"'),'Correct subject guide: '+id);
 }
 const archive=page.locator('#more-research');assert.equal(await archive.evaluate(e=>e.open),false);assert.equal(await page.locator('#home-subjects .qp-primary-subject:visible').count(),10);// Validate the visible primary family before expanding legacy research.
 assert(await page.evaluate(()=>{const ids=['resident-needs','budget-focus','ai-future','home-subjects','explore','more-research'];const els=ids.map(id=>document.getElementById(id));return els.every(e=>e&&!e.closest('details:not([open])')||e?.id==='more-research')&&els.slice(0,-1).every((e,i)=>Boolean(e.compareDocumentPosition(els[i+1])&Node.DOCUMENT_POSITION_FOLLOWING));}),'Resident priorities, AI, categories, optional research in owner order');
 const primary=await page.locator('#home-subjects .qp-primary-subject').evaluateAll(es=>es.map(e=>{const b=e.getBoundingClientRect(),i=e.querySelector('img'),r=i.getBoundingClientRect(),t=e.querySelector('.tile-body').getBoundingClientRect();const c=getComputedStyle(e);return {w:b.width,h:b.height,x:b.x,y:b.y,artW:r.width,artH:r.height,fit:getComputedStyle(i).objectFit,border:c.borderTopColor,bodyInside:t.top>=b.top-1&&t.bottom<=b.bottom+1};}));
 assert.equal(primary.length,10);assert(primary.every(x=>x.w>100&&x.h>=x.w*.95&&x.h<=x.w*1.4&&x.artW>=x.w-5&&x.artH>=x.h-5&&x.fit==='cover'&&x.border==='rgb(244, 206, 130)'&&x.bodyInside),'Full-bleed primary tiles '+JSON.stringify(primary));
 assert(primary.every(x=>Math.abs(x.w-primary[0].w)<2&&Math.abs(x.h-primary[0].h)<3),'Consistent primary tile size');
 if(width<=760)assert(Math.abs(primary[0].y-primary[1].y)<2&&primary[2].y>primary[0].y,'Two mobile tile columns');
 await archive.locator(':scope > summary').click();
 const frame=await page.evaluate(()=>{
  const box=s=>{const e=document.querySelector(s),b=e?.getBoundingClientRect();return b?{x:b.x,y:b.y,w:b.width,h:b.height,right:b.right,bottom:b.bottom}:null};
  const img=document.querySelector('.qp-top-masthead img'),banner=box('.qp-top-masthead'),art=box('.qp-top-masthead img');
  return {banner,art,background:getComputedStyle(document.querySelector('.qp-top-masthead'),'::before').backgroundImage,source:img.currentSrc,artFilter:getComputedStyle(img).filter,artMask:getComputedStyle(img).maskImage,naturalRatio:img.naturalWidth/img.naturalHeight,openingBorders:['header.site .nav-inner','.qp-compact-welcome','.qp-first-discovery'].map(s=>{const c=getComputedStyle(document.querySelector(s));return [c.borderLeftWidth,c.borderRightWidth]}),welcomeText:document.querySelector('.qp-compact-welcome').innerText,welcomeOrder:!!(document.querySelector('.qp-compact-welcome>div').compareDocumentPosition(document.querySelector('.qp-first-discovery'))&Node.DOCUMENT_POSITION_FOLLOWING),nav:box('header.site .nav-inner'),welcome:box('.qp-compact-welcome'),welcomeCopy:box('.qp-compact-welcome>div'),discovery:box('.qp-first-discovery'),topic:box('#subject-jump'),needs:box('#resident-needs'),prompt:box('#q10-prompt-builder'),contacts:box('#contact-pueblo'),fit:img&&getComputedStyle(img).objectFit,loaded:img?.complete&&img.naturalWidth>0,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth};
 });
 assert(width<=760?Math.abs(frame.naturalRatio-4/3)<.03:frame.naturalRatio>4&&frame.naturalRatio<4.4,'Approved mobile identity or complete desktop panorama');
 assert(frame.loaded&&frame.fit==='contain'&&frame.art.y>=frame.banner.y-1&&frame.art.bottom<=frame.banner.bottom+1,'Full original banner must fit without cropping');
 assert(frame.banner.h<=Math.max(355,frame.banner.w/frame.naturalRatio+3),'Masthead uses excessive vertical space at '+width+': '+frame.banner.h);
 for(const k of ['banner','nav','welcome','needs','prompt','contacts']){
  assert(frame[k]&&Math.abs(frame[k].x-frame.welcome.x)<=2&&Math.abs(frame[k].right-frame.welcome.right)<=2,'Shared content frame mismatch: '+k+' at '+width);
 }
 assert(frame.background==='none'&&frame.artFilter==='none'&&frame.artMask==='none','No blurred or duplicated banner layers');
 assert(frame.source.endsWith(width<=760?'q-pueblo-approved-logo.jpg':'pueblo-riverwalk-hero.webp'),'Expected sharp responsive artwork');
 assert(Math.abs(frame.art.w/frame.art.h-frame.naturalRatio)<.03&&Math.abs(frame.art.w-frame.banner.w)<=3,'Artwork must fill the common frame without stretching or cropping');
 assert(frame.welcomeOrder&&frame.welcomeText.includes('Welcome to Q Pueblo')&&frame.welcomeText.includes('people in control'),'Welcoming regional narrative and mission must precede search');
 assert(frame.topic.h>=47&&frame.topic.bottom<950,'Direct subject selector must remain accessible near the beginning');
 assert(frame.welcomeCopy.h<(width<=1000?470:310),'Welcome copy consumes excessive vertical space at '+width+': '+frame.welcomeCopy.h);
 assert(frame.discovery.x>=frame.welcome.x&&frame.discovery.right<=frame.welcome.right+1,'Ask Q panel must stay inside the welcome frame');
 assert(width>1000?frame.discovery.x>=frame.welcomeCopy.right&&frame.discovery.y<frame.welcomeCopy.bottom:frame.discovery.y>=frame.welcomeCopy.bottom,'Ask Q must be beside the introduction on desktop and below it on mobile');
 assert.equal(await page.locator('.qp-first-discovery a[href="#rrr"]').count(),1,'Direct Ask Q shortcut next to welcome');
 assert(frame.openingBorders.every(b=>b.every(v=>parseFloat(v)>=1)),'Aligned opening frame missing');
 assert(frame.overflow<=3,'Horizontal page overflow at '+width);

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
 const daily=tiles.filter(t=>t.group==='resident-needs');assert.equal(daily.length,6);
 const grid=page.locator('#resident-needs .qp-priority-subjects');
 const entrances=grid.locator(':scope > a.subject-tile');
 assert.equal(await entrances.count(),9,'Six everyday subjects, free resources, cultural discovery and Bessemer proposal entrances');
 assert.equal(await entrances.first().getAttribute('href'),'/v2/everyday-resources.html');
 assert.equal(await entrances.nth(1).getAttribute('href'),'/v2/kos/help.html');
 const cultureArt=await entrances.nth(7).locator('img.art').evaluate(decodeAuditImage);assert(cultureArt.ok&&cultureArt.width>=192&&cultureArt.height>=192,'Cultural discovery artwork must load');
 const bessemer=entrances.nth(8);assert.equal(await bessemer.getAttribute('href'),'/v2/research/bessemer-creativity-hub.html');
 const bessemerArt=await bessemer.locator('img.art').evaluate(decodeAuditImage);assert(bessemerArt.ok&&bessemerArt.width>=192&&bessemerArt.height>=192,'Bessemer tile illustration must load');
 const help=grid.locator('[data-topic="help"]');assert.equal(await help.count(),1);
 const resourceArt=entrances.first().locator('img.art');
 const decodedResourceArt=await resourceArt.evaluate(decodeAuditImage);assert(decodedResourceArt.ok&&decodedResourceArt.width>=192&&decodedResourceArt.height>=192,'Dedicated resource artwork must load: '+JSON.stringify(decodedResourceArt));
 const actual=await entrances.evaluateAll(es=>es.map(e=>{const b=e.getBoundingClientRect(),a=e.querySelector('.art').getBoundingClientRect(),t=e.querySelector('.tile-body').getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,artW:a.width,artH:a.height,clipped:t.top<b.top-1||t.bottom>b.bottom+1};}));
 assert(actual.every(t=>Math.abs(t.w-daily[0].w)<3&&t.h>=t.w*.95&&t.h<=t.w*1.35&&t.artW>=t.w-5&&t.artH>=t.h-5&&!t.clipped),'Resource and everyday subject tiles must share the illustrated geometry at '+width);
 if(width<=650){
  for(let i=0;i+1<actual.length;i+=2)assert(Math.abs(actual[i].y-actual[i+1].y)<3&&actual[i+1].x>actual[i].x,'Everyday entrances must remain two across');
  assert(actual[8].y>actual[7].y&&Math.abs(actual[6].y-actual[7].y)<3,'The ninth tile wraps after the fourth pair');
 }
 // Actual research summaries and detailed budget panels preserve their readable layouts.
 const editorial=await page.evaluate(()=>[...document.querySelectorAll('.qp-research-feature .qp-feature-tile')].map(e=>{const art=e.querySelector('.qp-research-picture').getBoundingClientRect(),b=e.getBoundingClientRect(),copy=e.querySelector('.qp-feature-label').getBoundingClientRect(),section=e.closest('section').getBoundingClientRect();return {w:b.width,h:b.height,artW:art.width,artH:art.height,copyWidth:copy.width,copyLeft:copy.left,artRight:art.right,sectionW:section.width};}));
 assert(editorial.length===6&&editorial.every(x=>x.w>=x.sectionW*.85&&x.h<250&&x.artW<=145&&Math.abs(x.artW-x.artH)<3&&x.copyWidth>100&&x.copyLeft>=x.artRight),'Standalone research uses compact readable story rows '+JSON.stringify(editorial));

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
 if(!await archive.evaluate(e=>e.open))await archive.locator(':scope > summary').click();
 const prompt=await page.locator('#q10-prompt-builder').boundingBox();
 assert(prompt&&prompt.x>=0&&prompt.x+prompt.width<=width+1,'Prompt Builder exceeds viewport');
 const connect=page.locator('#contact-pueblo a.qp-connect-link');assert.equal(await connect.count(),1);assert.equal(await connect.getAttribute('href'),'/v2/connect.html');assert.equal(await page.locator('#contact-pueblo .qp-contact-tile').count(),0);



 // The reported resource article must use its full card width without cropped art or nested gutters.
 if(width<=760){
  const resource=await browser.newPage({viewport:{width,height:900}});
  await resource.goto('http://127.0.0.1:8766/v2/everyday-resources.html',{waitUntil:'networkidle'});
  const hero=resource.locator('.qp-story-hero[data-qp-illustrated-story]').first();
  const art=hero.locator(':scope > .qp-story-picture');
  await art.evaluate(async e=>{await e.decode()});
  const metrics=await hero.evaluate(e=>{const i=e.querySelector('.qp-story-picture'),h=e.querySelector('.qp-story-heading'),b=e.getBoundingClientRect(),r=i.getBoundingClientRect(),c=h.getBoundingClientRect();return {left:r.left-b.left,right:b.right-r.right,ratio:r.width/r.height,natural:i.naturalWidth/i.naturalHeight,gap:c.top-r.bottom,overflow:document.documentElement.scrollWidth-innerWidth}});
  assert(metrics.left<=3&&metrics.right<=3&&Math.abs(metrics.ratio-metrics.natural)<.04&&metrics.gap<=3&&metrics.overflow<=3,'Article art must fill mobile frame with no distortion: '+JSON.stringify(metrics));
  await resource.close();
 }
 // Confirm the same illustrated entrance treatment on the standalone subject directory.
 const directory=await browser.newPage({viewport:{width,height:900}});
 await directory.goto('http://127.0.0.1:8766/v2/kos/index.html',{waitUntil:'domcontentloaded'});
 const directoryTiles=directory.locator('.qp-illustrated-directory .qp-directory-tile');
 assert.equal(await directoryTiles.count(),26);
 const ds=await directoryTiles.evaluateAll(es=>es.map(e=>{const b=e.getBoundingClientRect(),a=e.querySelector('img').getBoundingClientRect();return {w:b.width,h:b.height,artW:a.width,artH:a.height};}));
 assert(ds.every(t=>t.w>100&&t.h>=t.w*.95&&t.h<=t.w*1.35&&t.artW>=t.w-5&&t.artH>=t.h-5),'Directory artwork geometry at '+width);
 assert(await directory.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),'Directory overflow');
 await directory.close();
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
 await page.close();
}}finally{await browser.close();}
console.log('PASS actual clean production layout at phone, tablet and desktop widths');
