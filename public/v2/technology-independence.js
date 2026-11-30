'use strict';
const costForm=document.getElementById('cost-form');
const result=document.getElementById('cost-result');
const usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const total=(years,amounts)=>amounts[0]+years*amounts[1]+amounts[2]+amounts[3];
costForm.addEventListener('submit',event=>{
 event.preventDefault();
 const years=document.getElementById('years').valueAsNumber;
 const read=key=>['upfront','annual','parallel','exit'].map(k=>document.getElementById(key+'-'+k).valueAsNumber);
 const stay=read('stay'),change=read('switch');
 if(!Number.isInteger(years)||years<1||years>30||[...stay,...change].some(n=>!Number.isFinite(n)||n<0||n>1e11)){
  result.textContent='Enter valid nonnegative amounts for both options; use zero only if the cost is known to be zero.';return;
 }
 const a=total(years,stay),b=total(years,change),difference=Math.round((b-a)*100)/100;
 result.textContent='Stay: '+usd.format(a)+'; change: '+usd.format(b)+'. '+(difference===0?'Equal nominal cost.':(difference>0?'Change costs ':'Stay costs ')+usd.format(Math.abs(difference))+' more over '+years+' years.')+' Cost alone does not establish the best choice.';
});
