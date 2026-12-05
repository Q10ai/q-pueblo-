/* Q10 reusable evidence discovery prototype. Draft; no source claims are verified or merged. */
(function installCrosswalk(root){
'use strict';
const norm=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const safe=s=>typeof s==='string'&&/^\/[a-zA-Z0-9][a-zA-Z0-9/_.,?=&#%+-]*$/.test(s)&&!s.includes('..');
const stop=new Set('a an and are as at be by can could did do does for from how in is it of on or our that the their this to was were what when where which who why will with would pueblo'.split(' '));
const lanes=[
{id:'fiscal',label:'Budgets, debt and workforce obligations',title:/county budget|city.{0,12}budget|county debt|county fiscal|pension|fiscal strategy|fiscal organizational/i},
{id:'custody',label:'Detention, staffing and leadership continuity',title:/jail|sheriff|detention|municipal court|law enforcement|public safety|school safety/i},
{id:'health',label:'Behavioral health, care and diversion',title:/behavioral health|mental health|healthcare|health transformation|diversion|substance|addiction|health continuum|health care/i},
{id:'housing',label:'Housing, homelessness and service access',title:/homeless|shelter|housing|community resources|everyday resources/i},
{id:'prevention',label:'Victim services, youth, education and prevention',title:/crime|victim|reentry|prevention|model cities|education|school|domestic violence|youth/i},
{id:'economy',label:'Tax base, economic development and public investment',title:/economic development|advance pueblo|tourism|workforce decline|half cent|comanche|regional jobs|data center/i},
{id:'governance',label:'Governance, authority and community input',title:/community input|governance accountability|public trust|shared services|consolidation|county governance|sheriff transition|governance and accountability/i}
];
const pilot=/\b(jail|detention|sheriff|police chief|municipal booking|incarceration|recidivism|crisis response)\b/;
function retrieve({question='',documents=[],indexEdition=null,topics=[],limit=8}={}){
 const q=norm(question).slice(0,4000);
 const requested=new Set(Array.isArray(topics)?topics:[]);
 const applicable=pilot.test(q)||requested.size>0;
 const terms=[...new Set(q.split(' ').filter(w=>w.length>2&&!stop.has(w)))].slice(0,32);
 const unique=new Map();
 for(const d of documents){if(!d||!safe(d.url)||!d.title||!d.id)continue;const key=d.url;if(!unique.has(key))unique.set(key,d);}
 const records=[...unique.values()];
 const max=Math.max(1,Math.min(40,Number.isFinite(limit)?Math.floor(limit):8));
 const entry=d=>({id:d.id,title:d.title,url:d.url,recordIds:Array.isArray(d.recordIds)?d.recordIds.slice():[],edition:d.edition??null,editionMeaning:d.editionMeaning??null,status:d.status??'Unknown',collections:Array.isArray(d.collections)?d.collections.slice():[],relation:'RETRIEVAL_CANDIDATE_NOT_CAUSAL_EVIDENCE'});
 const result=[];
 const exact=records.map(d=>({d,score:terms.reduce((n,t)=>n+(norm(d.title).split(' ').includes(t)?5:0),0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.d.id.localeCompare(b.d.id));
 if(terms.length)result.push({id:'direct',label:'Direct title matches',candidateCount:exact.length,records:exact.slice(0,max).map(x=>entry(x.d))});
 if(applicable)for(const lane of lanes){if(requested.size&&!requested.has(lane.id))continue;const matches=records.filter(d=>lane.title.test(norm(d.title))).sort((a,b)=>{const rank=d=>d.collections?.includes('living')||d.collections?.includes('current')?0:d.collections?.includes('curated')?1:2;return rank(a)-rank(b)||a.title.localeCompare(b.title)||a.id.localeCompare(b.id);});result.push({id:lane.id,label:lane.label,candidateCount:matches.length,records:matches.slice(0,max).map(entry)});}
 return {schema:'q10.crosswalk.retrieval-candidate.v0.1',indexEdition,indexEntries:documents.length,distinctEligibleRoutes:records.length,unavailableScopes:['private research and chats','external source contents not in index','unindexed repository files','live production verification'],pilotApplicable:applicable,lanes:result.map(x=>({...x,omittedCount:Math.max(0,x.candidateCount-x.records.length)})),claimVerification:'NOT_PERFORMED',autoPublish:false};
}
const api=Object.freeze({retrieve});
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.QPCrosswalk=api;
})(typeof window==='undefined'?globalThis:window);
