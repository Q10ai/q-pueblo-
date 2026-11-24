import {summarize} from "./aggregate.mjs";
const base={"eventId":"synthetic-test","capturedAt":"2026-11-23T00:00:00Z","coverage":"partial","authorization":{"approved":true,"aggregateAllowed":true}};
const rows=[{"sourceId":"synthetic","id":"0","observedAt":"2026-11-23T00:00:00Z","reviewed":true,"theme":"governance","kind":"question","text":"SYNTHETIC PRIVATE TEXT"},{"sourceId":"synthetic","id":"1","observedAt":"2026-11-23T00:00:00Z","reviewed":true,"theme":"governance","kind":"question","text":"SYNTHETIC PRIVATE TEXT"},{"sourceId":"synthetic","id":"2","observedAt":"2026-11-23T00:00:00Z","reviewed":true,"theme":"governance","kind":"question","text":"SYNTHETIC PRIVATE TEXT"},{"sourceId":"synthetic","id":"3","observedAt":"2026-11-23T00:00:00Z","reviewed":true,"theme":"governance","kind":"question","text":"SYNTHETIC PRIVATE TEXT"},{"sourceId":"synthetic","id":"4","observedAt":"2026-11-23T00:00:00Z","reviewed":true,"theme":"governance","kind":"question","text":"SYNTHETIC PRIVATE TEXT"},{"sourceId":"synthetic","id":"5","observedAt":"2026-11-23T00:00:00Z","reviewed":true,"theme":"governance","kind":"question","text":"SYNTHETIC PRIVATE TEXT"}];
const cases=[["missing coverage is null",()=>summarize({...base,coverage:"unavailable",records:[]}).observedComments===null],
["duplicate removed",()=>summarize({...base,records:[...rows,rows[0]]}).observedComments===6],
["small groups suppressed",()=>summarize({...base,records:rows.slice(0,4)}).reviewedTopics.length===0],
["large group retained",()=>summarize({...base,records:rows}).reviewedTopics[0].count===6],
["no raw text",()=>!JSON.stringify(summarize({...base,records:rows})).includes("SYNTHETIC PRIVATE TEXT")],
["unreviewed records not classified",()=>summarize({...base,records:[{...rows[0],reviewed:false}]}).uncodedComments===1],
["authorization required",()=>{try{summarize({...base,authorization:{},records:[]});return false}catch{return true}}],
["no data claimed when unavailable",()=>{try{summarize({...base,coverage:"unavailable",records:rows});return false}catch{return true}}]];
for(const [name,test] of cases){if(!test())throw Error(name);console.log("PASS "+name);}
