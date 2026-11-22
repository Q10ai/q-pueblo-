/* Bounded, offline search over explicitly published records. No network or user state. */
(function(scope){
 'use strict';
 const normalize=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const filler=new Set('a an are can could do does for from how i in is it my of on our the their to we what when where which who why will with you'.split(' '));
 const synonyms=[['electric','electricity','power','energy','utilities'],['job','jobs','employment','hiring','workforce'],['house','housing','rent','homelessness'],['school','schools','education'],['health','healthcare','medicaid'],['budget','budgets','finance','spending'],['historic','history','heritage'],['chile','chiles','agriculture']];
 const alternatives=new Map(synonyms.flatMap(g=>g.map(t=>[t,g])));
 const nearby=(a,b)=>{
  if(a.length<5||Math.abs(a.length-b.length)>1)return false;
  let i=0,j=0,edits=0;
  while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}if(++edits>1)return false;
   if(a[i]===b[j+1]&&a[i+1]===b[j]){i+=2;j+=2;}else if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++;}}
  return edits+(a.length-i)+(b.length-j)<=1;
 };
 const prepare=docs=>docs.map(d=>{
  const title=normalize(d.title),body=normalize(d.text),words=[...new Set(title.split(' '))].slice(0,60);
  return {doc:d,title,body,words};
 });
 function search(records,query,collection='',limit=30){
  const q=normalize(String(query).slice(0,180));
  const terms=[...new Set(q.split(' ').filter(t=>t&&!filler.has(t)))].slice(0,8);
  if(!terms.length)return {total:0,hits:[],needsQuery:true};
  const hits=[];
  for(const r of records){
   if(collection&&!r.doc.collections.includes(collection))continue;
   let score=0,matched=0;
   for(const term of terms){
    let value=0;
    for(const word of alternatives.get(term)||[term]){
     if(r.title.split(' ').includes(word))value=Math.max(value,12);
     else if(r.title.includes(word))value=Math.max(value,7);
     else if(r.body.includes(word))value=Math.max(value,2);
    }
    if(!value&&r.words.some(w=>nearby(term,w)))value=1;
    if(value){score+=value;matched++;}
   }
   if(matched<Math.max(1,Math.ceil(terms.length*.7)))continue;
   if(r.title.includes(q))score+=18;
   // Relevance first. No inferred factual quality or merged identities.
   hits.push({doc:r.doc,score,exactTitle:r.title===q});
  }
  hits.sort((a,b)=>b.score-a.score||a.doc.title.localeCompare(b.doc.title)||a.doc.id.localeCompare(b.doc.id));
  return {total:hits.length,hits:hits.slice(0,Math.max(1,Math.min(100,limit))),needsQuery:false};
 }
 const api=Object.freeze({normalize,prepare,search});
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else scope.QPLibrarySearch=api;
})(typeof window==='undefined'?globalThis:window);
