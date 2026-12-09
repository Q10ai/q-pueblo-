// All controls are local; reading works when JS is unavailable.
(()=>{const root=document.documentElement,status=document.getElementById('reader-status');let size=100;
const say=t=>{if(status)status.textContent=t};
for(const b of document.querySelectorAll('[data-size-step]'))b.addEventListener('click',()=>{size=Math.min(200,Math.max(100,size+Number(b.dataset.sizeStep)));root.dataset.size=String(size);say('Text size '+size+' percent')});
document.getElementById('reader-theme')?.addEventListener('click',()=>{const dark=root.dataset.theme==='dark'||(!root.dataset.theme&&matchMedia('(prefers-color-scheme: dark)').matches);root.dataset.theme=dark?'light':'dark';say(dark?'Light theme':'Dark theme')});
document.getElementById('reader-print')?.addEventListener('click',()=>window.print());
for(const b of document.querySelectorAll('.toolbar button'))b.hidden=false;
})();