// Plain-text content overlay only. Never accepts markup, URLs, selectors or code from CMS.
const targets=Object.freeze({regionalPriorities:'regional-priorities',regionalResilience:'regional-resilience',contact:'contact-pueblo'});
const escape=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function valid(value,max){return typeof value==='string'&&value.trim().length>0&&value.length<=max&&!/[\u0000-\u001f\u007f]/.test(value);}
export function applyEditorialHomepage(html,data){
 if(data?.schema!=='qp.editorial.homepage.v1'||Object.keys(data).sort().join(',')!==['schema',...Object.keys(targets)].sort().join(','))throw Error('Invalid editorial homepage schema');
 for(const [key,id] of Object.entries(targets)){
  const row=data[key];
  if(!row||Object.keys(row).sort().join(',')!=='description,heading'||!valid(row.heading,120)||!valid(row.description,600))throw Error('Invalid editorial field: '+key);
  const re=new RegExp('(<section\\b[^>]*\\bid="'+id+'"[^>]*>\\s*<h2\\b[^>]*>)([^<]*)(</h2>\\s*<p>)([^<]*)(</p>)','g');
  const matches=[...html.matchAll(re)];
  if(matches.length!==1)throw Error('Editorial target missing or ambiguous: '+id);
  html=html.replace(re,(_,a,b,c,d,e)=>a+escape(row.heading)+c+escape(row.description)+e);
 }
 return html;
}
