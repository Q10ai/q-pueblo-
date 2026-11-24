/* Local filtering only. No geolocation, tracking, provider requests or stored searches. */
'use strict';
(() => {
 const input=document.getElementById('atlas-search'),status=document.getElementById('atlas-search-status');
 if(!input||!status)return;
 const groups=Array.from(document.querySelectorAll('[data-atlas-group]'));
 function update(){
  const words=input.value.trim().toLowerCase().split(/\s+/).filter(Boolean).slice(0,12);
  let matches=0;
  for(const group of groups){
   const hay=group.textContent.toLowerCase();
   const show=words.every(w=>hay.includes(w));
   group.hidden=!show;
   if(show)matches++;
  }
  status.textContent=matches+' of '+groups.length+' collections shown.'+(matches?'':' Try another subject or clear the search.');
 }
 input.addEventListener('input',update);
 for(const a of document.querySelectorAll('#atlas-directory a[href^="#atlas-"]')){
  a.addEventListener('click',()=>{input.value='';update();});
 }
 update();
})();
