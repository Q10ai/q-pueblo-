'use strict';
(()=>{
const api=window.QPEmpowerment,by=id=>document.getElementById('empowerment-'+id),form=by('form');
if(!api||!form)return;
const choice=by('case'),value=by('value'),out=by('result'),note=by('note'),status=by('status'),money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
function sync(){
 const c=api.cases[choice.value];if(!c)return;
 by('label').textContent=c.label;value.min=c.min;value.max=c.max;value.step=c.step;value.value=c.initial;
 by('assumptions').textContent=c.assumptions;by('boundary').textContent=c.boundary;
 const links=by('sources');links.replaceChildren();for(const [url,label] of [[c.source,'Read the source-linked investigation'],[c.update,'See the recorded update']]){const a=document.createElement('a');a.href=url;a.textContent=label;links.append(a,document.createTextNode(' · '));}
 render();
}
function render(){
 const r=api.calculate(choice.value,value.valueAsNumber);
 out.textContent=r.state==='SCENARIO'?money.format(r.result)+' — '+r.unit+(r.id==='jail'?'; low '+money.format(r.low)+', high '+money.format(r.high):r.id==='falcon'?'; '+r.jobs.toFixed(2)+' modeled job-equivalents':'')+'. '+r.formula:'Enter a valid hypothetical value within the stated range.';
}
choice.addEventListener('change',sync);form.addEventListener('submit',e=>{e.preventDefault();render();});
value.addEventListener('input',render);
by('clear').addEventListener('click',()=>{note.value='';status.textContent='Notes cleared from this page.';});
by('save').addEventListener('click',()=>{const text=api.exportNote(choice.value,value.valueAsNumber,note.value);if(!text){status.textContent='Enter a valid scenario first.';return;}const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='q-pueblo-learning-scenario.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Local download prepared. Nothing submitted.';});
sync();
})();
