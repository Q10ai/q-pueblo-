import test from 'node:test';
import assert from 'node:assert/strict';
import {renderPaperPdf} from '../../scripts/project-shareable-pdfs.mjs';
test('PDF has a valid object table, pages, source links, edition and readable text',()=>{
 const p={title:'County budget – review',edition:'2026-12-09',status:'Proposal, not adopted',url:'/v2/research/test.html',text:('Evidence — $123 (estimate). → ≈\n').repeat(110),sources:[{title:'Original record',url:'https://example.org/record?year=2026'}]};
 const b=renderPaperPdf(p),s=b.toString('ascii');
 assert(s.startsWith('%PDF-1.4\n'));assert(s.endsWith('%%EOF\n'));assert.match(s,/\/Count [2-9]/);assert(s.includes('Proposal, not adopted'));assert(s.includes('https://example.org/record?year=2026'));assert(s.includes('/Subtype /Link'));assert(s.includes('Source text SHA-256'));
 const x=Number(s.match(/startxref\n(\d+)/)[1]);assert.equal(s.slice(x,x+4),'xref');
 const table=s.slice(x).split('\n');const n=Number(table[1].split(' ')[1]);for(let i=1;i<n;i++){const off=Number(table[2+i].slice(0,10));assert(s.slice(off).startsWith(i+' 0 obj\n'));}
 assert.deepEqual(renderPaperPdf(p),b);
 const blocked=renderPaperPdf({...p,sources:[{title:'unsafe',url:'javascript:alert(1)'}]}).toString('ascii');assert(blocked.includes('Destination withheld'));assert(!blocked.includes('javascript:alert'));
});
