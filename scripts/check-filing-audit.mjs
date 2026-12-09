import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
const m=JSON.parse(readFileSync('rebuild/research/2026-12-08-filing-audit-r2.json','utf8'));
const inputs={};
for(const input of m.inputs){const bytes=readFileSync(input.path);const blob=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');assert.equal(blob,input.blob,'Source changed; refresh filing audit: '+input.path);inputs[input.key]=JSON.parse(bytes);}
const exact=(rows,keys,label)=>{assert.equal(rows.length,keys.length,label+' count');assert.equal(new Set(rows).size,rows.length,label+' duplicate');assert.deepEqual([...rows].sort(),[...keys].sort(),label+' identity set');};
exact(m.issues.map(x=>x.ref),[...inputs.hist.issues.map(x=>'historical:'+x.id),...inputs.graph.issues.map(x=>'connected:'+x.id)],'issues');
exact(m.entities.map(x=>x.id),inputs.graph.entities.map(x=>x.id),'entities');
exact(m.reports.map(x=>x.id),inputs.reports.reports.map(x=>x.id),'reports');
exact(m.papers.map(x=>x.id),inputs.papers.papers.map(x=>x.id),'papers');
exact(m.subjects.map(x=>x.slug),inputs.subjects.subjects.map(x=>x.slug),'subjects');
exact(m.entryStories.map(x=>x.slug),inputs.stories.entries.map(x=>x.slug),'entry stories');
exact(m.living.map(x=>x.id),inputs.living.rows.map(x=>x.id),'living');
const issues=new Set(m.issues.map(x=>x.ref)),entities=new Set(m.entities.map(x=>x.id)),reports=new Set(m.reports.map(x=>x.id));
for(const row of m.issues){for(const id of row.entityIds)assert(entities.has(id));for(const id of row.reportIds)assert(reports.has(id));}
for(const row of m.entities)for(const id of row.issueRefs)assert(issues.has(id));
for(const row of m.reports)for(const id of row.issueRefs){assert(issues.has(id));assert(m.issues.find(x=>x.ref===id).reportIds.includes(row.id));}
for(const row of [...m.reports,...m.papers,...m.living])if(row.routeState==='REPOSITORY_PRESENT')assert(existsSync('public'+row.route),row.route);
for(const row of m.papers)if(row.downloadState==='REPOSITORY_PRESENT')assert(existsSync('public'+row.download),row.download);
assert.equal(m.checks.unresolvedGraphEntityRefs.length,0);assert.equal(m.checks.unresolvedReportRefs.length,0);
assert.equal(m.counts.identityCrosswalk,inputs.cross.rows.length);assert.equal(m.counts.sourceUrls,inputs.sources.sources.length);
assert.equal(m.counts.libraryRecords,inputs.library.documents.length);
console.log(JSON.stringify({result:'PASS structural filing snapshot only',counts:m.counts},null,2));
