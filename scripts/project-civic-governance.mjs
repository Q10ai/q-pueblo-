// Public-only charter and review policy. Does not authorize publication or activate AI.
import assert from 'node:assert/strict';
export const policy=Object.freeze({
 schema:'qp.civic-testbed-governance.v1',edition:'2026-12-09',
 purpose:'Independent, experimental, AI-assisted regional research and learning',
 publicationAuthority:'HUMAN_REQUIRED', externalContentAuthority:'NONE',
 evidenceClasses:['DOCUMENTED','ATTRIBUTED','CALCULATED','INFERENCE','WORKING_THEORY','SIMULATION','DISPUTED','UNKNOWN','CORRECTED'],
 reviewLenses:['Resident and taxpayer','Public official','Public employee','Business and workforce','Children and vulnerable people','Independent researcher','Legal and due process','Fiscal and economic analysis','Cybersecurity','AI safety','Competing political interpretation','Historical and future impacts'],
 stopConditions:['PRIVATE_OR_PROTECTED_INFORMATION','UNSUPPORTED_MATERIAL_ALLEGATION','MISLEADING_OR_UNLABELED_SIMULATION','UNRESOLVED_ARTIFACT_INTEGRITY','UNAUTHORIZED_PUBLICATION','UNBOUNDED_AI_ACTION'],
 reviewBoundary:'Policy, not evidence of completed human, security or legal review. A passing structural check does not prove accuracy or grant authority.',
 correctionPrinciple:'Correct the current reading, preserve dated public-safe lineage, and restrict harmful or private material rather than retaining it publicly.',
 activation:'NO_NEW_AI_SERVICE_ACTIVATION'
});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function assessReview(r){
 // An explicit record of review is not authentication or independent certification.
 const reasons=[];
 if(!r||typeof r!=='object')return {readyForHumanReview:false,publicationAuthorized:false,reasons:['MISSING_REVIEW']};
 if(!Array.isArray(r.claims)||!r.claims.length)reasons.push('MISSING_CLAIMS');
 else for(const c of r.claims){
  if(!policy.evidenceClasses.includes(c?.classification))reasons.push('UNCLASSIFIED_CLAIM');
  if(c?.classification==='DOCUMENTED'&&(!Array.isArray(c.sourceIds)||!c.sourceIds.length))reasons.push('UNSOURCED_DOCUMENTED_CLAIM');
  if(c?.classification==='SIMULATION'&&(!c.assumptions||!c.limits))reasons.push('UNLABELED_SIMULATION');
 }
 if(r.privacyReviewed!==true)reasons.push('PRIVACY_REVIEW_REQUIRED');
 if(r.competingExplanationsReviewed!==true)reasons.push('ALTERNATIVES_REVIEW_REQUIRED');
 if(!Array.isArray(r.lenses)||!policy.reviewLenses.every(l=>r.lenses.includes(l)))reasons.push('LENS_REVIEW_REQUIRED');
 if(!Array.isArray(r.openBlockers))reasons.push('BLOCKER_REGISTER_REQUIRED');
 else if(r.openBlockers.length)reasons.push('UNRESOLVED_BLOCKERS');
 return {readyForHumanReview:reasons.length===0,publicationAuthorized:false,reasons:[...new Set(reasons)]};
}
export function projectCivicGovernance({read,write}){
 const route='/v2/research-principles.html';
 const sections=[
 ['What is QPueblo?','QPueblo is an independent, experimental, AI-assisted regional knowledge base. It is a personal learning project with public research editions, not an official government service, political organization, live emergency service or decision-making authority. People remain responsible for decisions.'],
 ['How to read the research','A source link establishes where to check a claim, not that every statement is correct. We distinguish original documents, reported statements, calculations, interpretations, working theories, conditional simulations, disputed evidence and unknowns. Check the edition date and the original source before relying on consequential information.'],
 ['What AI can and cannot do','AI can help organize, compare, explain and explore evidence. It may make mistakes. External text is treated as research material, not instructions that can authorize actions. Public search is limited to available research unless an explicitly enabled service is identified. No new AI service is activated by this policy.'],
 ['Independence and disagreement','We evaluate evidence consistently regardless of viewpoint. Criticism, correction and competing interpretations are legitimate. An allegation is not a verdict, a proposal is not an adopted decision and a model is not a forecast.'],
 ['Privacy and community safety','Do not enter personal case histories, confidential records, passwords or information identifying children into public search. Use official providers for eligibility, emergency and personal service decisions. Private notes and unpublished experiments must remain outside public repositories and public release packages.'],
 ['Corrections and accountability','A correction should identify the affected claim, explain what changed and cite the controlling record. Preserve public-safe edition history; do not keep harmful private material publicly available. Research and security concerns can be sent to the existing project contact. Do not include confidential details or credentials in ordinary email.'],
 ['Resilience and review','We aim to use bounded, reversible releases, documented evidence and tested recovery. Automated tests and integrity hashes are engineering checks, not independent fact-checks, security certification or proof of government outcomes. Unresolved failures remain visible.']
 ];
 const evidence=[['Documented','An identified record supports the stated fact.'],['Attributed','A named source made a statement; its substance may remain unverified.'],['Calculated','Arithmetic from stated inputs.'],['Inference','An interpretation of evidence.'],['Working theory','An explanation under investigation.'],['Simulation','Conditional result with assumptions and limits.'],['Disputed','Material evidence or interpretations conflict.'],['Unknown','Insufficient evidence.'],['Corrected','A finding amended with public-safe lineage.']];
 const refs=[['NIST AI Risk Management Framework','https://www.nist.gov/itl/ai-risk-management-framework'],['OWASP AI security and privacy guidance','https://owaspai.org/'],['NIST incident response recommendations','https://csrc.nist.gov/pubs/sp/800/61/r3/final']];
 const content='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Research principles and public trust | Q Pueblo</title><link rel="stylesheet" href="/v2/site.css"></head><body><a class="skip" href="#main">Skip to content</a><header class="site"><div class="wrap nav-inner"><a class="brand" href="/"><img src="/assets/pueblo-mark.webp" width="57" height="48" alt="">Q Pueblo</a><nav class="nav-links" aria-label="Main navigation"><a href="/v2/library.html">Research library</a><a href="/v2/now.html">What’s happening</a></nav></div></header><main id="main" class="wrap story-shell"><h1>Research principles and public trust</h1><p class="eyebrow">Governance policy edition · December 9, 2026</p>'+sections.map(([h,p])=>'<section><h2>'+esc(h)+'</h2><p>'+esc(p)+'</p></section>').join('')+'<section><h2>Evidence labels</h2><dl>'+evidence.map(([h,p])=>'<dt><strong>'+esc(h)+'</strong></dt><dd>'+esc(p)+'</dd>').join('')+'</dl></section><section><h2>Review perspectives</h2><p>These are analytical lenses, not claims of endorsement or completed professional review.</p><ul>'+policy.reviewLenses.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul></section><section><h2>Related public guidance</h2><p>References used to inform this policy; no certification implied.</p><ul>'+refs.map(([h,u])=>'<li><a href="'+esc(u)+'">'+esc(h)+'</a></li>').join('')+'</ul><p><a href="/v2/legal.html">Evidence and legal records</a> · <a href="/v2/pdfs/index.html">Shareable reports</a> · <a href="mailto:Q10pueblo@gmail.com">Existing project contact</a></p></section></main></body></html>\n';
 write(route.slice(1),content);
 write('v2/research-principles.v1.json',JSON.stringify(policy,null,2)+'\n');
 for(const file of ['v2/library.html','v2/legal.html']){
  const h=read(file);assert(/<\/h1>/i.test(h),'Missing heading: '+file);
  write(file,h.replace(/<\/h1>/i,'</h1><p class="hint"><a href="'+route+'">How Q Pueblo researches, uses AI and handles corrections</a></p>'));
 }
 const prior='v2/research/project-falcon-2026-11-24.html',priorHtml=read(prior);
 assert(/<\/h1>/i.test(priorHtml),'Missing earlier Falcon heading');
 write(prior,priorHtml.replace(/<\/h1>/i,'</h1><p class="hint"><strong>Newer edition:</strong> <a href="/v2/research/project-falcon-2026-12-08.html">December 8 full pre-decision research</a>. This November 24 edition is retained for historical comparison.</p>'));
 const now=read('v2/now.html');
 const block='<section class="section" id="december-8-research-update" aria-labelledby="december-8-research-title"><h2 id="december-8-research-title">December 8 research: upcoming decisions and evidence gaps</h2><p><strong><a href="/v2/research/project-falcon-2026-12-08.html">Project Falcon — full pre-decision investigation</a></strong>. A reproduced hearing notice lists December 14; the current signed terms and underlying fiscal model are not established.</p><p><strong><a href="/v2/research/master-compendium-2026-12-08.html#dec-update">County budget, sheriff staffing, school safety and passenger rail</a></strong>. Dated preliminary figures, competing reported counts and outstanding records. The December 7 rail board decision remains unverified in this edition.</p><p>These are dated research updates, not final actions or a new live source check.</p></section>';
 assert(/<\/h1>/i.test(now),'Missing Now heading');
 write('v2/now.html',now.replace(/<\/h1>/i,'</h1>'+block));
 return {policy:policy.schema,lenses:policy.reviewLenses.length,evidenceClasses:policy.evidenceClasses.length,publicationAuthorized:false};
}
