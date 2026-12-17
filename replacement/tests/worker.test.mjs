import test from "node:test";
import assert from "node:assert/strict";
import {handle} from "../src/worker.mjs";
const req=(path,method="GET")=>new Request("https://preview.example"+path,{method});
const log=[];
const DB={prepare(sql){const stmt={sql,args:[],bind(...args){this.args=args;return this;},first(){log.push([sql,this.args]);return null;},all(){log.push([sql,this.args]);return {results:[]};}};return stmt;}};
test("API reports missing DB explicitly",async()=>{assert.equal((await handle(req("/api/v1/topics"),{})).status,503);});
test("write endpoints rejected",async()=>{assert.equal((await handle(req("/api/v1/topics","POST"),{DB})).status,405);});
test("invalid slug and pagination rejected",async()=>{assert.equal((await handle(req("/api/v1/topics/..%2Fsecret"),{DB})).status,400);assert.equal((await handle(req("/api/v1/topics?limit=-1"),{DB})).status,400);});
test("search uses scoped SQL and bound literal wildcards",async()=>{log.length=0;const r=await handle(req("/api/v1/topics?q=%25_%27"),{DB});assert.equal(r.status,200);assert.match(log[0][0],/state='published'/);assert.equal(log[0][1][0],"%\\%\\_'%");assert.deepEqual(await r.json(),{items:[],nextOffset:null});});
test("unavailable database error does not leak internals",async()=>{const r=await handle(req("/api/v1/topics"),{DB:{prepare(){throw Error("private details");}}});assert.equal(r.status,503);assert.deepEqual(await r.json(),{error:"catalog_unavailable"});});
test("empty edition declared",async()=>{const r=await handle(req("/api/v1/health"),{DB});assert.deepEqual(await r.json(),{status:"no_published_edition",edition:null});});
test("unknown route 404, asset passed through",async()=>{assert.equal((await handle(req("/api/unknown"),{DB})).status,404);assert.equal(await (await handle(req("/"),{ASSETS:{fetch:()=>new Response("site")}})).text(),"site");});

test("list caps limits and provides continuation",async()=>{
 const rows=Array.from({length:51},(_,i)=>({slug:"topic-"+i,title:"Topic "+i,description:"Overview",as_of:"2026-11-21"}));
 const db={prepare(sql){assert.match(sql,/state='published'/);return {bind(...a){assert.equal(a[3],51);assert.equal(a[4],5);return this;},all(){return {results:rows};}};}};
 const res=await handle(req("/api/v1/topics?limit=999&offset=5"),{DB:db});const data=await res.json();
 assert.equal(data.items.length,50);assert.equal(data.nextOffset,55);
});
test("detail retains edition provenance and related topics",async()=>{
 const item={edition_id:"ed1",slug:"water",title:"Water",description:"Overview",overview:"Learn",subtopics_json:'["Rivers"]',source_commit:"a".repeat(40),source_path:"public/v2/subjects.v1.json",source_status:"CURATED_EDUCATIONAL_PREVIEW",as_of:"2026-11-21"};
 const calls=[];const db={prepare(sql){assert.match(sql,/state='published'/);return{bind(...args){calls.push(args);return this;},first(){return item;},all(){return {results:[{slug:"energy",title:"Energy"}]};}};}};
 const data=await (await handle(req("/api/v1/topics/water"),{DB:db})).json();
 assert.equal(data.provenance.commit,"a".repeat(40));assert.deepEqual(data.subtopics,["Rivers"]);assert.equal(data.related[0].slug,"energy");assert.deepEqual(calls,[["water"],["ed1","water"]]);
});
