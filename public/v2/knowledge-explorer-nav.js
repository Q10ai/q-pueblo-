// Reveal existing homepage sections when an old fragment is opened.
"use strict";
(()=>{
function reveal(){
 let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
 if(!id)return;
 const el=document.getElementById(id);if(!el)return;
 let changed=false;
 for(let p=el;p;p=p.parentElement){if(p.tagName==="DETAILS"&&!p.open){p.open=true;changed=true;}}
 if(changed)requestAnimationFrame(()=>el.scrollIntoView({block:"start"}));
}
window.addEventListener("hashchange",reveal);
reveal();
})();
