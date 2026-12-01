'use strict';
(() => {
 const get=id=>document.getElementById(id), form=get('review-form'), result=get('review-result');
 if(!form||!result)return;
 const day=86400000;
 const dateMinus=(s,n)=>new Date(Date.parse(s+'T00:00:00Z')-n*day).toISOString().slice(0,10);
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const states=Array.from({length:8},(_,i)=>get('e'+i).value);
  const count=k=>states.filter(s=>s===k).length;
  const messages=['Evidence: '+count('verified')+' reviewer-verified of 8; '+count('partial')+' partial, '+count('missing')+' known gaps, '+count('unknown')+' unknown. No overall safety certification.'];
  const renewal=get('renewal').value,notice=get('notice').valueAsNumber,buffer=get('buffer').valueAsNumber;
  if(renewal||get('notice').value){
   if(/^\d{4}-\d{2}-\d{2}$/.test(renewal)&&Number.isFinite(Date.parse(renewal+'T00:00:00Z'))&&Number.isInteger(notice)&&notice>=0&&notice<=1095&&Number.isInteger(buffer)&&buffer>=0&&buffer<=1095){
    messages.push('Illustrative notice date: '+dateMinus(renewal,notice)+'. Internal preparation target: '+dateMinus(renewal,notice+buffer)+'. Verify contract and legal calculation.');
   }else messages.push('Renewal planning incomplete: enter a date and valid notice and preparation days.');
  }
  const allowed=get('allowed').valueAsNumber,expected=get('expected').valueAsNumber;
  if(get('allowed').value||get('expected').value){
   if(Number.isFinite(allowed)&&allowed>=0&&Number.isFinite(expected)&&expected>=0)messages.push(expected>allowed?'Scenario exceeds tolerable interruption by '+(expected-allowed)+' hours; redesign fallback before cutover.':'Scenario is within the stated interruption limit; recovery must still be tested.');
   else messages.push('Enter both nonnegative interruption estimates to compare.');
  }
  result.textContent=messages.join(' ');
 });
})();
