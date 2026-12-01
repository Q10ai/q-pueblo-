/* Local evidence freshness. No network verification, new findings, or automatic closure. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.QPFreshness=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 function validDay(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const n=Date.parse(s+'T00:00:00Z');return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===s;}
 function mountainDay(now=new Date()){const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Denver',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day;}
 function classify(record,day){if(!validDay(day))throw TypeError('Invalid local day');if(!validDay(record.asOf)||record.asOf>day)return 'DATE_UNVERIFIED';if(record.expiresAt&&validDay(record.expiresAt)&&record.expiresAt<day)return 'LAST_KNOWN';if(!validDay(record.reviewDue)||record.reviewDue<record.asOf)return 'DATED_ONLY';return record.reviewDue<day?'LAST_KNOWN':record.reviewDue===day?'REVIEW_DUE':'WITHIN_REVIEW_WINDOW';}
 function partition(rows,day){const active=[],archive=[],dated=[];for(const row of rows){const status=classify(row,day);(status==='LAST_KNOWN'?archive:status==='DATED_ONLY'||status==='DATE_UNVERIFIED'?dated:active).push({...row,freshness:status});}return {active,archive,dated};}
 return {validDay,mountainDay,classify,partition};
});
