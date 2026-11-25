/* Q Pueblo local educational scenarios. No network, personal data or decision authority. */
(function(root){
'use strict';
const cases=Object.freeze({
 county:Object.freeze({title:'County budget sensitivity',label:'Hypothetical revenue shortfall (%)',min:0,max:20,step:0.1,initial:1,assumptions:'Reported preliminary resources $122.67M; reported annual surplus $1.26M. Hold all other amounts constant.',boundary:'Conditional proposal-stage arithmetic, not adopted budget, cash balance, actual service impact or deficit forecast.',source:'/v2/research/county-budget-recovery-2026.html',update:'/v2/kos/kos.html#delta-county-budget-2027'}),
 jail:Object.freeze({title:'Jail daily-rate comparison',label:'Hypothetical occupied bed-days',min:0,max:36500,step:1,initial:3650,assumptions:'Compare the reported $77.16 and $83.47 daily-rate scenarios using the same fictional bed-days.',boundary:'Not a verified contract, total detention cost, utilization forecast or public-safety outcome.',source:'/v2/research/municipal-jail-2026-11-24.html',update:'/v2/kos/kos.html#delta-municipal-jail'}),
 falcon:Object.freeze({title:'Falcon incentive sensitivity',label:'Hypothetical job realization (%)',min:1,max:100,step:1,initial:80,assumptions:'Hold reported potential cash incentive of $15.2M constant; compare against 293 projected jobs multiplied by the hypothetical realization share.',boundary:'Uses continuous job-equivalents, not actual integer jobs. Not approval, payment, fiscal return, job delivery or prediction.',source:'/v2/research/project-falcon-2026-11-24.html',update:'/v2/kos/kos.html#delta-regional-jobs-coordination-2027'})
});
function calculate(id,value){
 const spec=Object.hasOwn(cases,id)?cases[id]:null;
 if(!spec||typeof value!=='number'||!Number.isFinite(value)||value<spec.min||value>spec.max||(id==='jail'&&!Number.isInteger(value)))return {state:'INVALID_INPUT'};
 if(id==='county')return {state:'SCENARIO',id,value,result:1260000-122670000*value/100,unit:'USD residual annual operating surplus',formula:'1,260,000 − 122,670,000 × percentage / 100'};
 if(id==='jail'){const low=value*7716,high=value*8347;return {state:'SCENARIO',id,value,result:(high-low)/100,low:low/100,high:high/100,unit:'USD difference in rate-only cost',formula:'bed-days × (83.47 − 77.16)'};}
 const jobs=293*value/100;return {state:'SCENARIO',id,value,result:15200000/jobs,jobs,unit:'USD per hypothetical job-equivalent',formula:'15,200,000 / (293 × percentage / 100)'};
}
function exportNote(id,value,note=''){
 const r=calculate(id,value);if(r.state!=='SCENARIO')return '';
 const c=cases[id];const n=typeof note==='string'?note.slice(0,1600):'';
 return ['Q Pueblo civic learning scenario — November 24, 2026 source edition',c.title,'Hypothetical input: '+value,'Formula: '+r.formula,'Result: '+r.result.toFixed(2)+' '+r.unit,'Assumptions: '+c.assumptions,'Boundary: '+c.boundary,'Source: https://qpueblo.pages.dev'+c.source,'Recorded update: https://qpueblo.pages.dev'+c.update,'My personal reflection (not verified evidence; not submitted):\n'+n].join('\n\n');
}
const api=Object.freeze({cases,calculate,exportNote});if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.QPEmpowerment=api;
})(typeof window==='undefined'?globalThis:window);
