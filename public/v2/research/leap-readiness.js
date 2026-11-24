/* LEAP readiness: transparent local planning, not a permission or prediction engine. */
(function(root){'use strict';
const dimensions=Object.freeze(['knowledge','capability','preparation','environment','safety','authority']);
const states=Object.freeze(['unknown','not-ready','ready']);
function assess(input){
 if(!input||typeof input!=='object')throw TypeError('Assessment required');
 const goal=typeof input.goal==='string'?input.goal.trim().slice(0,300):'';
 const measure=typeof input.measure==='string'?input.measure.trim().slice(0,300):'';
 const checks=dimensions.map(key=>{
  const item=input.checks?.[key];
  const state=states.includes(item?.state)?item.state:'unknown';
  const evidence=typeof item?.evidence==='string'?item.evidence.trim().slice(0,500):'';
  return {key,state:state==='ready'&&!evidence?'unknown':state,evidence};
 });
 const blockers=checks.filter(c=>c.state!=='ready').map(c=>({dimension:c.key,state:c.state}));
 const outcome=!goal||!measure?'DEFINE_GOAL':blockers.length?'PREPARE':'SELF_ASSESSED_READY_FOR_REVIEW';
 return {schema:'qp.leap.readiness.v1',goal,measure,checks,blockers,outcome,authorized:false,executed:false,accomplishmentVerified:false};
}
const api=Object.freeze({dimensions,assess});
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.QPLeap=api;
})(typeof window==='undefined'?globalThis:window);
