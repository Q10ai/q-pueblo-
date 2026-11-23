// Ask Q Pueblo: optional governed paper rendering from an independently configured
// source-checking service. No dynamic HTML injection, keys, publication or
// background provider activity. All claims are provisional until human reviewed.
'use strict';
(()=>{
 const button=document.getElementById('ask-kos-paper');
 const consent=document.getElementById('ask-kos-paper-consent');
 const status=document.getElementById('ask-kos-paper-status');
 const out=document.getElementById('ask-kos-paper-output');
 const query=document.getElementById('ask-kos-query');
 const compare=document.getElementById('ask-kos-compare');
 if(!button||!status||!out||!query)return;
 const text=(name,value)=>{const x=document.createElement(name);x.textContent=String(value||'');return x;};
 const link=(url,label)=>{
  const a=text('a',label);a.href=url;a.rel='noopener noreferrer external';return a;
 };
 button.addEventListener('click',async()=>{
  out.replaceChildren();
  const question=query.value.trim().slice(0,180);
  if(question.length<3){status.textContent='Enter a question before requesting a sourced paper.';return;}
  if(!consent.checked){status.textContent='Explicit research-service consent is required. No request was sent.';return;}
  button.disabled=true;
  status.textContent='Requesting a source-linked provisional paper from the configured KOS service…';
  try{
   const resp=await fetch('/api/kos/paper',{method:'POST',credentials:'omit',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({question,comparativePlace:compare.value.slice(0,100),consent:true})});
   if(!resp.ok){
    status.textContent=resp.status===503
     ?'The governed KOS report service is not configured. Existing research remains available above.'
     :resp.status===422?'The source checking service could not provide a qualified sourced report. No paper was shown.'
     :'A sourced report is currently unavailable (HTTP '+resp.status+'). No paper was invented.';
    return;
   }
   const result=await resp.json();
   if(result.schema!=='qp.kos.provisional-report-response.v1'||result.publicPublished!==false||
      result.verifiedByQpueblo!==false||result.humanReviewRequired!==true||
      !Array.isArray(result.paper?.sources)||!Array.isArray(result.paper?.sections))
    throw Error('Untrusted report response');
   const paper=result.paper,allowed=new Map();
   for(const source of paper.sources){
    if(!window.QPKOSResearch?.safeUri(source.url))throw Error('Unsafe report source');
    allowed.set(source.id,source);
   }
   const heading=text('h3',paper.title);out.append(heading);
   out.append(text('p','Edition '+paper.asOf+' · Provisional research · Upstream-reported source checks, not independently certified by Q Pueblo.'));
   for(const section of paper.sections){
    const box=document.createElement('section');box.append(text('h4',section.heading));
    for(const para of section.paragraphs){
     const p=text('p',para.text),citation=text('span',' Sources: ');
     for(const [i,id] of para.sourceIds.entries()){
      const src=allowed.get(id);
      if(!src)throw Error('Unresolved paragraph source reference');
      if(i)citation.append(document.createTextNode(', '));
      citation.append(link(src.url,id));
     }
     p.append(citation);box.append(p);
    }out.append(box);
   }
   const refs=text('h4','Original source URLs returned by the research service');
   const list=document.createElement('ol');
   for(const src of allowed.values()){
    const li=document.createElement('li');
    li.append(link(src.url,src.title),text('span',' · Source check reported '+src.checkedAt));
    list.append(li);
   }
   out.append(refs,list);
   out.append(text('p','No automatic public release or real-world action is authorized. Independent human verification remains necessary.'));
   status.textContent='Provisional source-linked research paper received. It has not been published or independently certified.';
  }catch{
   out.replaceChildren();
   status.textContent='The service response could not be validated or displayed; no unqualified paper was accepted.';
  }finally{button.disabled=false;}
 });
})();
