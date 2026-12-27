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
// Open these two T.A.C.O. destinations even when the same fragment is selected twice.
document.addEventListener("click",event=>{
 const link=event.target.closest?.('a[href="#this-week"],a[href="#qp-home-help"]');
 if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 const target=document.getElementById(link.getAttribute("href").slice(1));
 if(target?.tagName==="DETAILS")target.open=true;
});
reveal();
})();


// Q Knowledge Explorer: read-only, context-preserving disclosure of existing public report sections.
// Reuses the public reading pattern without generated answers, storage or third-party calls.
(()=>{
 const guide=document.querySelector('[data-ke-question-guide]');
 if(!guide||!('HTMLDialogElement' in window)||typeof HTMLDialogElement.prototype.showModal!=='function')return;
 const links=[...guide.querySelectorAll('a[data-ke-question]')];
 const article=guide.closest('main');
 if(!article)return;
 const create=(tag,text,cls)=>{
  const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el;
 };
 const dialog=create('dialog',null,'ke-sheet');
 dialog.setAttribute('aria-labelledby','ke-sheet-title');
 const header=create('div',null,'ke-sheet-header');
 const close=create('button','Close','ke-sheet-close');close.type='button';
 const title=create('h2','Explore this report');title.id='ke-sheet-title';
 header.append(title,close);
 const info=create('p','From this dated report, not a new AI answer.','ke-sheet-note');
 const body=create('div',null,'ke-sheet-content');
 const actions=create('div',null,'ke-sheet-actions');
 const full=create('a','Read in the full report');full.className='ke-sheet-full';
 const more=create('nav',null,'ke-sheet-related');more.setAttribute('aria-label','More questions from this report');
 actions.append(full,more);
 const scroll=create('div',null,'ke-sheet-scroll');scroll.append(info,body,actions);
 dialog.append(header,scroll);document.body.append(dialog);
 let opener=null;
 const resolve=link=>{
  const href=link.getAttribute('href')||'';
  if(!/^#[a-zA-Z0-9_-]+$/.test(href))return null;
  const node=document.getElementById(href.slice(1));
  return node&&article.contains(node)&&!guide.contains(node)&&/^(H2|SECTION)$/.test(node.tagName)?node:null;
 };
 // Copy the exact existing section, stopping at the next peer heading. Original remains in place.
 function fragment(target){
  const result=document.createDocumentFragment();
  const nodes=[target];
  if(target.tagName==='H2'){
   for(let n=target.nextElementSibling;n&&!/^H[12]$/.test(n.tagName);n=n.nextElementSibling)nodes.push(n);
  }
  for(const node of nodes){
   const clone=node.cloneNode(true);
   for(const item of [clone,...clone.querySelectorAll('*')]){
    item.removeAttribute('id');item.removeAttribute('name');
    for(const attr of [...item.attributes])if(attr.name.startsWith('on'))item.removeAttribute(attr.name);
   }
   clone.querySelectorAll('script,style,iframe,object,embed,form,button,input,select,textarea').forEach(el=>el.remove());
   if(!/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|FORM|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(clone.tagName))result.append(clone);
  }
  for(const table of [...result.querySelectorAll('table')]){
   const wrap=create('div',null,'ke-sheet-table');wrap.tabIndex=0;
   wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Scrollable data table');
   table.before(wrap);wrap.append(table);
  }
  return result;
 }
 function open(link){
  const target=resolve(link);if(!target)return false;
  const copied=fragment(target);
  if(!copied.childNodes.length)return false;
  const already=dialog.open;
  if(!already)opener=link;
  title.textContent=link.textContent.trim();
  body.replaceChildren(copied);full.href=link.getAttribute('href');
  more.replaceChildren(create('h3','Explore another question'));
  for(const original of links){
   if(original.getAttribute('href')===link.getAttribute('href'))continue;
   const next=create('a',original.textContent.trim(),'ke-question-link');
   next.href=original.getAttribute('href');next.setAttribute('data-ke-question','');more.append(next);
  }
  if(!already){try{dialog.showModal()}catch{return false}}
  scroll.scrollTop=0;close.focus();return true;
 }
 function goto(href){
  let id;try{id=decodeURIComponent(href.slice(1))}catch{return false}
  const target=document.getElementById(id);
  if(!target||!article.contains(target))return false;
  opener=null;dialog.close();
  // Preserve ordinary fragment navigation and browser history.
  location.hash=href;
  if(!target.hasAttribute('tabindex')){target.tabIndex=-1;target.addEventListener('blur',()=>target.removeAttribute('tabindex'),{once:true})}
  target.focus({preventScroll:true});target.scrollIntoView({block:'start'});return true;
 }
 document.addEventListener('click',event=>{
  const link=event.target.closest('a');
  if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  if(link.hasAttribute('data-ke-question')&&(guide.contains(link)||more.contains(link))){
   if(open(link))event.preventDefault();return;
  }
  if(dialog.contains(link)&&link.getAttribute('href')?.startsWith('#')&&goto(link.getAttribute('href')))event.preventDefault();
 });
 close.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{if(opener?.isConnected)opener.focus({preventScroll:true});opener=null;body.replaceChildren()});
 window.addEventListener('beforeprint',()=>{if(dialog.open)dialog.close()});
})();

// Existing homepage controls in context-preserving T.A.C.O. flyouts; the original forms and listeners are reused.
(()=>{
 const toolbar=document.querySelector('.qp-front-flyouts');
 const quick=document.querySelector('.ke-search-form');
 const template=document.getElementById('qp-front-search-template');
 if(!toolbar||!quick||!template||!('HTMLDialogElement' in window)||typeof HTMLDialogElement.prototype.showModal!=='function')return;
 const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
 const dialog=make('dialog','ke-sheet qp-front-dialog');dialog.setAttribute('aria-labelledby','qp-front-dialog-title');
 const head=make('div','ke-sheet-header'),title=make('h2',null,'Explore Q Pueblo');title.id='qp-front-dialog-title';
 const close=make('button','ke-sheet-close','Close');close.type='button';head.append(title,close);
 const body=make('div','ke-sheet-scroll');dialog.append(head,body);document.body.append(dialog);
 const names={search:'Search research',ask:'Ask Q Pueblo',prompt:'Prompt Builder'};
 const ids={ask:'rrr',prompt:'q10-prompt-builder'};
 let opener=null,original=null,placeholder=null,searchBox=null,searchReady=null;
 const stash=make('div');stash.hidden=true;document.body.append(stash);
 const restore=()=>{if(original&&placeholder){placeholder.replaceWith(original);original=null;placeholder=null;}if(searchBox&&body.contains(searchBox))stash.append(searchBox);body.replaceChildren();};
 function loadScript(path){return new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=path;script.onload=resolve;script.onerror=reject;document.head.append(script);});}
 function searchInitialize(q){
  if(!searchBox)searchBox=template.content.firstElementChild.cloneNode(true);
  body.append(searchBox);
  const input=searchBox.querySelector('#library-query');
  input.value=q.slice(0,180);
  const submit=searchBox.querySelector('button[type=submit]');input.disabled=true;submit.disabled=true;
  if(!searchReady){
   searchReady=(async()=>{
    if(!window.QPLibrarySearch)await loadScript('/v2/library-search-core.js');
    if(!window.QPAnswerDelivery)await loadScript('/v2/answer-delivery-core.js');
    await loadScript('/v2/library.js');
   })().catch(()=>{
    const status=searchBox.querySelector('#library-status');
    status.textContent='The in-page search could not load. Use the full research library or submit this form.';
   });
  }
  searchReady.then(()=>{
   input.disabled=false;submit.disabled=false;
   if(dialog.open&&body.contains(searchBox)){
    input.value=q.slice(0,180);
    input.dispatchEvent(new Event('input',{bubbles:true}));
   }
  });
 }
 function open(kind,link,q=''){
  if(!names[kind]||dialog.open)return false;
  const target=ids[kind]?document.getElementById(ids[kind]):null;
  if(ids[kind]&&!target)return false;
  if(kind==='search'&&!template.content.firstElementChild)return false;
  opener=link;title.textContent=names[kind];
  try{dialog.showModal();}catch{opener=null;return false;}
  if(kind==='search')searchInitialize(q);
  else{original=target;placeholder=document.createComment('Original public control returns here on close.');original.before(placeholder);body.append(original);}
  body.scrollTop=0;close.focus();return true;
 }
 toolbar.addEventListener('click',event=>{
  const link=event.target.closest('a[data-qp-front-flyout]');
  if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  if(open(link.dataset.qpFrontFlyout,link,quick.querySelector('input').value.trim()))event.preventDefault();
 });
 quick.addEventListener('submit',event=>{
  const input=quick.querySelector('input');if(!input.value.trim())return;
  if(open('search',document.getElementById('qp-front-search-open'),input.value.trim()))event.preventDefault();
 });
 close.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{restore();if(opener?.isConnected)opener.focus({preventScroll:true});opener=null;});
 dialog.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  if(!link)return;
  const id=link.getAttribute('href').slice(1);
  const target=document.getElementById(id);
  if(target&&!dialog.contains(target))dialog.close();
 });
 window.addEventListener('beforeprint',()=>{if(dialog.open)dialog.close();});
})();
