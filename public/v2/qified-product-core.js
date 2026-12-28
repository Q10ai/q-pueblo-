/* Public browser-only product projection. Not private Q Core execution. */
(function(root){
 'use strict';
 const clean=(s,max=1600)=>String(s||'').replace(/\s+/g,' ').trim().slice(0,max);
 const safe=s=>{if(typeof window!=='undefined'&&window.QPLinkPolicy?.classify(s).status==='block')return false;try{const u=new URL(s,'https://qpueblo.pages.dev');return u.protocol==='https:'&&!u.username&&!u.password&&!/^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(u.hostname)&&!/\.(local|internal)$/.test(u.hostname)&&![...u.searchParams.keys()].some(k=>/^(token|key|api_key|secret|password|signature|sig|access_token)$/i.test(k));}catch{return false;}};
 const link=s=>safe(s)?new URL(s,'https://qpueblo.pages.dev').href:'';

 // Exact public register identity, not a fuzzy association or a new verification.
 function recordContext(doc,{historical=null,graph=null,subjects=null}={}){
  const id=String(doc?.id||'');
  const rows=(xs)=>Array.isArray(xs)?xs:[];
  const source=(url,title)=>typeof url==='string'&&/^https:\/\//i.test(url)&&link(url)?[{url,title}]:[];
  if(id.startsWith('historical:')){
   const r=rows(historical?.issues).find(x=>x.id===id.slice(11));if(!r)return null;
   return {id,kind:'Historical issue scope',summary:'The earlier research register identifies '+clean(r.title,350)+' as a topic for investigation. It does not establish a current finding.',details:[['Area',r.category],['Research domain',r.domain],['Last recorded review',r.lastReviewed],['Family and child impact boundary',r.childImpact]],sources:rows(r.availableSourceUrls).flatMap(u=>source(u,'Mapped original source lead')),gap:'A fresh source check is required before treating this historical topic as a current finding.'};
  }
  if(id.startsWith('connected:')){
   const r=rows(graph?.issues).find(x=>x.id===id.slice(10));if(!r)return null;
   const entities=new Map(rows(graph.entities).map(e=>[e.id,e.name]));
   const associations=rows(r.edges).filter(e=>entities.has(e.entity_id)).map(e=>entities.get(e.entity_id)+' — '+(e.role||'Role not verified'));
   return {id,kind:'Connected research issue',summary:'The connected public index records '+clean(r.title,350)+' as a research lead. The index is not a finding of wrongdoing or a determination of authority.',details:[['Area',r.category],['Recorded state',r.state],['Original source date',r.source_date],['Associated organizations (not proof of responsibility)',associations.join('; ')]],sources:source(r.source_url,'Named original public source lead'),gap:r.needed||'Current verification is open.'};
  }
  if(id.startsWith('entity:')){
   const r=rows(graph?.entities).find(x=>x.id===id.slice(7));if(!r)return null;
   const issues=rows(graph.issues).filter(i=>rows(i.edges).some(e=>e.entity_id===r.id)).map(i=>i.title);
   return {id,kind:'Organization or stakeholder label',summary:'The published register identifies '+clean(r.name,350)+' as an organization or stakeholder label. This does not establish current officeholders or legal authority.',details:[['Type',r.kind],['Identity status',r.identity_state],['Indexed related issues (not proof of control)',issues.join('; ')]],sources:source(r.source_url,'Organization source lead'),gap:'Verify the legal identity, current roles and authority for the specific decision.'};
  }
  if(id.startsWith('subject:')){
   const r=rows(subjects?.subjects).find(x=>x.slug===id.slice(8));if(!r)return null;
   return {id,kind:'Educational subject guide',summary:r.overview,details:[['Scope',r.description],['Connected subject guides',rows(r.related).join(', ')]],sources:[],gap:'Specific current claims require original dated sources.'};
  }
  return null;
 }
 function build({kind,question,doc=null,featured=null,record=null,paper=null,related=[],asOf='',comparisonPlace='',sourceLeads=[],moment=null,relatedPapers=[],extension=null}){
  const ctx=record&&record.id===doc?.id?record:null;
  if(featured?.id!==doc?.id)featured=null;

  const q=clean(question,180);
  if(!q)return {state:'QUESTION_REQUIRED',text:''};
  const kinds={mini:'mini-report',brief:'research brief',prompt:'research prompt',learn:'learning guide',prepare:'preparation guide',options:'options comparison',paper:'complete research paper',update:'dated update brief'};
  if(!Object.prototype.hasOwnProperty.call(kinds,kind))return {state:'PRODUCT_KIND_REQUIRED',text:''};
  if(kind==='paper'){
   if(!paper||paper.id!==doc?.id||typeof paper.text!=='string'||!paper.abstract)return {state:'EVIDENCE_GAP',text:'No authored full research paper is matched to this question in this edition. No report was fabricated.'};
   return {state:'AUTHORED_PAPER',text:paper.text};
  }
  const lines=['Q Pueblo / Q10ASI — Qified '+kinds[kind],'Question: '+q];
  // Dated, relevant update records are supplied by the browser-local UTM reader.
  // A matched delta is not a live verification or independent corroboration.
  const momentRows=moment?.schema==='qp.kos.update-to-moment.v1'&&/^\d{4}-\d{2}-\d{2}$/.test(moment.edition||'')&&Array.isArray(moment.updates)
   ?moment.updates.filter(r=>/^[a-z0-9-]+$/.test(r.id||'')&&typeof r.change==='string'&&typeof r.unknown==='string').slice(0,4):[];
  function appendMoment(){
   if(!momentRows.length)return;
   lines.push('UPDATE TO THE MOMENT — recorded source check '+moment.edition+' (Mountain Time). These are dated changes, not live verification. The original research remains intact.');
   for(const r of momentRows){
    lines.push(clean(r.title,250)+' | Evidence state: '+clean(r.state,120),
     'Recorded change: '+clean(r.change,1800),'Still unknown: '+clean(r.unknown,1800),
     'Responsible institution: '+clean(r.authority,250),'Q Pueblo research scope (not completed by this product): '+clean(r.leap,1200),
     'Recheck target: '+clean(r.reviewDue,40)+(asOf&&asOf>=r.reviewDue?' — due; do not assume current.':' — target only, not a completed check.'));
    const refs=(Array.isArray(r.sourceIds)?r.sourceIds:[]).map(id=>moment.sources?.[id]).filter(s=>s&&link(s.url));
    if(refs.length)lines.push('Dated source references:\n'+refs.map(s=>'- '+clean(s.publisher,200)+' ('+clean(s.type,100)+') — '+link(s.url)).join('\n'));
    lines.push('Read this update: https://qpueblo.pages.dev/v2/kos/kos.html#'+(/^delta-[a-z0-9-]+$/.test(r.anchor||'')?r.anchor:'delta-'+r.id));
   }
  }
  if(kind==='update'){
   if(!momentRows.length){
    if(!paper&&!featured?.publicAnswer)return {state:'EVIDENCE_GAP',text:'No relevant dated UTM record or substantive published baseline was matched. This does not establish that nothing has changed.'};
    const base=build({kind:'brief',question,doc,featured,record,paper,related,relatedPapers,asOf,comparisonPlace,sourceLeads,moment:null});
    return {state:'DATED_BASELINE_ONLY',text:'LATEST AVAILABLE RESEARCH BASELINE — no topic-specific change is recorded'+(moment?.edition?' in the '+moment.edition+' update ledger':'')+'. This is not a live check and does not establish that nothing has changed.\n\n'+base.text};
   }
   appendMoment();
   lines.push('Product state: recorded update brief; no new live research, automated decision, or publication.');
   return {state:'DATED_UPDATE_BRIEF',text:lines.join('\n\n')};
  }
  const choices=(items,max=8)=>Array.isArray(items)?items.filter(x=>typeof x==='string'&&x.trim()).slice(0,max):[];
  const bullets=(title,items,max=8)=>{const list=choices(items,max);if(list.length)lines.push(title+':\n'+list.map(x=>'- '+clean(x,1200)).join('\n'));};
  const options=Array.isArray(featured?.leap?.possiblePaths)?featured.leap.possiblePaths.slice(0,6):[];
  const hasOptions=options.length>0;
  if(kind==='prompt'){
   lines.push('Task: Start with the best supported direct answer. Explain the topic in everyday language, with regional and household context where relevant.','Use original dated sources. Distinguish facts, proposals, allegations, interpretations and unknowns. Do not invent sources or claim to execute tools you cannot access.','Include relevant history (Legacy Learning), connected entities, costs and consequences, comparable examples, practical alternatives and uncertainties only where evidence supports them. Preserve human decision authority.');
   if(doc&&link(doc.url))lines.push('Starting reading: '+clean(doc.title,300)+' — '+link(doc.url));
   if(comparisonPlace)lines.push('Comparison preference: '+clean(comparisonPlace,100)+'. Find real comparable evidence; do not assume similarity.');
   if(ctx)for(const s of ctx.sources||[])if(link(s.url))lines.push('Original source lead: '+clean(s.title,300)+' — '+link(s.url));
   if(featured)for(const s of featured.sources||[])if(link(s.url))lines.push('Original source lead: '+clean(s.title,300)+' — '+link(s.url));
   appendMoment();
   lines.push('Return a source-linked answer or report, not merely a list of searches. If evidence is incomplete, explain the precise gap.');
   return {state:'PORTABLE_PROMPT',text:lines.join('\n\n')};
  }
  if(!doc){lines.push('Evidence gap: no matching published baseline reading was found. No factual report was generated. Q Pueblo retains responsibility for the missing investigation; live research is not enabled.');appendMoment();return {state:'EVIDENCE_GAP',text:lines.join('\n\n')};}
  lines.push('Published reading: '+clean(doc.title,300),'Edition: '+clean(doc.edition||featured?.asOf||'Not recorded',80)+' | '+clean(doc.status||featured?.stateLabel||'Prior reading; review status not established',300));
  if(paper?.id===doc.id&&typeof paper.abstract==='string'){
   lines.push('Findings from the authored research: '+paper.abstract);
   if(paper.sourceReviewDate&&paper.readerOptions&&paper.sourceReviewLimits){
    lines.push('Dated source review: '+clean(paper.sourceReviewDate,40)+' — not a new live check.',
     'What you can do and alternatives: '+paper.readerOptions,'What is still unknown: '+paper.sourceReviewLimits);
    const reviewed=(paper.sources||[]).filter(s=>s&&link(s.url));
    if(reviewed.length)lines.push('Reviewed and retained original sources (see evidence limits):\n'+reviewed.map(s=>'- '+clean(s.title,300)+' — '+link(s.url)).join('\n'));
   }
   lines.push('Complete research paper: '+link(paper.url),'Download: '+link(paper.download));
   if(['mini','brief','learn','prepare','options'].includes(kind))lines.push('Complete available authored content:\n'+paper.text);
  }else if(featured?.id===doc.id&&featured.publicAnswer){
   const a=featured.publicAnswer;
   lines.push('Answer: '+clean(a.answer),'Why it matters: '+clean(a.impact));
   if(a.facts?.length)lines.push('What the published reading establishes:\n'+a.facts.map(x=>'- '+clean(x)).join('\n'));
   if(featured.timeline)lines.push('Historical context: '+clean(featured.timeline));
   if(featured.whoDecides)lines.push('Decision authority: '+clean(featured.whoDecides));
   if((kind==='brief'||kind==='options')&&hasOptions){
    lines.push('Options in the published analysis (not predictions or adopted actions):\n'+options.map(x=>'- '+clean(x.title)+': '+clean(x.mechanism)+' | Benefit: '+clean(x.potentialBenefit)+' | Downside: '+clean(x.potentialDownside)+' | Risk: '+clean(x.risk)+' | Evidence needed: '+clean(x.needs)+' | Decision authority: '+clean(x.decisionAuthority)+' | Source limit: '+clean(x.sourceBound)).join('\n'));
   }
   if(kind==='learn'){
    if(featured.learning?.historic)lines.push('Historical learning: '+clean(featured.learning.historic));
    bullets('Try these learning exercises',featured.learning?.exercises);
    bullets('Q Pueblo evidence gaps (not resident assignments)',featured.learning?.verification);
   }
   if(kind==='prepare'){
    for(const [label,value] of [['Recorded effective date',featured.effectiveAt],['Recorded decision date',featured.decisionAt],['Scheduled review date',featured.reviewDue]])if(typeof value==='string'&&value.trim())lines.push(label+' (check for changes): '+clean(value,200));
    bullets('Q Pueblo follow-up scope',featured.follow);
    bullets('Risks to consider',featured.risks);
    bullets('Q Pueblo outstanding evidence',featured.leap?.nextVerification);
   }
   if(a.unknown)lines.push('Unresolved questions: '+clean(a.unknown));
   const sources=(featured.sources||[]).filter(s=>link(s.url));if(sources.length)lines.push('Original source links from this edition:\n'+sources.map(s=>'- '+clean(s.title,300)+' — '+link(s.url)).join('\n'));
  }else if(ctx){
   lines.push(ctx.kind+': '+clean(ctx.summary,2000));
   for(const [label,value] of ctx.details||[])if(value)lines.push(label+': '+clean(value,kind==='brief'?2200:850));
   if(ctx.sources.length)lines.push('Mapped original public source leads (not newly checked):\n'+ctx.sources.map(s=>'- '+clean(s.title,300)+' — '+link(s.url)).join('\n'));
   else lines.push('No directly mapped original source in this record; this does not prove no source exists.');
   if(ctx.gap)lines.push('Verification gap: '+clean(ctx.gap));
  }else{
   lines.push('Available earlier indexed reading. No authored finding has been mapped to this entry. Raw index text is not a research answer.');
   lines.push('Evidence gap: the local index alone does not establish a newly verified answer to this exact question. The original reading and its evidence status remain available.');
  }
  if(kind==='learn'&&!paper){
   lines.push('Learning context: facts, interpretation and unknowns have different evidence status. The cited records and dated findings accompany this answer. Optional practice is separate.');
  }
  if(kind==='prepare'&&!paper){
   lines.push('Preparation findings: the dated decision status, effective date and responsible institution are provided where available. A missing item remains Q Pueblo’s evidence gap. Personal next steps are optional and depend on current official guidance.');
   if(!featured)lines.push('This reading does not establish a current decision or deadline. Confirm with the responsible institution before acting.');
  }
  if(kind==='options'&&!hasOptions&&!paper){
   lines.push('Comparison gap: the matched published reading does not contain structured, source-linked alternatives. No options or rankings have been invented. Q Pueblo has not established a complete comparison of authority, cost, benefit, downside, dependency and supporting evidence.');
  }
  if(extension&&typeof extension==='object'){
   for(const [label,items] of [['References',extension.refs],['Entities and earlier role associations',extension.entities],['Connected issue crosswalk',extension.crosswalk],['Extensions of information',extension.related],['Resources',extension.resources]]){
    if(!Array.isArray(items)||!items.length)continue;
    const rows=items.filter(x=>x&&link(x.url)).slice(0,18).map(x=>'- '+clean(x.title||x.name,350)+' — '+link(x.url)+(x.role?' | '+clean(x.role,350):'')+(x.state?' | '+clean(x.state,350):'')+(x.abstract?' | '+clean(x.abstract,1800):''));
    if(rows.length)lines.push(label+':\n'+rows.join('\n'));
   }
  }
  if(relatedPapers.length){lines.push('Connected findings:');for(const p of relatedPapers.slice(0,4))if(typeof p.abstract==='string'&&link(p.url))lines.push(clean(p.title,300)+'\n'+p.abstract+'\n'+link(p.url));}
  if(link(doc.url))lines.push('Read the complete published entry: '+link(doc.url));
  if(['brief','learn','prepare','options'].includes(kind)&&related.length)lines.push('Related readings (relevance is not independent corroboration):\n'+related.filter(d=>link(d.url)).slice(0,12).map(d=>'- '+clean(d.title,250)+' — '+link(d.url)).join('\n'));
  if(['brief','learn','prepare','options'].includes(kind)&&sourceLeads.length)lines.push('Additional discovery leads (not proof of this claim):\n'+sourceLeads.filter(s=>link(s.url)).slice(0,7).map(s=>'- '+clean(s.title,250)+' — '+link(s.url)).join('\n'));
  if(comparisonPlace)lines.push('Requested comparative scope: '+clean(comparisonPlace,100)+'. No new comparative research was executed in this local product.');
  appendMoment();
  lines.push('Product state: provisional browser-assembled reading product. No new source verification, private Q Core execution, external model call, or public publication.');
  return {state:'PROVISIONAL_LOCAL_PRODUCT',text:lines.join('\n\n')};
 }
 const api=Object.freeze({build,recordContext});
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.QPQifiedProduct=api;
})(typeof window==='undefined'?globalThis:window);
