(function(root){'use strict';
function calculate({revenue,savings,cost,opening}){const values=[revenue,savings,cost,opening];if(!values.every(Number.isFinite)||revenue<0||revenue>100||savings<0||savings>100||cost<0||cost>1000||opening<0||opening>22)throw RangeError('Scenario outside allowed bounds');const annual=1.26-122.67*revenue/100-9.81*(1-savings/100)-cost;return {annual,ending:.90+annual-opening};}
if(typeof module!=='undefined'&&module.exports){module.exports={calculate};return;}
const form=document.getElementById('qp-budget-model'),output=document.getElementById('qp-budget-result');if(!form||!output)return;
const money=n=>(n<0?'−':'+')+'$'+Math.abs(n).toFixed(4)+'M';form.addEventListener('submit',e=>{e.preventDefault();try{const values=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,Number(v)]));const r=calculate(values);output.textContent='Illustrative annual result: '+money(r.annual)+'; ending budgetary balance: '+money(r.ending)+'. Not a forecast.';}catch{output.textContent='Enter valid assumptions within the shown bounds.';}});
})(typeof window==='undefined'?globalThis:window);
