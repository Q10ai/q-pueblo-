// Public reading layer; the original research catalog and downloads are untouched.
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2});
export function plainJailStory(html,entry){
 const h=html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/i)?.[0];if(!h)throw Error('Missing jail heading');
 const plain='<section class="qp-plain-answer" id="qp-plain-jail-story"><h2>What is happening?</h2>'+entry.summary.map(x=>'<p>'+esc(x)+'</p>').join('')+'<h2>'+esc(entry.cost.heading)+'</h2>'+entry.cost.paragraphs.map(x=>'<p>'+esc(x)+'</p>').join('')+'<ul>'+entry.cost.rows.map(x=>'<li><strong>'+money(x.rate)+' per bed per day:</strong> '+money(x.annual)+' per year</li>').join('')+'</ul><p>'+esc(entry.cost.assumption)+'</p><h3>What we still need to know</h3><p>'+esc(entry.cost.unknown)+'</p><h2>'+esc(entry.status.heading)+'</h2>'+entry.status.paragraphs.map(x=>'<p>'+esc(x)+'</p>').join('')+'<h2>'+esc(entry.booking.heading)+'</h2>'+entry.booking.paragraphs.map(x=>'<p>'+esc(x)+'</p>').join('')+'<p class="micro">Research through '+esc(entry.edition)+'; not a new source check.</p></section>';
 // Replace only the generated summary presentation, retaining its original text in a disclosure.
 const abstract=html.match(/<section class="qp-story-abstract"[^>]*>[\s\S]*?<\/section>/i)?.[0];
 if(abstract)html=html.replace(abstract,()=>'<details class="qp-technical-answer"><summary>Original research summary</summary>'+abstract+'</details>');
 // The source sections retain IDs and content, including all links and models.
 for(const id of ['leadership-evidence-20261204','public-safety-20261202','qp-jail-announcement-2026-11-30']){
  const pattern=new RegExp('(<section\\b[^>]*\\bid="'+id+'"[^>]*>)([\\s\\S]*?)(<\\/section>)','i');
  html=html.replace(pattern,(_,open,body,close)=>open+'<details class="qp-technical-answer"><summary>'+({'leadership-evidence-20261204':'December 4: leadership, law and evidence','public-safety-20261202':'December 2: public safety research','qp-jail-announcement-2026-11-30':'November 30: announcement and cost details'}[id])+'</summary>'+body+'</details>'+close);
 }
 return html.replace(h,()=>h+plain);
}
export function projectPlainReading({read,write}){
 const data=JSON.parse(read('v2/data/public-explanations.v1.json'));
 const route='v2/research/municipal-jail-2026-11-24.html';
 write(route,plainJailStory(read(route),data.papers['paper:municipal-jail-2026-11-24']));
 write('v2/site.css',read('v2/site.css')+'\n.qp-plain-answer{line-height:1.65;max-width:72ch}.qp-plain-answer p,.qp-plain-answer li{margin:.65rem 0;overflow-wrap:anywhere}.qp-plain-answer h2,.qp-plain-answer h3{margin:1.25rem 0 .5rem}.qp-technical-answer{margin:1rem 0;max-width:100%}.qp-technical-answer summary{cursor:pointer;font-weight:600;min-height:44px;align-content:center;overflow-wrap:anywhere}\n');
 return {reviewedExplanations:Object.keys(data.papers).length,staticPages:1,sourceTextChanged:false,scope:'First public-language pilot; other paper excerpts are optional in Ask Q. Full estate review remains open.'};
}
