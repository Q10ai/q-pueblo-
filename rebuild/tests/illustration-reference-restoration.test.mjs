import test from 'node:test';import assert from 'node:assert/strict';import {projectDocumentaryArt,documentaryPlacements} from '../../scripts/project-documentary-art.mjs';import {localArt} from '../../scripts/project-local-story-art.mjs';
test('retains existing illustrated local placements and links actual reference photos without substituting them',()=>{
 const pages=new Map();for(const x of localArt){const img='<img class="qp-story-picture qp-local-art" src="/assets/local-story-art/'+x.name+'.webp" width="640" height="800" alt="" title="AI-generated illustration inspired by '+x.landmark+'">';
 const part=x.slot==='hero'?img+'<span class="qp-art-note">AI-generated illustration inspired by '+x.landmark+'; not a documentary image or exact map.</span>':'<button data-studio-preset="water">'+img+'<span class="qp-local-art-note">Illustrative, not actual dam geometry</span></button>';
 pages.set(x.route,(pages.get(x.route)||'')+part);}
 for(const [route,html] of pages)pages.set(route,'<main>'+html+'</main>');
 pages.set('v2/research/council-dec28-2026.html','<main><div class="qp-story-hero"><img class="qp-story-picture" src="/assets/subject-icons/government.webp" alt=""><span class="qp-art-note">Concept illustration</span></div><figure><img src="/assets/story-tiles/qp-refresh-governance.webp" alt="Illustration of Pueblo civic buildings" width="640" loading="lazy"><figcaption>Illustration, not a photograph of the meeting.</figcaption></figure><p>Prior original report text stays intact.</p></main>');
 const receipt=projectDocumentaryArt({read:p=>pages.get(p),write:(p,v)=>pages.set(p,v)});
 assert.equal(receipt.length,8);const register=JSON.parse(pages.get('v2/research/documentary-local-art-receipt.v1.json'));assert.equal(register.schema,'qp.local-documentary-art.v2');
 for(const x of receipt){const html=pages.get(x.route);assert(html.includes('src="'+x.display+'"'));assert(!html.includes('src="'+x.previousPhoto+'"'));assert(html.includes('href="'+x.referenceSource+'"'));assert.equal(x.displayType,'illustration');}
 assert(pages.get('v2/kos/governance.html').includes('Pueblo_County_Courthouse_by_David_Shankbone.jpg'));
 assert(pages.get('v2/kos/governance.html').includes('different location'));
 const council=pages.get('v2/research/council-dec28-2026.html');assert.equal(council.split('src="/assets/story-tiles/qp-refresh-governance.webp"').length,2);assert(council.includes('Prior original report text stays intact.'));
 assert(pages.get('v2/maps.html').includes('not dam geometry or a flood prediction'));
});
