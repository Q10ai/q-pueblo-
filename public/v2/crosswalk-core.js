/* Q10 crosswalk: offline retrieval candidates only. */
(function install(root){
'use strict';
const norm=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const safe=s=>typeof s==='string'&&/^\/[a-zA-Z0-9][a-zA-Z0-9/_.,?=&#%+-]*$/.test(s)&&!s.includes('..')&&!/%(?:2e|2f|5c|00)/i.test(s);
const stop=new Set('a an and are as at be by can could did do does for from how in is it of on or our that the their this to was were what when where which who why will with would pueblo'.split(' '));
const lanes=[
['fiscal','Budgets, debt and workforce obligations',/county budget|city.{0,12}budget|county debt|county fiscal|pension|fiscal strategy|fiscal organizational|financial review/],
['custody','Detention, staffing and leadership continuity',/jail|sheriff|detention|municipal court|law enforcement|public safety|school safety/],
['health','Behavioral health, care and diversion',/behavioral health|mental health|healthcare|health transformation|diversion|substance|addiction|health continuum|health care/],
['housing','Housing, homelessness and service access',/homeless|shelter|housing|community resources|everyday resources/],
['prevention','Victim services, youth, education and prevention',/crime|victim|reentry|prevention|model cities|education|school|domestic violence|youth/],
['economy','Tax base, economic development and public investment',/economic development|advance pueblo|tourism|workforce decline|half cent|comanche|regional jobs|data center/],
['governance','Governance, authority and community input',/community input|governance accountability|public trust|shared services|consolidation|county governance|sheriff transition|governance and accountability/],
['assets','Public assets, facilities and lifecycle costs',/public assets|real estate|pbr|riverwalk|wells fargo|city annex|jail lifecycle|capital projects|airport|golf course|facility|facilities|museum|public land/],
['tax','Tax base, incentives and funding restrictions',/property tax|mill levy|tax base|half cent|tax increment|tax affordability|ballot measures/],
['controls','Audits, contracts, procurement and compensation',/audit|accounting|financial control|compensation|procurement|vendor|contracts|payroll|financial review|county fiscal/],
['water','Water, wastewater and environmental compliance',/wastewater|water reclamation|sewer|clarifier|pretreatment|water quality|water supply|stormwater|water rights/],
['infrastructure','Infrastructure, maintenance and capacity',/infrastructure|capital improvement|capital plan|maintenance|capacity|lime road|construction|roadway|utility|utilities|airport|parks/],
['development','Development incentives, fees and project outcomes',/project falcon|development|incentive|fee waiver|half cent|primary jobs|manufactur|economic|housing/],
['resources','Energy, resources and affordability',/energy|electric|black hills|comanche|water|ratepayer|utility|affordability|data center/],
['safeguards','Safeguards, standards and accountability',/guardrail|safeguard|governance|accountability|audit|compliance|safety|privacy|accessibility|provenance|copyright|oversight|public trust/],
['ai','AI, human creativity, education and rights',/artificial intelligence|\bai\b|creativity|artist|copyright|education|learning|data center|synthetic|human value/],
['community','Community needs, services and inclusion',/community|disabilit|accessibility|housing|health|education|food|workforce|affordability|public input/],
['resilience','Risk, resilience and emergency continuity',/emergency|disaster|resilience|risk|outage|fire|weather|flood|maintenance|backup|continuity/]
];
const triggers=[
[/\b(jail|detention|sheriff|police chief|municipal booking|incarceration|recidivism|crisis response)\b/,['fiscal','custody','health','housing','prevention','economy','governance']],
[/\b(pbr|wells fargo|real estate|public assets?|public property|office buildings?|government buildings?|property tax|tax rolls?|surplus property|facility consolidation|public land|airport hangars?)\b/,['assets','tax','fiscal','controls','economy','governance']],
[/\b(budget|deficit|layoffs?|salary|salaries|erp|workday|financial software|audit|compensation|procurement|debt)\b/,['fiscal','controls','assets','tax','governance','economy']],
[/\b(homelessness|housing|mental health|behavioral health|diversion)\b/,['health','housing','prevention','custody','fiscal','governance']],
[/\b(wastewater|sewer|clarifier|pretreatment|project falcon|lime road|development fees?|fee waivers?|ratepayers?)\b/,["water","infrastructure","development","resources","fiscal","tax","controls","governance","safeguards"]],
[/\b(guardrails?|safeguards?|standards?|provenance|privacy|copyright|artificial intelligence|ai art|ai safety|synthetic media|human creativity)\b/,["safeguards","ai","community","resources","governance","controls"]],
[/\b(community needs?|accessibility|disability|public input|food insecurity)\b/,["community","health","housing","prevention","safeguards","governance"]],
[/\b(power outages?|emergency|disaster|wildfire|flood|resilience|deferred maintenance)\b/,["resilience","infrastructure","resources","water","safeguards","fiscal","governance"]]
];
function retrieve({question='',documents=[],indexEdition=null,topics=[],limit=8}={}){
 const q=norm(question).slice(0,4000),requested=new Set(Array.isArray(topics)?topics:[]);
 const active=requested.size?requested:new Set(triggers.filter(([re])=>re.test(q)).flatMap(([,ids])=>ids));
 const terms=[...new Set(q.split(' ').filter(w=>w.length>2&&!stop.has(w)))].slice(0,32),unique=new Map();
 for(const d of Array.isArray(documents)?documents:[]){if(!d||!safe(d.url)||typeof d.title!=='string'||typeof d.id!=='string')continue;if(!unique.has(d.url))unique.set(d.url,d);}
 const records=[...unique.values()],max=Math.max(1,Math.min(1000,Number.isFinite(limit)?Math.floor(limit):8));
 const entry=d=>({id:d.id,title:d.title,url:d.url,recordIds:Array.isArray(d.recordIds)?d.recordIds.slice():[],edition:d.edition??null,editionMeaning:d.editionMeaning??null,status:d.status??'Unknown',collections:Array.isArray(d.collections)?d.collections.slice():[],relation:'RETRIEVAL_CANDIDATE_NOT_CAUSAL_EVIDENCE'});
 const score=d=>terms.reduce((n,t)=>n+(norm(d.title).split(' ').includes(t)?5:0),0);
 const rank=d=>d.collections?.includes('living')||d.collections?.includes('current')?0:d.collections?.includes('curated')?1:2;
 const order=(a,b)=>score(b)-score(a)||rank(a)-rank(b)||a.title.localeCompare(b.title)||a.id.localeCompare(b.id);
 const groups=[],add=(id,label,rows)=>groups.push({id,label,candidateCount:rows.length,records:rows.slice(0,max).map(entry),omittedCount:Math.max(0,rows.length-max)});
 if(terms.length)add('direct','Direct title matches',records.filter(d=>score(d)>0).sort(order));
 for(const [id,label,re] of lanes)if(active.has(id))add(id,label,records.filter(d=>re.test(norm(d.title))).sort(order));
 return {schema:'q10.crosswalk.retrieval-candidate.v0.2',indexEdition,indexEntries:documents.length,distinctEligibleRoutes:records.length,unavailableScopes:['private research and chats','external source contents not in index','unindexed repository files','live production verification'],pilotApplicable:active.size>0,lanes:groups,claimVerification:'NOT_PERFORMED',autoPublish:false};
}
const api=Object.freeze({retrieve});if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.QPCrosswalk=api;
})(typeof window==='undefined'?globalThis:window);
