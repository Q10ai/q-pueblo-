// Read-only inventory. Metadata presence is not editorial or evidence certification.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const root = fileURLToPath(new URL('../',import.meta.url));
const read = p => JSON.parse(readFileSync(resolve(root,p),'utf8'));
const paths = {
 historical:'public/data/q-pueblo-issue-index-2026-11-09.json',
 connected:'public/data/qp-three-hop-2026-11-13.json',
 identity:'public/data/qp-issue-identity-crosswalk-2026-11-19.json',
 library:'public/v2/library-index.v1.json',
 papers:'public/v2/research-papers.v1.json',
 reports:'public/data/qp-current-reports.json'
};
const data = Object.fromEntries(Object.entries(paths).map(([k,p])=>[k,read(p)]));
const arr = (a,label) => {if(!Array.isArray(a))throw Error('Missing array: '+label);return a;};
const docs=arr(data.library.documents,'library.documents');
const papers=arr(data.papers.papers,'papers.papers');
const reports=arr(data.reports.reports,'reports.reports');
const lenses=['global','federal','state','regional','county','municipal','institutional','neighborhood','block-street','community-group','household-individual'];
const dimensions=['story','report','fff','primary-sources','entities','timeline','top-down','bottom-up','geographic','related-issues','first-order','second-order','third-order','resource-flows','legal-authority','community-signals','counterevidence','scenarios','visuals','open-questions','corrections','monitoring','ai-test','publication'];
const seen=new Set();
const issues=[];
for (const ns of ['historical','connected']) {
 for(const r of arr(data[ns].issues,ns+'.issues')){
  if(typeof r.id!=='string'||!r.id)throw Error('Invalid ID in '+ns);
  const id=ns+':'+r.id;if(seen.has(id))throw Error('Duplicate '+id);seen.add(id);
  const mapped=(ns==='historical'?(Array.isArray(r.availableSourceUrls)?r.availableSourceUrls:[]):[r.source_url]).map(u=>typeof u==='string'?u:u?.url).filter(u=>typeof u==='string'&&/^https?:\/\//i.test(u));
  const links=docs.filter(d=>d.id!==id&&Array.isArray(d.recordIds)&&d.recordIds.includes(id));
  const paperIds=new Set(papers.map(p=>p.id));
  const exactPaperLinks=links.filter(d=>paperIds.has(d.id)||papers.some(p=>p.url===d.url));
  const curatedReports=reports.filter(p=>Array.isArray(p.issueIds)&&p.issueIds.includes(r.id));
  issues.push({id,title:r.title,category:r.category,sourceLeads:mapped,sourceReview:'not-assessed',
   explicitRelatedLibraryDocs:links.map(d=>({id:d.id,url:d.url,collections:d.collections})),
   explicitPaperLinks:exactPaperLinks.map(d=>d.id),
   explicitCuratedReportIds:curatedReports.map(p=>p.id),
   indexedEntityIds:ns==='connected'&&Array.isArray(r.edges)?r.edges.map(e=>e.entity_id).filter(Boolean):[],
   lenses:Object.fromEntries(lenses.map(k=>[k,'not-assessed'])),
   checks:Object.fromEntries(dimensions.map(k=>[k,'not-assessed'])),
   structuralFlags:{sourceLeadPresent:mapped.length>0,explicitPaperLinkPresent:exactPaperLinks.length>0,explicitLibraryLinkPresent:links.length>0,explicitCuratedReportPresent:curatedReports.length>0},
   note:'Unmatched metadata is a mapping gap, not proof that research does not exist.'
  });
 }
}
const byNamespace={};
for(const ns of ['historical','connected']){
 const rows=issues.filter(r=>r.id.startsWith(ns+':'));
 byNamespace[ns]={records:rows.length,sourceLeadPresent:rows.filter(r=>r.structuralFlags.sourceLeadPresent).length,explicitPaperLinkPresent:rows.filter(r=>r.structuralFlags.explicitPaperLinkPresent).length,explicitLibraryLinkPresent:rows.filter(r=>r.structuralFlags.explicitLibraryLinkPresent).length,explicitCuratedReportPresent:rows.filter(r=>r.structuralFlags.explicitCuratedReportPresent).length};
}
const output={schema:'qp.multiscale.structural-audit.v1',generatedAt:new Date().toISOString(),inputs:paths,sourceEditions:{historical:data.historical.publishedSnapshot,connected:data.connected.created,identity:data.identity.asOf,library:data.library.asOf},countBoundary:'Namespaced register records, NOT unique investigations; no merge or evidence verification performed.',byNamespace,identityCandidateCounts:data.identity.counts,libraryDocuments:docs.length,authoredPapers:papers.length,curatedReports:reports.length,issues};
console.log(JSON.stringify(output,null,2));
