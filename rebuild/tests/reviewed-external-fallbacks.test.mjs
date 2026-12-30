import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {projectReviewedFallbacks,projectLinks} from '../../scripts/project-public-links.mjs';
const require=createRequire(import.meta.url);
const policy=require('../../public/v2/public-link-policy.js');
test('reviewed fallback is scoped to exact old public destinations',()=>{
 const old='https://www.pueblo.us/1622/Transparency-Portal';
 assert.equal(policy.reviewedFallback(old,'City social media').url,'https://www.pueblo.us/1433/Media-Production');
 assert.equal(policy.reviewedFallback(old,'City transparency').url,'https://www.pueblo.us/2229/Financial-Transparency');
 assert.equal(policy.reviewedFallback(old+'?different', 'City transparency'),null);
 assert.equal(policy.reviewedFallback('https://example.org','Other'),null);
});
test('historical citation retained, current alternate correctly labeled, no blocked links or repeat mutation',()=>{
 const urls=['https://www.pueblo.us/1622/Transparency-Portal','https://www.pueblocounty.gov/budget-and-finance-department/opengov','https://county.pueblo.org/budget-and-finance-department/opengov','https://content.leg.colorado.gov/sites/default/files/colorado-open-records-act-cora-colorado-law-summary-accessible.pdf'];
 const pages=new Map([['index.html','<html><main>'+urls.map((u,i)=>'<a href="'+u+'">'+(i===0?'City social media':'Original evidence')+'</a>').join('')+'</main></html>']]);
 const a=projectReviewedFallbacks({routes:['index.html'],read:r=>pages.get(r),write:(r,t)=>pages.set(r,t)});
 assert.equal(a.links,4);assert.equal(a.distinctOriginals,4);
 const html=pages.get('index.html');
 for(const u of urls){assert(!html.includes('href="'+u+'"'));assert(html.includes('data-qp-original-source="'+u+'"'))}
 assert(html.includes('original link unavailable'));assert(html.includes('Current')||html.includes('current'));
 assert.equal(projectLinks(html).totals.withheld,0);
 assert.equal(projectReviewedFallbacks({routes:['index.html'],read:r=>pages.get(r),write:(r,t)=>pages.set(r,t)}).links,0);
});

test('USDA historical county profiles use official same-edition routes and do not interchange counties',()=>{
 const pueblo='https://www.nass.usda.gov/Publications/AgCensus/2022/Online_Resources/County_Profiles/Colorado/cp08101.pdf';
 const elPaso='https://data.nass.usda.gov/Publications/AgCensus/2022/Online_Resources/County_Profiles/Colorado/cp08041.pdf';
 const a=policy.reviewedFallback(pueblo),b=policy.reviewedFallback(elPaso);
 assert(a.url.endsWith('/cp08101.pdf'));assert(b.url.endsWith('/cp08041.pdf'));assert.notEqual(a.url,b.url);assert.match(a.label,/Pueblo County 2022/);assert.match(b.label,/El Paso County 2022/);
 assert.equal(policy.reviewedFallback(pueblo+'?other'),null);
 const page=new Map([['index.html','<html><main><a href="'+pueblo+'">Pueblo old</a><a href="'+elPaso+'">El Paso old</a></main></html>']]);
 const r=projectReviewedFallbacks({routes:['index.html'],read:k=>page.get(k),write:(k,t)=>page.set(k,t)});
 assert.equal(r.links,2);assert.equal(r.distinctOriginals,2);
 assert(page.get('index.html').includes('data-qp-original-source="'+pueblo+'"'));assert(page.get('index.html').includes('data-qp-original-source="'+elPaso+'"'));
 assert.equal(projectReviewedFallbacks({routes:['index.html'],read:k=>page.get(k),write:(k,t)=>page.set(k,t)}).links,0);
});

 test('October 1 county consulting uses official vote, preserving original extraction',()=>{
 const old='https://civiciq.com/public-contract/pueblo-area-cog-mpo-and-tpr-co-eide-bailly-advisory-llc-consulting-2026-10-01', target='https://pueblococo.portal.civicclerk.com/event/9197/overview';
 const r=policy.reviewedFallback(old);assert.equal(r.url,target);assert.equal(r.date,'2026-12-29');assert.match(r.reason,/not a signed agreement or an actual payment/);assert.equal(policy.reviewedFallback(old+'?other'),null);
 const pages=new Map([['index.html','<html><main><a href="'+old+'">Historical extraction</a></main></html>']]);
 assert.equal(projectReviewedFallbacks({routes:['index.html'],read:k=>pages.get(k),write:(k,t)=>pages.set(k,t)}).links,1);
 assert(pages.get('index.html').includes('data-qp-original-source="'+old+'"'));assert(pages.get('index.html').includes('href="'+target+'"'));assert(!pages.get('index.html').includes('href="'+old+'"'));
 assert.equal(projectReviewedFallbacks({routes:['index.html'],read:k=>pages.get(k),write:(k,t)=>pages.set(k,t)}).links,0);
});
