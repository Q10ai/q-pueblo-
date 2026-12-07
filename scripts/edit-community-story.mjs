// One bounded editorial change; never commits, deploys or edits source evidence.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const ids=['help','children','health','living','economy','money','growth','safety','culture','ai'];
const request=JSON.parse(fs.readFileSync(process.argv[2]||'', 'utf8'));
const {subject,field,value}=request;
if(!ids.includes(subject)||!['story','title','description','art'].includes(field)||typeof value!=='string'||!value.trim())throw Error('Use a known subject, one supported field, and nonempty text');
if(value.length>(field==='story'?3000:field==='description'?180:field==='title'?80:150))throw Error('Value exceeds editorial limit');
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const home='public/v2/index.html',stories='public/v2/community-stories.html';
const oldHome=fs.readFileSync(home,'utf8'),oldStories=fs.readFileSync(stories,'utf8');
let h=oldHome,s=oldStories;
function one(text,regex,fn){const matches=[...text.matchAll(regex)];if(matches.length!==1)throw Error('Expected exactly one stable edit target');return text.replace(regex,fn);}
function card(fn){h=one(h,new RegExp('<a class="subject-tile qp-primary-subject" href="/v2/community-stories\\.html#'+subject+'">[\\s\\S]*?<\\/a>','g'),fn);}
function section(fn){s=one(s,new RegExp('<section id="'+subject+'" class="section" tabindex="-1">[\\s\\S]*?<\\/section>','g'),fn);}
if(field==='story')section(x=>one(x,/<\/h2><p>[^<]*<\/p>/g,()=>'</h2><p>'+esc(value)+'</p>'));
if(field==='title'){card(x=>one(x,/<strong class="tile-title">[^<]*<\/strong>/g,()=>'<strong class="tile-title">'+esc(value)+'</strong>'));section(x=>one(x,/<h2>[^<]*<\/h2>/g,()=>'<h2>'+esc(value)+'</h2>'));s=one(s,new RegExp('<a href="#'+subject+'">[^<]*<\\/a>','g'),()=>'<a href="#'+subject+'">'+esc(value)+'</a>');}
if(field==='description')card(x=>one(x,/<span class="tile-description">[^<]*<\/span>/g,()=>'<span class="tile-description">'+esc(value)+'</span>'));
if(field==='art'){if(!/^\/assets\/subject-icons\/[a-z0-9-]+\.webp$/.test(value)||!fs.existsSync('public'+value))throw Error('Use an existing packaged subject image; new artwork requires the asset registration workflow');if(h.includes('src="'+value+'"'))throw Error('Do not duplicate primary artwork');card(x=>one(x,/<img class="qp-primary-art" src="[^"]+"/g,()=>'<img class="qp-primary-art" src="'+value+'"'));}
if(h===oldHome&&s===oldStories)throw Error('No effective change');
fs.writeFileSync(home,h);fs.writeFileSync(stories,s);
try{execFileSync(process.execPath,['scripts/build-v2-publication.mjs'],{stdio:'inherit'});execFileSync(process.execPath,['scripts/build-v2-publication.mjs','--check'],{stdio:'inherit'});}catch(err){fs.writeFileSync(home,oldHome);fs.writeFileSync(stories,oldStories);execFileSync(process.execPath,['scripts/build-v2-publication.mjs'],{stdio:'inherit'});throw err;}
console.log(JSON.stringify({subject,field,status:'EDITED_LOCAL_DRAFT',publicationVerified:false}));
