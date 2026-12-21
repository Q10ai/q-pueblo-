'use strict';
const form=document.getElementById('econ'), result=document.getElementById('result');
const usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
function calculate(){if(!form.checkValidity())return;const v=n=>form.elements.namedItem(n).valueAsNumber;const payroll=v('jobs')*v('wage'),initial=payroll*v('local')/100*v('spend')/100,total=initial/(1-v('retain')/100);if(![payroll,initial,total].every(Number.isFinite))return;result.textContent='Gross payroll: '+usd.format(payroll)+'; initial local spending: '+usd.format(initial)+'; subsequent spending: '+usd.format(total-initial)+'; cumulative spending transactions: '+usd.format(total)+'.';}
form.querySelector('fieldset').disabled=false;
form.addEventListener('submit',e=>{e.preventDefault();calculate();});form.addEventListener('reset',()=>setTimeout(calculate,0));
