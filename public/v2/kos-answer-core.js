/* KOS answer-first search projection.
 * Truth boundary: an existing dated reading is evidence that a reading EXISTS,
 * not proof that its statements were independently reverified today.
 * No AI calls, live retrieval, fake findings or automatic publication.
 */
(function(root){
 'use strict';
 const safePath=s=>typeof s==='string'&&/^\/v2\/[a-zA-Z0-9/_.,?=&#%+-]+$/.test(s)&&!s.includes('..');
 const short=s=>String(s||'').replace(/\s+/g,' ').trim().slice(0,700);
 function assemble({query,result,asOf}){
  const q=short(query).slice(0,180);
  const matches=Array.isArray(result?.hits)?result.hits.filter(x=>x&&x.doc&&safePath(x.doc.url)):[];
  const picked=matches.find(x=>(x.doc.collections||[]).some(y=>['current','curated','subjects','living'].includes(y))&&
    /\/v2\/read\/(?:issue|subject)-[a-z0-9-]+\.html$/.test(x.doc.url))||matches[0];
  const leads=matches.filter(x=>x!==picked).slice(0,4).map(x=>({
   title:short(x.doc.title),url:x.doc.url,
   collection:(x.doc.collections||[]).join(', ')
  }));
  if(!q)return {
   state:'QUESTION_REQUIRED',title:'Ask KOS a question',
   summary:'Search the existing public readings and connected source directories. Start with a subject, agency, issue or question.',
   report:null,leads:[],sourceStatus:'NOT_SEARCHED',asOf:String(asOf||'')
  };
  if(!picked)return {
   state:'EVIDENCE_GAP',title:'No existing report matched closely enough',
   summary:'This search did not locate a matching reading in the current local index. It does not establish that no public information or original record exists.',
   report:null,leads:[],sourceStatus:'NOT_RECHECKED',asOf:String(asOf||'')
  };
  const d=picked.doc;
  const report={
   title:short(d.title),url:d.url,
   edition:d.edition??null,editionMeaning:short(d.editionMeaning||'Document edition'),
   status:short(d.status||'Review state not supplied'),
   excerpt:short(d.text).slice(0,430),
   collection:(d.collections||[]).join(', ')
  };
  const reading=/^\/v2\/read\/(?:issue|subject)-/.test(d.url);
  return {
   state:reading?'EXISTING_READING':'INDEX_REFERENCE',
   title:reading?'Closest existing research reading':'Relevant public record located',
   summary:reading
    ?'The linked reading contains prior work on this question. Its date and source status are shown below; KOS has not independently rechecked its claims or generated a new answer.'
    :'A matching public record or index entry was found, but it is not a newly generated or independently verified answer.',
   report,leads,sourceStatus:'PREVIOUSLY_INDEXED_NOT_LIVE_VERIFIED',
   asOf:String(asOf||'')
  };
 }
 const api=Object.freeze({assemble});
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.QPKOSAnswer=api;
})(typeof window==='undefined'?globalThis:window);
