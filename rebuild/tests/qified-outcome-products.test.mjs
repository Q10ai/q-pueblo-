import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {build}=require('../../public/v2/qified-product-core.js');
const doc={id:'issue:synthetic',title:'Synthetic public fixture',url:'/v2/now.html#test',edition:'2026-11-21',status:'Proposal',text:'Earlier reading'};
const featured={id:doc.id,asOf:'2026-11-21',decisionAt:'2026-12-01',publicAnswer:{answer:'A proposed change is under review.',impact:'Potential service effects.',facts:['Only a proposal is established.'],unknown:'Final outcome unknown.'},whoDecides:'Responsible board',sources:[{title:'Example source',url:'https://example.org/agenda'}],follow:['Check the adopted decision.'],risks:['Service effects remain uncertain.'],learning:{historic:'Read the dated sequence.',exercises:['Compare a proposal and a decision.'],verification:['Read the vote record.']},leap:{possiblePaths:[{title:'Option A',mechanism:'Test before implementing',potentialBenefit:'Possible benefit',potentialDownside:'Possible cost',risk:'Uncertain uptake',needs:'Official record',decisionAuthority:'Responsible board',sourceBound:'Illustrative analysis only'}],nextVerification:['Review the signed record.']}};
const make=(kind,extra={})=>build({kind,question:'What changes?',doc,featured,...extra});
test('all six products preserve source and evidence boundaries',()=>{
 for(const kind of ['mini','brief','learn','prepare','options']){
  const x=make(kind);assert.equal(x.state,'PROVISIONAL_LOCAL_PRODUCT');assert.match(x.text,/Final outcome unknown/);assert.match(x.text,/https:\/\/example\.org\/agenda/);assert.match(x.text,/No new source verification/);
 }
 assert.equal(make('prompt').state,'PORTABLE_PROMPT');
});
test('learning, preparation and options are distinct grounded products',()=>{
 assert.match(make('learn').text,/Compare a proposal and a decision/);
 assert.match(make('prepare').text,/2026-12-01/);
 assert.match(make('prepare').text,/Check the adopted decision/);
 assert.match(make('options').text,/Option A/);
 assert.match(make('options').text,/Decision authority: Responsible board/);
 assert.match(make('options').text,/not predictions or adopted actions/);
});
test('missing alternatives and mismatched evidence do not invent options',()=>{
 const x=make('options',{featured:{...featured,id:'different-record'}});
 assert.match(x.text,/Comparison gap/);assert.doesNotMatch(x.text,/Option A/);
 assert.equal(make('prepare',{doc:null}).state,'EVIDENCE_GAP');
 assert.equal(make('unknown').state,'PRODUCT_KIND_REQUIRED');
});
