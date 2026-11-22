// Q Pueblo clean v2: governed KOS adapter for every editorial entry.
// No legacy website imports, private Q10 data, source retrieval, model calls,
// authority escalation, memory writes or auto-publication.
import {createKOSContext} from './index.mjs';

const METHOD_LENSES=Object.freeze([
 'T2Y','CLEF','QIFY-30','LL','TTL','GLEAN','SUPRA','SYN','EE',
 'RX','LEAP','SHOCK-BACKUP','TWIN-SHADOW','TSLP-DBL',
 'GAF-PROVENANCE','HUMAN-OVERRIDE'
]);
const pattern=/^[a-z][a-z0-9-]{1,79}$/;
const unique=xs=>new Set(xs).size===xs.length;
function assert(condition,message){if(!condition)throw new TypeError(message);}
function publicSafeText(s){return typeof s==='string'&&s.length>0&&!/(?:\bsk-[a-z0-9_-]{12,}|\bbearer\s+[a-z0-9_.-]{12,})/i.test(s);}

/**
 * The only data inputs are the newly authored v2 tile/subject/current-issue
 * editorial registers. A canonical evidence packet is optional and is NEVER
 * fabricated from a title, a tile's method list or a linked news URL.
 */
export function buildTileKOSProjection({slug,entries,subjects,watch,packet=null}){
 assert(pattern.test(slug||''),'A safe v2 tile slug is required');
 assert(Array.isArray(entries)&&entries.length===26,'Exact 26-entry v2 outline required');
 assert(Array.isArray(subjects)&&subjects.length===25,'Exact 25 v2 subject identities required');
 assert(entries[0]?.slug==='now'&&unique(entries.map(e=>e.slug)),'Entry identity or order mismatch');
 assert(watch&&Array.isArray(watch.items)&&watch.items.length===10&&
  Array.isArray(watch.secondaryItems)&&watch.secondaryItems.length===1,'Expected Top 10 plus separately identified secondary research');
 const entry=entries.find(e=>e.slug===slug);
 assert(entry&&publicSafeText(entry.question)&&publicSafeText(entry.story),'Tile has no authored v2 story');
 const subject=subjects.find(s=>s.slug===slug);
 assert(slug==='now'||subject,'Non-Now tile has no v2 subject');
 assert(subjects.some(s=>s.slug==='kos')&&entries.some(e=>e.slug==='kos'),'KOS must be included as the 25th subject tile');
 const all=[...watch.items,...watch.secondaryItems];
 assert(unique(all.map(i=>i.id)),'Duplicate current issue IDs');
 const relevant=slug==='now'?watch.items:all.filter(i=>i.subjects.includes(slug));
 const featuredSet=new Set(watch.items.map(i=>i.id));
 const links=relevant.map(i=>({
  id:i.id,slug:i.slug,title:i.title,
  asOf:i.asOf,reviewDue:i.reviewDue,stateLabel:i.stateLabel,
  category:featuredSet.has(i.id)?'FEATURED':'SECONDARY',
  sourceCount:i.sources.length,
  publicSourceURLs:i.sources.filter(s=>typeof s.url==='string'&&s.url.startsWith('https://')).map(s=>s.url),
  publicReadingUrl:'/v2/read/issue-'+i.slug+'.html',
  reviewState:'EDITORIAL_RECHECK_REQUIRED'
 }));
 let research=null;
 if(packet!==null){
  assert(packet.tenant==='qpueblo','Evidence must be confined to Pueblo tenant');
  assert(packet.subjectId==='qp:subject:'+slug,'Canonical evidence subject does not match selected tile');
  assert(packet.visibility!=='PRIVATE'&&packet.disclosure!=='PRIVATE','Private evidence packet blocked');
  research=createKOSContext(packet);
  assert(research.releaseState==='HUMAN_REVIEW_REQUIRED','Human authority gate missing');
 }
 const status=research?'BOUNDED_PROVISIONAL_CONTEXT':'EDITORIAL_CONTEXT_ONLY_NO_ADMITTED_EVIDENCE';
 return Object.freeze({
  schema:'qp.v2.tile-kos-projection.v1',
  slug,subjectId:'qp:subject:'+slug,
  title:subject?.title||"What's Happening Now",
  entryQuestion:entry.question,entryStory:entry.story,
  subjectOverview:subject?.overview||null,
  subtopics:subject?.subtopics||[],
  relatedSubjectSlugs:subject?.related||[],
  currentStories:links,
  issueCounts:{featured:links.filter(l=>l.category==='FEATURED').length,secondary:links.filter(l=>l.category==='SECONDARY').length},
  methods:METHOD_LENSES.map(id=>({id,state:research?'REFERENCE_AVAILABLE_NOT_PUBLICLY_EXECUTED':'EVIDENCE_REQUIRED'})),
  evidence:research?{sourceLedgerState:'CALLER_DECLARED_NOT_INDEPENDENTLY_RECHECKED',
     admittedClaimIds:research.breakdown.claims.map(c=>c.id),
     sourceIds:research.breakdown.sources.map(s=>s.id),
     publicProductStates:research.production.products?.map(p=>p.reviewState)||[]}:
    {sourceLedgerState:'NO_ADMITTED_EVIDENCE',admittedClaimIds:[],sourceIds:[],publicProductStates:[]},
  boundaries:{publicPublished:false,humanReviewRequired:true,privacyGate:true,
    automaticRetrieval:false,realExpertPanel:false,operationalTwin:false,
    externalInference:false,canonicalMemoryWrite:false,noLegacyFrontendDependency:true},
  researchState:status,internalReferenceOutput:research
 });
}
