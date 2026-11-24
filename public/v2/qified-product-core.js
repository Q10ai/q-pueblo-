/* Public browser-only product projection. Not private Q Core execution. */
(function(root){
 'use strict';
 const clean=(s,max=1600)=>String(s||'').replace(/\s+/g,' ').trim().slice(0,max);
 const safe=s=>{try{const u=new URL(s,'https://qpueblo.pages.dev');return u.protocol==='https:'&&!u.username&&!u.password&&!/^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(u.hostname)&&!/\.(local|internal)$/.test(u.hostname)&&![...u.searchParams.keys()].some(k=>/^(token|key|api_key|secret|password|signature|sig|access_token)$/i.test(k));}catch{return false;}};
 const link=s=>safe(s)?new URL(s,'https://qpueblo.pages.dev').href:'';
 function build({kind,question,doc=null,featured=null,related=[],asOf=''}){
  const q=clean(question,180);
  if(!q)return {state:'QUESTION_REQUIRED',text:''};
  const lines=['Q Pueblo / Q10ASI — Qified '+({mini:'mini-report',brief:'research brief',prompt:'research prompt'}[kind]||'product'),'Question: '+q];
  if(kind==='prompt'){
   lines.push('Task: Start with the best supported direct answer. Explain the topic in everyday language, with regional and household context where relevant.','Use original dated sources. Distinguish facts, proposals, allegations, interpretations and unknowns. Do not invent sources or claim to execute tools you cannot access.','Include relevant history (Legacy Learning), connected entities, costs and consequences, comparable examples, practical alternatives and uncertainties only where evidence supports them. Preserve human decision authority.');
   if(doc&&link(doc.url))lines.push('Starting reading: '+clean(doc.title,300)+' — '+link(doc.url));
   if(featured)for(const s of featured.sources||[])if(link(s.url))lines.push('Original source lead: '+clean(s.title,300)+' — '+link(s.url));
   lines.push('Return a source-linked answer or report, not merely a list of searches. If evidence is incomplete, explain the precise gap.');
   return {state:'PORTABLE_PROMPT',text:lines.join('\n\n')};
  }
  if(!doc){lines.push('Evidence gap: no matching published reading was found. No factual report was generated. A more specific question or a personalized research request may help.');return {state:'EVIDENCE_GAP',text:lines.join('\n\n')};}
  lines.push('Published reading: '+clean(doc.title,300),'Edition: '+clean(doc.edition||featured?.asOf||asOf||'Not recorded',80)+' | '+clean(doc.status||featured?.stateLabel||'Prior reading; review status not established',300));
  if(featured?.id===doc.id&&featured.publicAnswer){
   const a=featured.publicAnswer;
   lines.push('Answer: '+clean(a.answer),'Why it matters: '+clean(a.impact));
   if(a.facts?.length)lines.push('What the published reading establishes:\n'+a.facts.map(x=>'- '+clean(x)).join('\n'));
   if(featured.timeline)lines.push('Historical context: '+clean(featured.timeline));
   if(featured.whoDecides)lines.push('Decision authority: '+clean(featured.whoDecides));
   if(kind==='brief'&&featured.leap?.possiblePaths?.length)lines.push('Options in the published analysis (not predictions):\n'+featured.leap.possiblePaths.map(x=>'- '+clean(x.title)+': '+clean(x.mechanism)+' | Benefit: '+clean(x.potentialBenefit)+' | Downside: '+clean(x.potentialDownside)+' | Risk: '+clean(x.risk)).join('\n'));
   if(a.unknown)lines.push('Unresolved questions: '+clean(a.unknown));
   const sources=(featured.sources||[]).filter(s=>link(s.url));if(sources.length)lines.push('Original source links from this edition:\n'+sources.map(s=>'- '+clean(s.title,300)+' — '+link(s.url)).join('\n'));
  }else{
   lines.push('Available earlier reading or index excerpt (not a newly verified answer): '+clean(doc.text,kind==='brief'?3500:850));
   lines.push('Evidence gap: the local index alone does not establish a newly verified answer to this exact question. The original reading and its evidence status remain available.');
  }
  if(link(doc.url))lines.push('Read the complete published entry: '+link(doc.url));
  if(kind==='brief'&&related.length)lines.push('Related readings (relevance is not independent corroboration):\n'+related.filter(d=>link(d.url)).slice(0,12).map(d=>'- '+clean(d.title,250)+' — '+link(d.url)).join('\n'));
  lines.push('Product state: provisional browser-assembled reading product. No new source verification, private Q Core execution, external model call, or public publication.');
  return {state:'PROVISIONAL_LOCAL_PRODUCT',text:lines.join('\n\n')};
 }
 const api=Object.freeze({build});
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.QPQifiedProduct=api;
})(typeof window==='undefined'?globalThis:window);
