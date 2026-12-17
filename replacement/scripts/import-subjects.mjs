import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
const commit=process.argv[2]??"";
if(!/^[0-9a-f]{40}$/.test(commit)) throw Error("An exact source commit SHA is required");
const path="public/v2/subjects.v1.json";
const actual=execFileSync("git",["rev-parse",commit+"^{commit}"],{encoding:"utf8"}).trim();
if(actual!==commit) throw Error("Source commit mismatch");
const data=execFileSync("git",["show",commit+":"+path],{encoding:"utf8",maxBuffer:4*1024*1024});
const catalog=JSON.parse(data);
if(catalog.schema!=="qp.v2.public-subjects.v1"||!/^\d{4}-\d{2}-\d{2}$/.test(catalog.asOf)||typeof catalog.status!=="string"||!Array.isArray(catalog.subjects)||catalog.subjects.length>500||!catalog.subjects.length) throw Error("Invalid catalog");
const id="catalog-"+commit.slice(0,12);
const q=x=>"'"+String(x).replaceAll("'","''")+"'";
const slugs=new Set();
for(const t of catalog.subjects){
 if(!/^[a-z0-9][a-z0-9-]{0,79}$/.test(t.slug)||slugs.has(t.slug)||typeof t.title!=="string"||!t.title.length||t.title.length>180||typeof t.description!=="string"||typeof t.overview!=="string"||!Array.isArray(t.subtopics)||!t.subtopics.every(s=>typeof s==="string")||!Array.isArray(t.related)||!t.related.every(s=>typeof s==="string")) throw Error("Invalid or duplicate topic: "+t.slug);
 slugs.add(t.slug);
}
const sql=[];
sql.push("-- STAGED ONLY: "+id+" source SHA256 "+createHash("sha256").update(data).digest("hex"));
sql.push("INSERT INTO editions(id,source_commit,source_path,source_status,as_of,state) VALUES("+[id,commit,path,catalog.status,catalog.asOf,"staged"].map(q).join(",")+");");
for(const t of catalog.subjects) sql.push("INSERT INTO topics(edition_id,slug,title,description,overview,subtopics_json) VALUES("+[id,t.slug,t.title,t.description,t.overview,JSON.stringify(t.subtopics)].map(q).join(",")+");");
let missing=0, links=0;
for(const t of catalog.subjects) for(const target of new Set(t.related)){
 if(target===t.slug||!slugs.has(target)){missing++;continue;}
 sql.push("INSERT INTO topic_links(edition_id,from_slug,to_slug) VALUES("+[id,t.slug,target].map(q).join(",")+");"); links++;
}
console.error("Staged "+catalog.subjects.length+" topics, "+links+" links; "+missing+" unresolved/self links. Review before publication.");
console.log(sql.join("\n"));
