/* Q Pueblo KOS: deterministic user-facing search and evidence planning.
 * This module reuses the existing published research index and the original
 * curated external source registry. It neither asserts unseen facts nor makes
 * unsupported calls to other providers.
 */
(function(scope){
'use strict';
const normalize=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const IGNORE=new Set('the and where what when which how does with that this pueblo city county near about from could might will have into these those'.split(' '));
const safeUri=s=>{
 if(typeof window!=='undefined'&&window.QPLinkPolicy?.classify(s).status==='block')return false;
 try{
  const u=new URL(s);
  if(u.protocol!=='https:'||u.username||u.password||u.hash||u.hostname==='localhost'
     ||/^(?:127\.|10\.|192\.168\.|169\.254\.|172\.(?:1[6-9]|2\d|3[01])\.|\[(?:::1|fc|fd|fe80))/i.test(u.hostname)
     ||/\.(local|internal)$/.test(u.hostname))return false;
  return ![...u.searchParams.keys()].some(x=>/^(?:token|access_token|key|api_key|secret|password|sig|signature)$/i.test(x));
 }catch{return false;}
};
const safeLocal=s=>typeof s==='string'&&/^\/v2\/[a-zA-Z0-9/_.,?=&#%+-]+$/.test(s)&&!s.includes('..');
const bounded=(s,max=160)=>String(s||'').replace(/\s+/g,' ').trim().slice(0,max);
const paths=[
 {id:'original-records',title:'Original records and authoritative sources',terms:['government','law','budget','rights','contract','decision'],cost:2},
 {id:'independent-check',title:'Independent evidence and competing accounts',terms:['why','claim','comparison','verify','decision','evidence'],cost:2},
 {id:'open-data',title:'Public datasets, rates and measurements',terms:['cost','number','spending','statistics','rate','data'],cost:2},
 {id:'historical',title:'Legacy learning, origins and long-term change',terms:['why','history','timeline','changed','before'],cost:2},
 {id:'comparable-places',title:'Twin cities and comparable places',terms:['other','twin','sister','compare','cities','solutions'],cost:2},
 {id:'multidisciplinary',title:'Cross-disciplinary causes, effects and options',terms:['options','solutions','future','improve','alternatives'],cost:2},
 {id:'future-risk',title:'Possible scenarios, consequences and resilience',terms:['what if','risk','forecast','future','resilience'],cost:2}
];
function plan(question,{place='',maxPaths=5,budget=10}={}){
 const q=normalize(bounded(question,180));
 const comparable=bounded(place,100);
 const lanes=paths.map((p,i)=>{
  const match=p.terms.reduce((sum,t)=>sum+(q.includes(t)?2:0),0);
  return {...p,priority:match+(p.id==='original-records'?3:0)+(p.id==='independent-check'?2:0)+(p.id==='comparable-places'&&comparable?6:0),order:i};
 }).sort((a,b)=>b.priority-a.priority||a.order-b.order).slice(0,Math.min(maxPaths,Math.floor(budget/2)));
 return {schema:'qp.kos.multi-path-plan.v1',question:bounded(question,180),comparisonPlace:comparable,
  paths:lanes.map(({id,title,cost,priority})=>({id,title,cost,priority,status:'SUGGESTED_RESEARCH_PATH_NOT_EXECUTED'})),
  mode:'RESEARCH_PLAN_ONLY',claimVerification:'NOT_PERFORMED',costUnits:lanes.reduce((n,p)=>n+p.cost,0),
  unsearchedPaths:paths.length-lanes.length};
}
function freshness(src,nowDate){
 const checked=typeof src.checked==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(src.checked)?src.checked:null;
 const review=typeof src.reviewBy==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(src.reviewBy)?src.reviewBy:null;
 const today=typeof nowDate==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(nowDate)?nowDate:null;
 if(!checked||!review||!today)return 'SOURCE_REVIEW_DATE_UNKNOWN';
 return today>review?'REVIEW_OVERDUE':'CATALOG_REVIEW_NOT_CLAIM_VERIFICATION';
}
function rankSources(query,resources,{format='',max=16,today=''}={}){
 const words=[...new Set(normalize(query).split(' ').filter(w=>w.length>=2&&!IGNORE.has(w)))].slice(0,8);
 if(!words.length)return [];
 const results=[];
 for(const source of resources||[]){
  if(!safeUri(source?.url)||!source?.id||!source?.title||!source?.publisher)continue;
  if(format&&format!=='all'&&source.format!==format)continue;
  const title=normalize(source.title),publisher=normalize(source.publisher);
  const text=normalize([source.description,source.role,...(source.tags||[])].join(' '));
  const score=words.reduce((total,word)=>total+(title.includes(word)?8:0)+(publisher.includes(word)?3:0)+(text.includes(word)?2:0),0);
  if(score)results.push({id:source.id,title:source.title,url:source.url,publisher:source.publisher,
    description:bounded(source.description,250),format:source.format,rights:source.rights,
    checked:source.checked,reviewBy:source.reviewBy,
    freshness:freshness(source,today),score,evidenceStatus:'PUBLIC_SOURCE_LEAD_UNVERIFIED'});
 }
 results.sort((a,b)=>b.score-a.score||a.title.localeCompare(b.title));
 return results.slice(0,Math.max(1,Math.min(40,max)));
}
function summarize({question,localSearch,publicSources,categories=[],comparisonPlace='',asOfDay='',category='' }){
 const raw=bounded(question,180);
 const planned=plan(raw,{place:comparisonPlace});
 const sourceLeads=rankSources(raw,publicSources,{today:asOfDay});
 const existing=scope.QPKOSAnswer?.assemble
   ?scope.QPKOSAnswer.assemble({query:raw,result:localSearch,asOf:asOfDay})
   :{state:'SEARCH_ADAPTER_UNAVAILABLE',title:'KOS reading index unavailable',summary:'No finding was generated.',report:null,leads:[]};
 const relevantCategories=categories.filter(c=>
  !category||c.id===category).filter(c=>c.suggestedQuery&&(
   c.id===category||normalize(c.suggestedQuery+' '+c.label).split(' ').some(x=>x.length>=4&&normalize(raw).includes(x))))
  .slice(0,5).map(c=>({id:c.id,label:c.label,relatedTileSlugs:c.relatedTileSlugs,
    sourceFamilyIds:c.sourceFamilyIds,sourceState:'DISCOVERY_LANE_NOT_CONNECTED'}));
 return {
  schema:'qp.kos.reader-answer-candidate.v1',
  state:existing.state,question:raw,headline:existing.title,summary:existing.summary,
  priorReading:existing.report,relatedReadings:existing.leads||[],originalSourceLeads:sourceLeads,
  knowledgeFamilies:relevantCategories,researchPlan:planned,asOfDay,
  rights:'LINK_ONLY_OR_SITE_CONTENT',
  sourceFreshness:'SOURCE_SPECIFIC; past review date flags recheck but does not delete history',
  publicClaimStatus:'NO_NEW_FACTUAL_CLAIMS_VERIFIED',autoPublish:false,
  otherCityStatus:comparisonPlace?'CITY_COMPARISON_REQUESTED_NOT_PERFORMED':'NOT_REQUESTED',
  limitations:[
   'Historical and current library entries overlap and do not independently corroborate each other',
   'Public resource links are discovery leads, not verified support for a claim',
   'Other cities are comparison candidates until underlying records and definitions are checked',
   'The complete public web was not searched by this offline local pass',
   'Consequential and disputed claims require original-source retrieval and human review'
  ]
 };
}
const api=Object.freeze({normalize,safeUri,safeLocal,plan,freshness,rankSources,summarize});
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else scope.QPKOSResearch=api;
})(typeof window==='undefined'?globalThis:window);
