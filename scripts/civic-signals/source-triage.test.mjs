import {triage} from './source-triage.mjs';
const a="aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",b="bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",t="2026-11-27T12:00:00Z",u="2026-11-27T13:00:00Z";
const reg=[{"id":"official","origin":"city","mode":"manual","approved":true},{"id":"mirror","origin":"city","mode":"manual","approved":true},{"id":"social","origin":"platform","mode":"disabled","approved":false}];
const o=(sourceId,digest=a,checkedAt=t,state="ok")=>({sourceId,digest,checkedAt,state});
const cases=[["initial",()=>triage(reg,[o("official")]).candidates.length===1],
["unchanged",()=>triage(reg,[o("official",a,u)],{official:{digest:a,checkedAt:t}}).candidates.length===0],
["changed",()=>triage(reg,[o("official",b,u)],{official:{digest:a,checkedAt:t}}).candidates.length===1],
["permission",()=>triage(reg,[o("social")]).gaps.length===1],
["origin",()=>triage(reg,[o("official"),o("mirror")]).candidates.every(x=>x.origin==="city")],
["failure retains cursor",()=>triage(reg,[o("official",a,u,"unavailable")],{official:{digest:a,checkedAt:t}}).cursor.official.checkedAt===t],
["not modified",()=>triage(reg,[o("official",a,u,"not-modified")],{official:{digest:a,checkedAt:t}}).cursor.official.checkedAt===u],
["no auto publish",()=>triage(reg,[o("official")]).publicationAuthorized===false],
["unobserved",()=>triage(reg,[o("official")]).unobserved.length===2],
["unknown source rejected",()=>{try{triage(reg,[o("unknown")]);return false}catch{return true}}],
["bad digest rejected",()=>{try{triage(reg,[o("official","bad")]);return false}catch{return true}}],
["duplicate rejected",()=>{try{triage(reg,[o("official"),o("official")]);return false}catch{return true}}],
["conflict rejected",()=>{try{triage(reg,[o("official",b,t)],{official:{digest:a,checkedAt:t}});return false}catch{return true}}],
["no baseline 304",()=>{try{triage(reg,[o("official",a,t,"not-modified")]);return false}catch{return true}}]];
for(const [name,fn] of cases){if(!fn())throw Error(name)}
console.log(cases.length+' synthetic checks passed');
