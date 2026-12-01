/* Fictional educational resource-allocation game. No real-world inputs,
 * network calls, tracking, predictions, or authority to act. */
'use strict';
(() => {
 const cases=Object.freeze({
  weather:[7,8,6],utility:[6,9,7],economic:[8,6,8],health:[9,7,6],digital:[5,8,9]
 });
 const categories=['Immediate assistance','Service continuity','Recovery preparation'];
 const baseline=[3,3,3], budget=12;
 function simulate(scenario,allocation){
  if(!Object.hasOwn(cases,scenario)||!Array.isArray(allocation)||allocation.length!==3||
     allocation.some(v=>!Number.isInteger(v)||v<0||v>budget)||allocation.reduce((a,b)=>a+b,0)>budget)
   throw new Error('Choose a scenario and allocate no more than 12 whole tokens.');
  const demand=cases[scenario];
  const rows=demand.map((need,i)=>({category:categories[i],need,capacity:baseline[i]+allocation[i],
   met:Math.min(need,baseline[i]+allocation[i]),gap:Math.max(0,need-baseline[i]-allocation[i])}));
  return {scenario,rows,remaining:budget-allocation.reduce((a,b)=>a+b,0),
   gap:rows.reduce((s,r)=>s+r.gap,0),status:'ILLUSTRATIVE_NOT_FORECAST'};
 }
 if(typeof module==='object'&&module.exports){module.exports={simulate};return;}
 const $=id=>document.getElementById(id), root=$('atlas-sandbox');
 if(!root)return;
 const fields=['aid','continuity','recovery'].map(x=>$('sandbox-'+x));
 const scenario=$('sandbox-scenario'),status=$('sandbox-status'),body=$('sandbox-results');
 const choices=Array.from(root.querySelectorAll('[data-sandbox-choice]'));
 const syncChoices=()=>choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sandboxChoice===scenario.value)));
 for(const b of choices)b.addEventListener('click',()=>{scenario.value=b.dataset.sandboxChoice;syncChoices();status.textContent='Story selected. Choose how to distribute your tokens, then run the simulation.';});
 scenario.addEventListener('change',syncChoices);
 let previous=null;
 function render(){
  try{
   if(fields.some(f=>!f.validity.valid||f.value===''))throw new Error('Enter a whole number from 0 to 12 in each field.');
   const result=simulate(scenario.value,fields.map(f=>Number(f.value)));
   body.replaceChildren();
   for(const r of result.rows){
    const tr=document.createElement('tr');
    for(const [i,v] of [r.category,r.need,r.capacity,r.met,r.gap].entries()){
     const td=document.createElement(i===0?'th':'td');if(i===0)td.scope='row';td.textContent=String(v);tr.append(td);
    }body.append(tr);
   }
   const compare=previous&&previous.scenario===result.scenario?' Previous same-scenario unmet units: '+previous.gap+'.':'';
   status.textContent='Unmet fictional units: '+result.gap+'. Tokens left: '+result.remaining+'.'+compare+' Lower unmet units in this toy model do not establish better real-world outcomes.';
   previous=result;
  }catch(e){body.replaceChildren();status.textContent=e.message;}
 }
 $('sandbox-run').addEventListener('click',render);
 $('sandbox-reset').addEventListener('click',()=>{scenario.value='weather';syncChoices();fields.forEach(f=>f.value='4');previous=null;body.replaceChildren();status.textContent='Reset. Choose allocations and run the model.';});
})();
