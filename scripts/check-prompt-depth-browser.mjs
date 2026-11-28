import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const nodes=new Map();
function get(id){if(!nodes.has(id))nodes.set(id,{value:'',checked:true,disabled:false,hidden:true,textContent:'',events:{},classList:{add(){},remove(){}},addEventListener(k,f){this.events[k]=f},querySelectorAll(){return []},removeAttribute(){},setAttribute(){},focus(){},select(){},reset(){}});return nodes.get(id);}
const f=get('qp-prompt-form'),out=get('qp-prompt-output');
get('qp-prompt-audience').value='general';get('qp-prompt-format').value='summary';
const source=readFileSync(new URL('../public/v2/prompt-builder.js',import.meta.url),'utf8');
runInNewContext(source,{document:{getElementById:get},navigator:{},URL});
function build(goal,q){get('qp-prompt-goal').value=goal;get('qp-prompt-question').value=q;f.events.submit({preventDefault(){}});return out.value;}
const p=build('research','Check a city budget');
assert.match(p,/Depth without expansion/);assert.match(p,/Check a city budget/);assert.match(p,/measurable acceptance criteria/);assert.match(p,/independent sources or executable tests/);assert.match(p,/Human control/);assert.match(p,/Meaning checks: Define the metric or concept/);
assert.doesNotMatch(build('learn','What is a budget?'),/Depth without expansion/);
get('qp-prompt-context').value='c'.repeat(220);get('qp-prompt-constraints').value='x'.repeat(600);
const max=build('q10','q'.repeat(1600));assert.ok(max.length<=4900);assert.match(max,/Human control/);
console.log('PASS browser-logic prompt checks; DOM shim, not browser certification');

for(const id of ["reverse_engineer","connect","forecast","blindspots","framework","expertise","simulate","opportunities"]){const p=build(id,'  Check budget\ncarefully  ');assert.ok(p.includes('  Check budget\ncarefully  ')&&p.includes('Human control')&&p.includes('Depth without expansion'));}
for(const id of ['constructor','__proto__','/PUBLISH','bad'])assert.equal(build(id,'Test'),'');
for(const q of ['', ' ', 'x'.repeat(1601)])assert.equal(build('learn',q),'');
