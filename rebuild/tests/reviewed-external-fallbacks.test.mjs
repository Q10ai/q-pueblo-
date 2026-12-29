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
