(()=>{'use strict';const input=document.getElementById('resource-search'),status=document.getElementById('resource-status'),groups=[...document.querySelectorAll('.resource-group')];if(!input||!status)return;
const norm=s=>s.toLowerCase().trim();
function apply(){
 const terms=norm(input.value).split(/\s+/).filter(Boolean);let count=0,rows=0;
 for(const group of groups){const heading=norm(group.querySelector('h2').textContent+' '+group.dataset.keywords);let matches=0;
  for(const lane of group.querySelectorAll('.qp-resource-lane')){let laneMatches=0;
   for(const row of lane.querySelectorAll(':scope > ul > li')){const copy=row.cloneNode(true);copy.querySelectorAll('.resource-facts').forEach(d=>d.remove());const content=heading+' '+norm(copy.textContent);row.hidden=!terms.every(term=>content.includes(term));if(!row.hidden){matches++;laneMatches++;rows++;}}
   lane.hidden=laneMatches===0;if(terms.length&&laneMatches)lane.open=true;if(!terms.length)lane.open=lane===group.querySelector('.qp-resource-lane');
  }
  group.hidden=matches===0;if(matches)count++;
 }status.textContent=terms.length?count+' matching categories, '+rows+' displayed resource appearances (providers may repeat). '+(rows?'Open a resource to check its access details.':'No matching resource. Use the alternatives below or contact 211.'):'All categories shown. Open backup routes when needed. Search stays on this device.';
}
input.addEventListener('input',apply);
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{const target=document.getElementById(a.getAttribute('href').slice(1));if(target?.classList.contains('resource-group')&&input.value){input.value='';apply();}}));
})();
