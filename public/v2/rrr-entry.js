/* RRR entry: no external submission or storage. */
'use strict';
(()=>{
 const q=document.getElementById('rrr-query'),jump=document.getElementById('rrr-prompt-link'),field=document.getElementById('qp-prompt-question'),ask=document.getElementById('qp-prompt-ask-q');
 const suggestion=document.getElementById('rrr-suggestion');
 suggestion?.addEventListener('change',()=>{if(!q||!suggestion.value)return;q.value=suggestion.value;q.dispatchEvent(new Event('input',{bubbles:true}));q.focus();suggestion.selectedIndex=0;});
 jump?.addEventListener('click',()=>{if(q?.value.trim()&&field){field.value=q.value.trim();field.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('qp-prompt-build')?.click();}});
 ask?.addEventListener('click',()=>{const question=field?.value.trim();if(!question){field?.focus();return;}if(question.length>180){const s=document.getElementById('qp-prompt-status');if(s)s.textContent='Ask Q supports questions up to 180 characters. Shorten the original question, or use your full prompt in another AI.';field.focus();return;}const p=new URLSearchParams({q:question});location.assign('/v2/kos/ask.html?'+p.toString());});
})();
