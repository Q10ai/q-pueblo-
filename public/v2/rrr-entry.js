/* RRR entry: no external submission or storage. */
'use strict';
(()=>{
 const q=document.getElementById('rrr-query'),jump=document.getElementById('rrr-prompt-link'),field=document.getElementById('qp-prompt-question'),ask=document.getElementById('qp-prompt-ask-q');
 const suggestion=document.getElementById('rrr-suggestion');
 suggestion?.addEventListener('change',()=>{if(!q||!suggestion.value)return;q.value=suggestion.value;q.dispatchEvent(new Event('input',{bubbles:true}));q.focus();suggestion.selectedIndex=0;});
 jump?.addEventListener('click',()=>{if(q?.value.trim()&&field){field.value=q.value.trim();field.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('qp-prompt-build')?.click();}});
 ask?.addEventListener('click',()=>{const question=field?.value.trim();if(!question){field?.focus();return;}if(question.length>180){const s=document.getElementById('qp-prompt-status');if(s)s.textContent='Ask Q supports questions up to 180 characters. Shorten the original question, or use your full prompt in another AI.';field.focus();return;}const p=new URLSearchParams({q:question});location.assign('/v2/kos/ask.html?'+p.toString());});
})();

/* Local-only artwork recovery and guided contact drafts. No network submission or storage. */
(()=>{
 const sheets=new Map();
 for(const img of document.querySelectorAll('.qp-news-picture,.qp-visual-picture,.qp-contact-picture,.qp-original-scene')){
  const recover=()=>img.classList.add('qp-art-failed');
  img.addEventListener('error',recover,{once:true});
  if(img instanceof HTMLImageElement){if(img.complete&&!img.naturalWidth)recover();continue;}
  const url=img.querySelector('svg image')?.getAttribute('href')||getComputedStyle(img).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
  if(!url){recover();continue;}
  if(!sheets.has(url)){const loader=new Image();sheets.set(url,new Promise(resolve=>{loader.onload=()=>resolve(true);loader.onerror=()=>resolve(false);loader.src=url;}));}
  sheets.get(url).then(ok=>{if(!ok)recover();});
 }
 for(const guide of document.querySelectorAll('.qp-contact-guide')){
  const subject=guide.querySelector('.qp-contact-subject'),message=guide.querySelector('.qp-contact-message'),mail=guide.querySelector('.qp-contact-mail'),copy=guide.querySelector('.qp-contact-copy'),status=guide.querySelector('.qp-contact-status');
  if(!subject||!message||!mail||!copy||!status)continue;
  const recipient=guide.dataset.recipient||'Q10pueblo@gmail.com';
  if(!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(recipient))continue;
  const update=()=>{
   const base='mailto:'+recipient+'?subject='+encodeURIComponent(subject.value.replace(/[\r\n]/g,' ').trim());
   const url=base+'&body='+encodeURIComponent(message.value);
   const tooLong=url.length>1800;
   mail.href=tooLong?base:url;
   status.textContent=tooLong?'This draft may exceed email link limits. Copy your message before opening your email app.':'Edit your message, then copy it or open your email app. Nothing is sent here.';
  };
  subject.addEventListener('input',update);
  message.addEventListener('input',update);
  copy.addEventListener('click',async()=>{
   const text='To: '+recipient+'\nSubject: '+subject.value+'\n\n'+message.value;
   try{
    if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');
    await navigator.clipboard.writeText(text);
    status.textContent='Draft copied. Paste it into your preferred email service and review before sending.';
   }catch{
    message.focus();message.select();
    status.textContent='Automatic copy is unavailable. Copy the selected message; the address and subject are above.';
   }
  });
  update();
 }
})();
