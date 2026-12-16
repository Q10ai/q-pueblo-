// Q Pueblo EH adaptive analysis pilot. Simulation only, no network, telemetry, controls or actual geographic data.
// Run: node labs/eh-adaptive-mesh/water-pilot.js
// Compare fixed elevated, local, hierarchical and hierarchical hold. Activation is not measured energy.
// Base checkpoint: 6fde87abb46f694160eec9848d693a3e2fa6699c
// EH candidate overlay; do not promote or deploy based on these results. Baseline services never changed.
// Follow-up: geometry-specific topology, calibrated datasets, independent validation, operator review.
function pilot(){
 const N=64,T=120,R=100, scenarios=["local","district","regional","sensor-outage"], modes=["always","local","hierarchy","hold"];
 const groups=Array.from({length:8},(_,g)=>Array.from({length:8},(_,i)=>g*8+i));
 function rng(seed){let x=seed>>>0;return()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296}}
 function simulate(s,seed){
  const random=rng(seed), start=20+Math.floor(random()*20), end=start+30, g=Math.floor(random()*8), target=g*8+Math.floor(random()*8);
  const scores=Object.fromEntries(modes.map(m=>[m,{active:0,missed:0,incident:0,switches:0,unneeded:0}]));
  const prev=Object.fromEntries(modes.map(m=>[m,Array(N).fill(false)])), timers=Array(N).fill(0);
  for(let t=0;t<T;t++){
   const truth=Array.from({length:N},(_,i)=>t>=start&&t<end&&(s==="regional"?Math.floor(i/8)<4:s==="district"||s==="sensor-outage"?Math.floor(i/8)===g:i===target));
   const signal=truth.map((v,i)=>{const outage=s==="sensor-outage"&&t>=start+8&&t<start+20;const a=random()<(v?(outage?.1:.72):.008),b=random()<(v?(outage?.1:.68):.008);return Number(a)+Number(b)});
   const local=signal.map(v=>v>0);
   const districts=groups.map(ids=>ids.reduce((a,i)=>a+Number(local[i]),0)>=2);
   const broad=districts.filter(Boolean).length>=3;
   const hierarchical=local.map((v,i)=>v||districts[Math.floor(i/8)]||broad);
   const hold=hierarchical.map((v,i)=>{timers[i]=v?4:Math.max(0,timers[i]-1);return timers[i]>0});
   const states={always:Array(N).fill(true),local,hierarchy:hierarchical,hold};
   for(const m of modes)for(let i=0;i<N;i++){const a=states[m][i],v=truth[i],q=scores[m];q.active+=Number(a);q.incident+=Number(v);q.missed+=Number(v&&!a);q.unneeded+=Number(a&&!v);q.switches+=Number(a!==prev[m][i]);prev[m][i]=a}
  }return scores
 }
 const results={};
 for(let j=0;j<scenarios.length;j++){const s=scenarios[j];const total=Object.fromEntries(modes.map(m=>[m,{active:0,missed:0,incident:0,switches:0,unneeded:0}]));for(let k=0;k<R;k++){const one=simulate(s,1000*j+k+1);for(const m of modes)for(const key of Object.keys(total[m]))total[m][key]+=one[m][key]}
 results[s]=Object.fromEntries(modes.map(m=>[m,{activation_pct:+(100*total[m].active/(N*T*R)).toFixed(2),missed_pct:+(100*total[m].missed/total[m].incident).toFixed(2),switches_per_run:total[m].switches/R,...total[m]}]));
 }
 const checks=[];
 for(const s of scenarios){const a=results[s];checks.push(a.always.activation_pct===100&&a.always.missed_pct===0,a.hold.missed<=a.hierarchy.missed,a.hierarchy.missed<=a.local.missed,a.hold.active>=a.hierarchy.active, modes.every(m=>a[m].active<=N*T*R&&a[m].missed<=a[m].incident&&a[m].active===a[m].incident-a[m].missed+a[m].unneeded))}
 if(checks.some(x=>!x))throw new Error("Invariant failure");
 return {config:{N,T,R,scenarios,modes,hold_ticks:4,synthetic:true},checks:{passed:checks.length,total:checks.length},results}
}
console.log(JSON.stringify(pilot(),null,2));
