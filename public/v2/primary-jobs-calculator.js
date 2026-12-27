'use strict';
const form=document.getElementById('econ'), result=document.getElementById('result');
const usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
function calculate(){if(!form.checkValidity())return;const v=n=>form.elements.namedItem(n).valueAsNumber;const payroll=v('jobs')*v('wage'),initial=payroll*v('local')/100*v('spend')/100,total=initial/(1-v('retain')/100);if(![payroll,initial,total].every(Number.isFinite))return;result.textContent='Gross payroll: '+usd.format(payroll)+'; initial local spending: '+usd.format(initial)+'; subsequent spending: '+usd.format(total-initial)+'; cumulative spending transactions: '+usd.format(total)+'.';}
form.querySelector('fieldset').disabled=false;
form.addEventListener('submit',e=>{e.preventDefault();calculate();});form.addEventListener('reset',()=>setTimeout(calculate,0));

function localCirculation(amount,rate,rounds){
 if(!Number.isFinite(amount)||amount<0||amount>1e9||!Number.isInteger(rate)||rate<0||rate>100||!Number.isInteger(rounds)||rounds<1||rounds>20)throw new RangeError('Invalid scenario');
 const values=[]; let value=amount,total=0; for(let i=0;i<rounds;i++){values.push(value);total+=value;value*=rate/100;}
 return {values,total,additional:total-amount,multiplier:amount===0?null:total/amount};
}
const flowForm=document.getElementById('flow');
if(flowForm){
 const cents=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2});
 const showFlow=()=>{if(!flowForm.checkValidity())return;const v=n=>flowForm.elements.namedItem(n).valueAsNumber;const x=localCirculation(v('amount'),v('rate'),v('rounds'));document.getElementById('flow-result').textContent='Cumulative transactions: '+cents.format(x.total)+'; additional modeled transactions: '+cents.format(x.additional)+'; multiplier: '+(x.multiplier===null?'Not defined for zero initial spending':x.multiplier.toFixed(2)+'×')+'.';const list=document.getElementById('flow-rounds');list.replaceChildren(...x.values.map(n=>{const item=document.createElement('li');item.textContent=cents.format(n);return item;}));};
 flowForm.querySelector('fieldset').disabled=false;flowForm.addEventListener('submit',e=>{e.preventDefault();showFlow();});flowForm.addEventListener('reset',()=>setTimeout(showFlow,0));
}
