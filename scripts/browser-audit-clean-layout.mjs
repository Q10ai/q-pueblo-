import assert from 'node:assert/strict';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(path.join(process.env.AUDIT_TOOLS,'package.json')),{chromium}=require('playwright');
const browser=await chromium.launch({headless:true});
try{for(const width of [360,390,768,1440,1920]){
 const page=await browser.newPage({viewport:{width,height:900}});
 await page.goto('http://127.0.0.1:8766/',{waitUntil:'networkidle'});
 const frame=await page.evaluate(()=>{
  const box=s=>{const e=document.querySelector(s),b=e?.getBoundingClientRect();return b?{x:b.x,y:b.y,w:b.width,h:b.height,right:b.right,bottom:b.bottom}:null};
  const img=document.querySelector('.qp-top-masthead img'),banner=box('.qp-top-masthead'),art=box('.qp-top-masthead img');
  return {banner,art,background:getComputedStyle(document.querySelector('.qp-top-masthead'),'::before').backgroundImage,source:img.currentSrc,artFilter:getComputedStyle(img).filter,artMask:getComputedStyle(img).maskImage,naturalRatio:img.naturalWidth/img.naturalHeight,openingBorders:['header.site .nav-inner','.qp-compact-welcome','.qp-first-discovery'].map(s=>{const c=getComputedStyle(document.querySelector(s));return [c.borderLeftWidth,c.borderRightWidth]}),welcomeText:document.querySelector('.qp-compact-welcome').innerText,welcomeOrder:!!(document.querySelector('.qp-compact-welcome>div').compareDocumentPosition(document.querySelector('.qp-first-discovery'))&Node.DOCUMENT_POSITION_FOLLOWING),nav:box('header.site .nav-inner'),welcome:box('.qp-compact-welcome'),welcomeCopy:box('.qp-compact-welcome>div'),discovery:box('.qp-first-discovery'),topic:box('#subject-jump'),needs:box('#resident-needs'),prompt:box('#q10-prompt-builder'),contacts:box('#contact-pueblo'),fit:img&&getComputedStyle(img).objectFit,loaded:img?.complete&&img.naturalWidth>0,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth};
 });
 assert(frame.loaded&&frame.fit==='contain'&&frame.art.y>=frame.banner.y-1&&frame.art.bottom<=frame.banner.bottom+1,'Full original banner must fit without cropping');
 assert(frame.banner.h<=Math.max(355,frame.banner.w/frame.naturalRatio+3),'Masthead uses excessive vertical space at '+width+': '+frame.banner.h);
 for(const k of ['banner','nav','welcome','needs','prompt','contacts']){
  assert(frame[k]&&Math.abs(frame[k].x-frame.welcome.x)<=2&&Math.abs(frame[k].right-frame.welcome.right)<=2,'Shared content frame mismatch: '+k+' at '+width);
 }
 assert(frame.background==='none'&&frame.artFilter==='none'&&frame.artMask==='none','No blurred or duplicated banner layers');
 assert(frame.source.endsWith(width<=760?'pueblo-riverwalk-hero-mobile.webp':'pueblo-riverwalk-hero.webp'),'Expected sharp responsive artwork');
 assert(Math.abs(frame.art.w/frame.art.h-frame.naturalRatio)<.03&&Math.abs(frame.art.w-frame.banner.w)<=3,'Artwork must fill the common frame without stretching or cropping');
 assert(frame.welcomeOrder&&frame.welcomeText.includes('Welcome to Q Pueblo')&&frame.welcomeText.includes('people in control'),'Welcoming regional narrative and mission must precede search');
 assert(frame.topic.h>=47&&frame.topic.bottom<950,'Direct subject selector must remain accessible near the beginning');
 assert(frame.welcomeCopy.h<(width<=1000?470:310),'Welcome copy consumes excessive vertical space at '+width+': '+frame.welcomeCopy.h);
 assert(frame.discovery.x>=frame.welcome.x&&frame.discovery.right<=frame.welcome.right+1,'Ask Q panel must stay inside the welcome frame');
 assert(width>1000?frame.discovery.x>=frame.welcomeCopy.right&&frame.discovery.y<frame.welcomeCopy.bottom:frame.discovery.y>=frame.welcomeCopy.bottom,'Ask Q must be beside the introduction on desktop and below it on mobile');
 assert.equal(await page.locator('.qp-first-discovery a[href="#rrr"]').count(),1,'Direct Ask Q shortcut next to welcome');
 assert(frame.openingBorders.every(b=>b.every(v=>parseFloat(v)>=1)),'Aligned opening frame missing');
 assert(frame.overflow<=3,'Horizontal page overflow at '+width);
 const balance=await page.evaluate(()=>{
  const rect=e=>e.getBoundingClientRect();
  return [...document.querySelectorAll('#home .qp-priority-subjects,#home #budget-focus .qp-community-grid,#home #budget-focus .qp-home-linkband')].map(group=>{
   const box=rect(group),rows=[];
   for(const el of [...group.children].filter(e=>rect(e).width>0)){
    const r=rect(el);let row=rows.find(x=>Math.abs(x.top-r.top)<3);
    if(!row){row={top:r.top,left:r.left,right:r.right};rows.push(row);}
    row.left=Math.min(row.left,r.left);row.right=Math.max(row.right,r.right);
   }
   return {id:group.closest('section')?.id,rows:rows.map(r=>({leftGap:r.left-box.left,rightGap:box.right-r.right}))};
  });
 });
 console.log('ROW_BALANCE',width,JSON.stringify(balance));
 assert(balance.length>=5&&balance.every(g=>g.rows.every(r=>Math.abs(r.leftGap)<=3&&Math.abs(r.rightGap)<=3)),'Incomplete card row at '+width+': '+JSON.stringify(balance));

 // No orphaned third-width card or image-above-copy in the editorial reading flow.
 const cards=await page.evaluate(()=>{
  const rect=e=>e.getBoundingClientRect();
  const groups=[...document.querySelectorAll('#regional-priorities .qp-priority-subjects,#ai-future .qp-priority-subjects')];
  const singles=groups.filter(e=>e.children.length===1).map(e=>({width:rect(e).width,cardWidth:rect(e.firstElementChild).width}));
  const layouts=[...document.querySelectorAll('.qp-research-feature .qp-research-layout')].map(e=>{
   const art=rect(e.querySelector('.qp-research-picture')),copy=rect(e.querySelector('.qp-research-copy')),b=rect(e);
   return {artWidth:art.width,copyWidth:copy.width,sideBySide:copy.left>=art.right-1&&copy.right<=b.right+1,inside:art.left>=b.left-1};
  });
  const featured=[...document.querySelectorAll('#regional-priorities .featured-entry>.story-entry,#regional-resilience .featured-entry>.story-entry,#ai-future .featured-entry>.story-entry')].map(e=>{
   const art=rect(e.querySelector('.art')),copy=rect(e.querySelector('.tile-body')),b=rect(e);
   return {artWidth:art.width,copyWidth:copy.width,sideBySide:copy.left>=art.right-1&&copy.right<=b.right+1};
  });
  return {singles,layouts,featured};
 });
 console.log('EDITORIAL_GEOMETRY',width,JSON.stringify(cards));
 assert(cards.singles.length===2&&cards.singles.every(x=>x.cardWidth>=x.width-2),'Single topic card leaves empty grid columns');
 assert(cards.layouts.length>=5&&cards.layouts.every(x=>x.sideBySide&&x.inside&&x.artWidth<=129&&x.copyWidth>100),'Research illustrations must sit beside readable copy');
 assert(cards.featured.length>=3&&cards.featured.every(x=>x.sideBySide&&x.artWidth<=129&&x.copyWidth>100),'Featured stories must use consistent image and copy geometry');
 const budget=page.locator('#budget-focus .qp-finance-feature');
 assert.equal(await budget.count(),2,'Two budget cards expected');
 const budgetMetrics=()=>budget.evaluateAll(cards=>cards.map(c=>{const b=c.getBoundingClientRect(),t=c.querySelector('.tile-body').getBoundingClientRect();return {ratio:t.width/b.width,inside:t.left>=b.left&&t.right<=b.right+1,height:b.height};}));
 assert((await budgetMetrics()).every(x=>x.ratio>=.53&&x.inside&&x.height<360),'Budget card text squeezed or clipped');
 // Reproduce the reported missing-art layout without depending on image-network failure.
 await budget.first().locator('img').evaluate(img=>img.remove());
 assert((await budgetMetrics())[0].ratio>=.85,'Budget text must span the card if art is absent');
 await page.reload({waitUntil:'networkidle'});
 const prompt=await page.locator('#q10-prompt-builder').boundingBox();
 assert(prompt&&prompt.x>=0&&prompt.x+prompt.width<=width+1,'Prompt Builder exceeds viewport');
 const contacts=await page.locator('#contact-pueblo .qp-contact-tile').evaluateAll(cards=>cards.map(c=>{const b=c.getBoundingClientRect(),t=c.querySelector('.tile-body').getBoundingClientRect();return t.width/b.width;}));
 assert(contacts.length===6&&contacts.every(x=>x>.8),'Contact card copy squeezed');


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
