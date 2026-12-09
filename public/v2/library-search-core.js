/* Bounded offline relevance search. Dated discovery, not claim verification. */
(function(scope){
 'use strict';
 const normalize=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const lexical=s=>normalize(s).replace(/\bchild care\b/g,'childcare').replace(/\b(?:colorado connector|coco train|passenger rail)\b/g,'passengerrail');
 const filler=new Set('a an and are as at be been but by can could did do does for from had has have how i if in is it its me my of on or our s so than that the their them there these they this those to was we were what when where which who why will with would you your'.split(' '));
 const synonyms=[['electric','electricity','power','energy','utilities'],['job','jobs','employment','hiring','workforce'],['house','housing','rent','homelessness'],['school','schools','education'],['health','healthcare','medicaid'],['budget','budgets','finance','spending'],['historic','history','heritage'],['chile','chiles','agriculture'],['pediatric','paediatric','children','child'],['permit','permits','permitting'],['childcare','daycare'],['tax','taxes','taxation'],['staff','staffing'],['families','family']];
 const alternatives=new Map(synonyms.flatMap(g=>g.map(t=>[t,g])));
 const nearby=(a,b)=>{
  if(a.length<5||Math.abs(a.length-b.length)>1)return false;
  let i=0,j=0,edits=0;
  while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}if(++edits>1)return false;
   if(a[i]===b[j+1]&&a[i+1]===b[j]){i+=2;j+=2;}else if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++;}}
  return edits+(a.length-i)+(b.length-j)<=1;
 };
 const wordSet=s=>new Set(s.split(' ').filter(Boolean));
 const prepare=docs=>docs.map(d=>{
  const title=lexical(d.title),body=lexical(d.text),keywords=wordSet(lexical(d.keywords));
  return {doc:d,title,bodyWords:wordSet(body),keywords,words:wordSet(title)};
 });
 function search(records,query,collection='',limit=30){
  const q=lexical(String(query).slice(0,180));
  const terms=[...new Set(q.split(' ').filter(t=>t&&!filler.has(t)))].slice(0,8);
  if(!terms.length)return {total:0,hits:[],needsQuery:true};
  const hits=[];
  for(const r of records){
   if(collection&&!(r.doc.collections||[]).includes(collection))continue;
   let score=0,matched=0,headingMatches=0,exactMatches=0;
   for(const term of terms){
    let value=0,heading=false;
    if(r.words.has(term)){value=16;heading=true;exactMatches++;}
    else if(r.keywords.has(term)){value=7;exactMatches++;}
    else if(r.bodyWords.has(term)){value=2;exactMatches++;}
    for(const word of alternatives.get(term)||[]){
     if(word===term)continue;
     if(r.words.has(word)&&value<12){value=12;heading=true;}
     else if(r.keywords.has(word))value=Math.max(value,5);
     else if(r.bodyWords.has(word))value=Math.max(value,1);
    }
    if(!value&&[...r.words].some(w=>nearby(term,w))){value=1;heading=true;}
    if(value){matched++;if(heading)headingMatches++;
     const weight=term==='pueblo'?.22:term==='county'||term==='city'?.5:1;
     score+=value*weight;}
   }
   if(matched<Math.max(1,Math.ceil(terms.length*.7)))continue;
   if(matched===terms.length)score+=10;
   if((' '+r.title+' ').includes(' '+q+' '))score+=18;
   hits.push({doc:r.doc,score,exactTitle:r.title===q,matchClass:headingMatches?'TITLE_RELATED':'BODY_OR_KEYWORD_RELATED',matchedTerms:matched,exactMatches});
  }
  hits.sort((a,b)=>b.score-a.score||b.exactMatches-a.exactMatches||a.doc.title.localeCompare(b.doc.title)||a.doc.id.localeCompare(b.doc.id));
  return {total:hits.length,hits:hits.slice(0,Math.max(1,Math.min(100,limit))),needsQuery:false};
 }
 const api=Object.freeze({normalize,prepare,search});
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else scope.QPLibrarySearch=api;
})(typeof window==='undefined'?globalThis:window);
