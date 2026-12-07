import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {createRequire} from "node:module";
const require=createRequire(path.join(process.env.AUDIT_TOOLS,"package.json"));
const {chromium}=require("playwright"),axe=require("axe-core");
const browser=await chromium.launch({headless:true});
const base="http://127.0.0.1:8765";
const routes=[
 {name:"home",path:"/v2/index.html",h1:"Know Pueblo. Understand what matters."},
 {name:"now",path:"/v2/now.html",h1:"What’s Happening Now"},
 {name:"ask-kos",path:"/v2/kos/ask.html",h1:"Ask Q Pueblo"},
 {name:"economy",path:"/v2/subject.html?subject=economy",h1:"Jobs, Business & Industry"},
 {name:"legal",path:"/v2/legal.html",h1:"Lawsuits, accusations and public trust"}
 ,{name:"library",path:"/v2/library.html",h1:"Ask Q Pueblo"}
 ,{name:"reconciliation",path:"/v2/reconciliation.html",h1:"Explore Pueblo research records"}
 ,{name:"aspen",path:"/v2/research/aspen-acres.html",h1:"Aspen Acres Fire — Recovery and Regional Impact",legacyH1:"Aspen Acres: Beyond the Fire"}
 ,{name:"empowerment",path:"/v2/research/civic-learning-empowerment-2026.html",h1:"From information to agency: Q Pueblo's civic learning and empowerment architecture"}
];
const widths=[360,390,768,1440],out=[],errors=[],offline=[];
fs.mkdirSync("release-audit/screenshots",{recursive:true});
try{
 for(const width of widths){
  const context=await browser.newContext({viewport:{width,height:960},deviceScaleFactor:1,reducedMotion:"reduce"});
  await context.route("**/*",route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
  for(const r of routes){
   const page=await context.newPage(),pageErrors=[],failedRequests=[];
   page.on("pageerror",err=>pageErrors.push(err.message));
   page.on("requestfailed",req=>{if(req.url().startsWith(base))failedRequests.push(req.url());});
   try{
    const response=await page.goto(base+r.path,{waitUntil:"networkidle",timeout:20000});
    assert(response?.ok(),"HTTP route "+r.path);
    await page.locator("h1").first().waitFor({state:"visible",timeout:15000});
    const screen=path.join("release-audit/screenshots",width+"-"+r.name+".png");
    await page.screenshot({path:screen,fullPage:true,animations:"disabled"});
    const metrics=await page.evaluate(()=>({
      docWidth:document.documentElement.clientWidth,
      scrollWidth:document.documentElement.scrollWidth,
      main:!!document.querySelector("main#main"),
      headings:[...document.querySelectorAll("h1")].filter(e=>getComputedStyle(e).display!=="none").map(e=>e.textContent.trim()),
      logo:document.querySelector(".brand img")?.naturalWidth||0,
      links:[...document.querySelectorAll("a[href]")].length
    }));
    await page.evaluate(axe.source);
    const a=await page.evaluate(async()=>window.axe.run(document,{
      runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21aa"]}}));
    const violations=a.violations.map(x=>({rule:x.id,severity:x.impact,nodes:x.nodes.length}));
    const issues=[];
    if(metrics.scrollWidth>metrics.docWidth+3)issues.push("horizontal-overflow");
    if(!metrics.main)issues.push("missing-main");
    if(metrics.headings.length!==1||![r.h1,r.legacyH1].includes(metrics.headings[0]))issues.push("incorrect-h1");
    if(metrics.logo<1)issues.push("logo-did-not-load");
    if(pageErrors.length)issues.push("javascript-errors");
    if(failedRequests.length)issues.push("failed-local-requests");
    if(violations.some(v=>["critical","serious"].includes(v.severity)))issues.push("serious-axe");
    if(r.name==="aspen"){
      if(await page.locator('.ar-packet').count()!==94)issues.push('aspen-independent-packets-missing');
      if(await page.locator('.ar-packet a[download]').count()!==94)issues.push('aspen-packet-downloads-missing');
      if(await page.locator('.ar-packet').evaluateAll(cards=>cards.some(c=>c.querySelectorAll(':scope > p').length<3||c.querySelector('p').textContent.length<100)))issues.push('aspen-packet-not-substantive');
      if(await page.getByText(/Be Ready Pueblo|Pueblo Community College/i).count())issues.push('unrelated-initiative-in-aspen-research');
    }
    if(r.name==="home"){
      const primary=page.locator("#home-subjects .qp-primary-subject");
      assert.equal(await primary.count(),10,"Ten public subjects");
      assert.equal(await page.locator("#home-subjects .qp-primary-subject:visible").count(),10,"All primary subjects visible before opening archive");
      assert(await page.locator("#home-question").isVisible(),"Direct public question");
      const archive=page.locator("#more-research");
      assert.equal(await archive.evaluate(el=>el.open),false,"Advanced archive starts closed");
      await archive.locator(":scope > summary").click();
      assert(await archive.evaluate(el=>el.open),"Advanced archive can be opened");
      const featureLayout=await page.locator('#explore .featured-entry a.story-entry').evaluateAll(cards=>cards.map(c=>{const b=c.getBoundingClientRect(),t=c.querySelector('.tile-body').getBoundingClientRect();return {width:b.width,body:t.width,left:t.left,right:t.right,cl:c.getBoundingClientRect().left,cr:c.getBoundingClientRect().right};}));
      if(featureLayout.some(c=>c.body<c.width*.55||c.left<c.cl-2||c.right>c.cr+2))issues.push('featured-tile-copy-squeezed-or-clipped');
      const count=await page.locator("[data-entry-card]").count();
      if(count!==26)issues.push("missing-entry-tiles");
      const builder=page.locator('#qp-prompt-form'),promptOut=page.locator('#qp-prompt-output');
      if(await builder.count()!==1)issues.push('q10-prompt-builder-not-on-homepage');
      else {
       const placement=await page.evaluate(()=>({
        tiles:document.querySelector('#explore .subject-grid')?.getBoundingClientRect().bottom,
        prompt:document.querySelector('#q10-prompt-builder')?.getBoundingClientRect().top,
        search:document.querySelector('#ask-and-search')?.getBoundingClientRect().top
       }));
       if(!(placement.tiles<placement.prompt&&placement.prompt<placement.search))
        issues.push('q10-prompt-builder-must-follow-tiles-and-precede-search');
       await page.locator('[data-qp-example="money"]').click();
       const text=await promptOut.inputValue();
       if(!text.includes('proposed')&&!text.includes('authorized')&&!text.includes('actually delivered'))issues.push('q10-builder-example-content-missing');
       if(!text.includes('original sources')||!text.includes('Human control'))issues.push('q10-builder-source-and-authority-guards-missing');
       if(await page.locator('#qp-prompt-copy').isDisabled())issues.push('q10-builder-copy-disabled-after-build');
       await page.locator('#qp-prompt-question').fill('Explain a local health-care proposal and the public records needed to check it.');
       await page.locator('#qp-prompt-goal').selectOption('compare');
       await page.locator('#qp-prompt-format').selectOption('visual');
       await page.locator('#qp-prompt-build').click();
       const customized=await promptOut.inputValue();
       if(!customized.includes('health-care proposal')||!customized.includes('comparison')&&!customized.includes('Compare')||!customized.includes('timeline'))issues.push('q10-builder-customize-failed');
       await promptOut.fill('My personally edited and deliberately retained prompt.');
       if(!((await promptOut.inputValue()).includes('personally edited')))issues.push('q10-builder-editing-failed');
       await page.locator('#qp-prompt-destination').fill('https://example.org/ai');
       const chosen=await page.locator('#qp-prompt-open-destination').getAttribute('href');
       if(chosen!=='https://example.org/ai'||chosen.includes('personally')||chosen.includes('health-care'))issues.push('q10-builder-destination-not-private');
       await page.locator('#qp-prompt-destination').fill('javascript:alert(1)');
       if(await page.locator('#qp-prompt-open-destination').getAttribute('href'))issues.push('q10-builder-untrusted-scheme-not-blocked');
       await page.locator('#qp-prompt-reset').click();
       if((await promptOut.inputValue()).length||!(await page.locator('#qp-prompt-copy').isDisabled()))issues.push('q10-builder-reset-failed');
      }
       const order=await page.evaluate(()=>({
         intro:document.querySelector('.hero-intro')?.getBoundingClientRect().top||0,
         tiles:document.querySelector('.subject-grid')?.getBoundingClientRect().top||0,
         ask:document.querySelector('#ask-and-search')?.getBoundingClientRect().top||0,
         help:document.querySelector('#help')?.getBoundingClientRect().top||0
       }));
       if(!(order.intro<order.tiles&&order.tiles<order.ask&&order.ask<order.help))issues.push('26-tiles-must-precede-search-and-extras');

      // The 26 core entry cards and supplemental Atlas are distinct navigation surfaces.
      const coreCards=page.locator("[data-entry-card]");
      for(const [selector,issue] of [[".tile-question","missing-plain-story-questions"],[".tile-description","missing-plain-story-descriptions"]]){
        if(await coreCards.locator(selector).count()!==26||await coreCards.evaluateAll((cards,sel)=>cards.some(card=>{const matches=card.querySelectorAll(sel);return matches.length!==1||!matches[0].textContent.trim();}),selector))issues.push(issue);
      }
      const atlasCard=page.locator('a.story-entry[href="/v2/maps.html"]:not([data-entry-card])');
      if(await atlasCard.count()!==1||await atlasCard.locator(".tile-question").count()!==1||await atlasCard.locator(".tile-description").count()!==1||await atlasCard.evaluate(card=>!card.querySelector(".tile-question").textContent.trim()||!card.querySelector(".tile-description").textContent.trim()))issues.push("atlas-story-entry-missing-or-incomplete");
      const hero=page.locator(".hero-banner img");
      if(await hero.count()!==1||await hero.evaluate(el=>el.naturalWidth<600))issues.push("pueblo-hero-failed");
      const bannerMetrics=await page.evaluate(()=>{
       const banner=document.querySelector('.qp-top-masthead'),head=document.querySelector('header.site'),intro=document.querySelector('.hero-intro');
       const last=document.querySelector('#explore .subject-grid>a.subject-tile:last-of-type'),promo=document.querySelector('#explore .subject-grid>.qp-q10-service-card'),grid=document.querySelector('#explore .subject-grid');
       return {
        banner:banner?.getBoundingClientRect().toJSON(),
        art:(()=>{const img=banner?.querySelector('img');if(!img)return null;const rect=img.getBoundingClientRect();return {width:rect.width,height:rect.height,naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight,fit:getComputedStyle(img).objectFit,source:img.currentSrc};})(),
        head:head?.getBoundingClientRect().toJSON(),
        intro:intro?.getBoundingClientRect().toJSON(),
        last:last?.getBoundingClientRect().toJSON(),
        promo:promo?.getBoundingClientRect().toJSON(),
        grid:grid?.getBoundingClientRect().toJSON(),
        brandLogo:document.querySelector('header.site .brand img')?.naturalWidth||0
       };
      });
      if(!bannerMetrics.banner||!bannerMetrics.head||!bannerMetrics.intro||bannerMetrics.banner.top>3
       ||bannerMetrics.banner.bottom>bannerMetrics.head.top+3||bannerMetrics.head.bottom>bannerMetrics.intro.top+3)
       issues.push("panorama-not-first-at-site-top");
      if(bannerMetrics.brandLogo<48)issues.push("header-round-logo-missing");
      if(width<=650){
       const art=bannerMetrics.art;
       if(!art||art.height<80||!art.naturalHeight||art.fit!=="contain"||Math.abs(art.width/art.height-art.naturalWidth/art.naturalHeight)>.03||!art.source.endsWith("pueblo-riverwalk-hero-mobile.webp"))issues.push("mobile-panorama-missing-or-distorted");
       if(!bannerMetrics.grid||!bannerMetrics.last||!bannerMetrics.promo||
          Math.abs(bannerMetrics.promo.top-bannerMetrics.last.top)>4||
          Math.abs(bannerMetrics.promo.width-bannerMetrics.last.width)>8||
          Math.abs((bannerMetrics.promo.right-bannerMetrics.grid.left)-bannerMetrics.grid.width)>5)
        issues.push("q10-service-tile-does-not-fill-last-mobile-row");
      }
      const features=await page.locator(".change-card").count();
      if(features!==0)issues.push("Now-must-be-a-tile-not-home-section");
      const search=page.locator("#subject-search");
      await search.fill("grandparents");
      const countVisible=await page.locator("[data-entry-card]:visible").count();
      if(countVisible<1||countVisible>=26)issues.push("search-filter-failed");
      await search.fill("");
      if(await page.locator("[data-entry-card]:visible").count()!==26)issues.push("search-clear-failed");
      await search.fill("watre");
      if(await page.locator("[data-entry-card]:visible").count()<1)issues.push("typo-recovery-failed");
      await search.fill("");
      await page.waitForFunction(()=>document.querySelector("#guided-explorer")?.dataset.ready==="true",{timeout:12000});
      const subjectChoice=page.locator("#guide-areas > .guide-option").filter({hasText:"Public Money & Finance"}).first();
      await subjectChoice.focus();await page.keyboard.press('Enter');
      if(!(await page.locator("#guide-level-3").isVisible()))issues.push("guided-direct-subtopics-hidden");
      const topicChoice=page.locator("#guide-topics .guide-option").filter({hasText:"Actual spending and debt"}).first();
      await topicChoice.click();
      if(!(await page.locator("#guide-level-4").isVisible()))issues.push("guided-level-four-hidden");
      const deep=page.locator("#guide-views a.guide-link").filter({hasText:"Start with the story"}).first();
      const href=await deep.getAttribute("href");
      if(!href||!href.includes("subject-money.html")||!href.includes("topic=Actual%20spending%20and%20debt")||!href.endsWith("#story"))
       issues.push("guided-topic-deep-link-broken");
      if(!(await page.locator("#guide-level-4 > summary").evaluate(el=>el===document.activeElement)))
       issues.push("guided-keyboard-focus");
      if(href){
       const url=new URL(href,base+"/v2/index.html");
       await page.goto(url.href,{waitUntil:"networkidle",timeout:20000});
       if(!(await page.getByText("Actual spending and debt",{exact:true}).count()))issues.push("guided-topic-not-explained");
       if(!(await page.locator("#story").count()))issues.push("guided-story-anchor-missing");
      }
    }
    if(r.name==="ask-kos"){
       const input=page.locator('#ask-kos-query');
       await input.fill('water');
       await page.getByRole('button',{name:'Find an answer'}).click();
       await page.locator('#ask-kos-results section').first().waitFor({state:'visible',timeout:12000});
       if(!await page.getByRole('heading',{name:'The available answer'}).count())issues.push('natural-language-answer-missing');
       if(!(await page.locator('#ask-kos-results section').first().locator('p').first().textContent()||'').trim())issues.push('answer-content-missing');
       if(!(await page.locator('#ask-kos-results').textContent()).trim())issues.push('answer-status-missing');
       if(await page.getByText('Research pathways and other possible explanations',{exact:true}).count())issues.push('visitor-research-assignment-visible');
       await page.locator('#ask-kos-compare').selectOption('Colorado');
       await page.locator('#ask-kos-compare').dispatchEvent('change');
       if((await page.locator('#ask-kos-results').textContent()).includes('Comparison confirmed'))issues.push('invented-city-comparison');
       if(await page.locator('#ask-kos-wider').isVisible()||await page.locator('#ask-kos-reports').isVisible())issues.push('unavailable-research-controls-visible');
       if(!await page.locator('#ask-kos-paper-consent').count())issues.push('kos-service-consent-contract-missing');
       if(pageErrors.length)issues.push('answer-search-runtime-javascript-errors');
     }
     if(r.name==="empowerment"){
      const result=page.locator('#empowerment-result'),input=page.locator('#empowerment-value'),choice=page.locator('#empowerment-case');
      await input.fill('2');
      if(!(await result.textContent()).includes('-$1,193,400.00'))issues.push('county-scenario-arithmetic');
      await choice.selectOption('jail');await input.fill('3650');
      if(!(await result.textContent()).includes('$23,031.50'))issues.push('jail-scenario-arithmetic');
      await choice.selectOption('falcon');await input.fill('80');
      if(!(await result.textContent()).includes('$64,846.42'))issues.push('falcon-scenario-arithmetic');
      await input.fill('0');if(!(await result.textContent()).includes('valid hypothetical value'))issues.push('invalid-scenario-accepted');
      await input.fill('80');await page.locator('#empowerment-note').fill('My hypothetical learning reflection.');
      const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#empowerment-save').click()]);
      const local=await download.path();
      const exported=fs.readFileSync(local,'utf8');
      if(!exported.includes('My hypothetical learning reflection.')||!exported.includes('not verified evidence; not submitted')||!exported.includes('Boundary:'))issues.push('scenario-export-provenance');
      await page.locator('#empowerment-clear').click();
      if(await page.locator('#empowerment-note').inputValue())issues.push('scenario-notes-clear');
    }
    if(r.name==="now"){
      if(await page.locator(".change-card").count()!==10)issues.push("now-feature-count");
       if(await page.locator(".change-card .answer-eyebrow").count()!==20)issues.push("now-missing-clear-answers-and-impact");
       const cards=page.locator(".change-card");
       for(const card of await cards.all()){
        const source=card.locator("details").filter({has:page.getByText("Show the evidence and sources",{exact:true})});
        const example=card.locator("details").filter({has:page.getByText("Practical example — illustrative, not local evidence",{exact:true})});
        if(await source.count()!==1||await source.locator("a[href]").count()===0)issues.push("now-missing-optional-source-details");
        if(await example.count()!==1||await example.locator("p").count()<2)issues.push("now-missing-labeled-practical-example");
       }
      if(await page.getByRole("heading",{name:"Other developments to follow"}).count())issues.push("now-secondary-issues-must-be-under-subject");
      if(await page.locator('a[href*="issue-ag-overtime-2027.html"]').count())issues.push("agricultural-report-must-not-be-featured");
    }
    if(r.name==="library"){
       const input=page.locator('#library-query');
       await input.fill('county budget');
       await page.locator('details.advanced-filters summary').click();
       await page.locator('#library-collection').selectOption('current');
       await page.getByRole('button',{name:'Find answers',exact:true}).click();
       await page.locator('#library-results .direct-answer').first().waitFor({state:'visible',timeout:12000});
       if(!(await page.locator('#library-results a').count()))issues.push('archive-search-no-results');
       if(!await page.getByRole('heading',{name:'What Q Pueblo knows'}).count())issues.push('direct-answer-before-records-missing');
       await input.fill('zzzzzzzzzzzzzzzzzz');
       await page.getByRole('button',{name:'Find answers',exact:true}).click();
       if(await page.locator('#library-results > :not(.qp-no-match-navigation), #library-results .direct-answer').count())issues.push('archive-search-fabricated-match');
       const fallback=page.locator('#library-results > .qp-no-match-navigation');
       if(await fallback.count()!==1||await fallback.locator('a').count()!==5||!(await fallback.innerText()).includes('No exact answer is established'))issues.push('archive-no-match-navigation-missing');
       if(!(await page.locator('#library-status').textContent()).includes('No close match'))issues.push('archive-no-match-status');
     }
     if(r.name==="economy"){
      if(!await page.getByRole("heading",{name:"What brings good jobs to Pueblo?"}).count())issues.push("plain-story-subject-lead");
    }
    if(r.name==="jobs"){
      for(const heading of ["Who does what?","LEAP: practical options and future choices","How it affects Pueblo — from macro to micro"]){
       if(!await page.getByRole("heading",{name:heading}).count())issues.push("missing-section:"+heading);
      }
      if(await page.locator(".impact-list li").count()<6)issues.push("impact-and-roles-missing");
      if(!await page.getByRole("link",{name:/original|source|Advance Pueblo/i}).count())
       issues.push("sources-not-linked");
    }
    const row={width,route:r.name,metrics,violations,issues,pageErrors,failedRequests,
      screenshot:screen};out.push(row);
    if(issues.length)errors.push(row);
    await page.close();
   }catch(err){errors.push({width,route:r.name,reason:String(err).slice(0,500)});await page.close();}
  }
  await context.close();
 }
 const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:900}});
 const manifest=JSON.parse(fs.readFileSync('public/v2/publication-build.v1.json','utf8'));
 const paths=manifest.generatedFiles.filter(x=>x.file.startsWith('v2/read/')&&x.file.endsWith('.html')).map(x=>'/'+x.file);
 for(const route of [...paths,'/v2/now.html','/v2/library.html','/v2/research/civic-learning-empowerment-2026.html']){
  const page=await nojs.newPage();
  try{const r=await page.goto(base+route);assert(r?.ok());assert.equal(await page.locator('h1').count(),1);
   if(route.includes('/read/issue-')){assert(await page.locator('#sources a').count());assert(await page.locator('#story').textContent());
    const disclosure=page.locator('.reading-detail').first();await disclosure.locator('summary').focus();await page.keyboard.press('Enter');assert(await disclosure.evaluate(d=>d.open));}
   if(route==='/v2/now.html')assert.equal(await page.locator('.change-card').count(),10);
   if(route==='/v2/library.html')assert(await page.locator('#collections a').count()>=8);
   if(route.includes('/civic-learning-empowerment-'))assert(await page.getByRole('link',{name:'Download the complete research paper'}).count());
   offline.push({route,pass:true});
  }catch(e){errors.push({route,reason:'no-JavaScript: '+String(e).slice(0,300)});offline.push({route,pass:false});}
  await page.close();
 }
 await nojs.close();
}finally{await browser.close();}
fs.writeFileSync("release-audit/v2-browser.json",JSON.stringify({
 timestamp:new Date().toISOString(),screenshots:out.length,
 issues:errors.length,results:out,noJavaScript:offline,errors
},null,2)+"\n");
console.log("V2_BROWSER_AUDIT "+JSON.stringify({screenshots:out.length,failures:errors.length,
 serious:out.flatMap(x=>x.violations).filter(v=>["serious","critical"].includes(v.severity)).length}));
for(const x of errors)console.error("V2_FAIL "+JSON.stringify(x).slice(0,1500));
if(errors.length)process.exitCode=1;
