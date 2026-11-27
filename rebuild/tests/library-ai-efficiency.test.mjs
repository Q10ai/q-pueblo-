import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
function calculate(values,valid=true){
 let submit;const output={textContent:''};
 const fields=Object.fromEntries(['tasks','hours','reuse','maintenance'].map((k,i)=>[k,{valueAsNumber:values[i]}]));
 const form={reportValidity:()=>valid,addEventListener:(_,fn)=>{submit=fn;}};
 const document={getElementById:id=>id==='library-ee-form'?form:id==='ee-result'?output:fields[id]};
 vm.runInNewContext(fs.readFileSync('public/v2/library-ai-efficiency.js','utf8'),{document});
 let prevented=false;submit({preventDefault:()=>{prevented=true;}});assert(prevented);return output.textContent;
}
test('local library reuse model includes maintenance and negative savings',()=>{
 assert.match(calculate([100,10,50,20]),/candidate 520 hours; net hours saved 480/);
 assert.match(calculate([100,10,0,20]),/net hours saved -20/);
 assert.match(calculate([100,10,100,0]),/candidate 0 hours; net hours saved 1,000/);
});
test('invalid and nonfinite library model inputs cannot produce a saving',()=>{
 for(const a of [[0,1,50,0],[1.5,1,50,0],[1,Infinity,50,0],[1,1,101,0],[1,1,10,-1]])assert.match(calculate(a),/Enter valid values/);
 assert.equal(calculate([1,1,50,0],false),'');
});
test('library model and worksheet are in the clean v2 asset tree',()=>{
 const page=fs.readFileSync('public/v2/research/library-ai-governed-intelligence.html','utf8');
 assert(page.includes('/v2/library-ai-efficiency.js'));assert(page.includes('/v2/library-ai-evaluation.csv'));
 assert(fs.existsSync('public/v2/library-ai-evaluation.csv'));
 const source=fs.readFileSync('public/v2/library-ai-efficiency.js','utf8');
 assert(!/\b(?:fetch|XMLHttpRequest|WebSocket|localStorage|sessionStorage)\s*(?:\(|\.)/.test(source));
});
