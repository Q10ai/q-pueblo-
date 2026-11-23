/* Q Pueblo read-only visual explanation system.
 * Sources: allowlisted, previously published static JSON. No telemetry,
 * no user input transmission, no external scripts, no claimed live refresh.
 * Counts are metadata, not factual or legal verification. */
'use strict';
(() => {
 const root=document.querySelector('.qp-visuals');if(!root)return;
 const status=document.getElementById('qp-visual-status');
 const get=(name)=>root.querySelector('[data-visual="'+name+'"]');
 const make=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=String(txt);if(cls)n.className=cls;return n;};
 const put=(host,tag,text,cls)=>{const el=make(tag,text,cls);host.append(el);return el;};
 const link=(host,url,txt)=>{const a=make('a',txt);a.href=url;host.append(a);return a;};
 const label=(text)=>String(text??'').replace(/\s+/g,' ').trim();
 const clear=(host)=>host.replaceChildren();
 const details=(host,description)=>put(host,'p',description,'qp-vis-note');
 const ordered=(host,steps)=>{const ol=put(host,'ol',null,'qp-vis-flow');for(let i=0;i<steps.length;i++){const li=make('li');li.append(put(make('div'),'span',steps[i].title,'qp-vis-step-title'));const label=make('strong',steps[i].title);li.replaceChildren(label,make('span',steps[i].note));ol.append(li);}return ol;};
 const bars=(host,rows,{max=0,unit='linked entries',truncate=28}={})=>{
  clear(host);const peak=Math.max(max,...rows.map(x=>x.count),1);
  const list=put(host,'ol',null,'qp-vis-bars');
  rows.forEach((r)=>{
   const li=put(list,'li');
   const a=make('a',r.title);a.href=r.url||'/v2/now.html';a.title=r.title;li.append(a);
   const bar=put(li,'div',null,'qp-vis-bartrack');bar.setAttribute('role','img');bar.setAttribute('aria-label',r.count+' '+unit+' for '+r.title);
   const fill=put(bar,'span',null,'qp-vis-barfill');fill.style.width=(100*r.count/peak).toFixed(2)+'%';
   const count=put(li,'strong',String(r.count),'qp-vis-barvalue');
  });
  const table=put(host,'details',null,'qp-vis-data-table');put(table,'summary','View values as a table');
  const t=put(table,'table'),thead=put(t,'thead'),h=put(thead,'tr');put(h,'th','Subject or story');put(h,'th',unit);
  const body=put(t,'tbody');rows.forEach(r=>{const row=put(body,'tr');put(row,'td',r.title);put(row,'td',r.count);});
 };
 const svgNS='http://www.w3.org/2000/svg';
 const svgEl=(tag,attrs={},txt)=>{const n=document.createElementNS(svgNS,tag);for(const [k,v]of Object.entries(attrs))n.setAttribute(k,String(v));if(txt!=null)n.textContent=String(txt);return n;};
 const graph=(host,center,items,kind)=>{
  clear(host);const names=items.filter(x=>x&&x.name).slice(0,10);const n=Math.max(names.length,1);
  const width=720,height=400,cx=360,cy=200,rx=265,ry=148;
  const container=put(host,'div',null,'qp-vis-graph-scroller');
  container.tabIndex=0;container.setAttribute('role','region');container.setAttribute('aria-label','Keyboard-scrollable interconnection diagram');
  const svg=svgEl('svg',{viewBox:'0 0 '+width+' '+height,role:'img','aria-label':kind==='subjects'?'Research topics related to '+center:'Public index organizations associated with '+center,'preserveAspectRatio':'xMidYMid meet'});
  const desc=svgEl('desc',{},'Center shows the selected public research item. Spokes show indexed associations only, not causation or confirmed authority.');
  svg.append(desc);
  for(let i=0;i<names.length;i++){
   const t=2*Math.PI*i/n-Math.PI/2,x=cx+rx*Math.cos(t),y=cy+ry*Math.sin(t);
   const line=svgEl('line',{x1:cx,y1:cy,x2:x,y2:y,class:'qp-vis-edge'});svg.append(line);
   const circle=svgEl('circle',{cx:x,cy:y,r:9,class:'qp-vis-point'});svg.append(circle);
   const name=label(names[i].name);const end= name.length>23?name.slice(0,21)+'…':name;
   const text=svgEl('text',{x,y:y+(y>cy?24:-16),'text-anchor':'middle',class:'qp-vis-point-label'},end);
   svg.append(text);
  }
  svg.append(svgEl('rect',{x:cx-115,y:cy-29,width:230,height:58,rx:15,class:'qp-vis-center'}));
  const mid=label(center);svg.append(svgEl('text',{x:cx,y:cy+5,'text-anchor':'middle',class:'qp-vis-center-text'},mid.length>31?mid.slice(0,29)+'…':mid));
  container.append(svg);
  const ul=put(host,'ul',null,'qp-vis-associations');for(const it of names){const li=put(ul,'li');link(li,it.url,it.name);if(it.role)put(li,'span',' — '+it.role,'qp-vis-note');}
  if(items.length>names.length)details(host,(items.length-names.length)+' further associations are available in the linked source record. The diagram displays up to ten for readability.');
 };
 const tiles=(host,rows,cls)=>{clear(host);const wrapper=put(host,'div',null,'qp-vis-tiles '+(cls||''));for(const r of rows){const card=put(wrapper,'article',null,'qp-vis-tile');put(card,'h3',r.title);put(card,'p',r.note);if(r.url)link(card,r.url,'Read source or explanation');}};
 const flows=(host,steps)=>{clear(host);ordered(host,steps);};
 const sourceCheck=(host,steps)=>{clear(host);const list=put(host,'ol',null,'qp-vis-evidence-ladder');for(const x of steps){const item=put(list,'li');put(item,'strong',x.title);put(item,'p',x.note);}};
 const safeData=async url=>{const r=await fetch(url,{credentials:'omit',cache:'no-store'});if(!r.ok)throw Error('Public data unavailable');return r.json();};
 const issueURL=s=>'/v2/issue.html?issue='+encodeURIComponent(s);
 const sURL=s=>'/v2/read/subject-'+encodeURIComponent(s)+'.html';
 const recordURL=(kind,id)=>'/v2/record.html?id='+encodeURIComponent(kind+':'+id);
 const schemaOK=(a,b,c)=>Array.isArray(a?.items)&&a.items.length===10&&Array.isArray(b?.subjects)&&b.subjects.length===25&&Array.isArray(c?.issues)&&Array.isArray(c?.entities);
 const select=(el,rows)=>{
  clear(el);for(const r of rows){const option=make('option',r.title);option.value=r.id;el.append(option);}
 };
 const draw=async()=>{
  try {
   const [a,b,c]=await Promise.all([safeData('/v2/now-2027.json'),safeData('/v2/subjects.v1.json'),safeData('/data/qp-three-hop-2026-11-13.json')]);
   if(!schemaOK(a,b,c))throw Error('Unsupported public index structure');
   const subjects=new Map(b.subjects.map(s=>[s.slug,s]));
   const byTopic=b.subjects.map(s=>({title:s.title,count:a.items.filter(i=>i.subjects.includes(s.slug)).length,url:sURL(s.slug)}))
     .filter(x=>x.count>0).sort((x,y)=>y.count-x.count||x.title.localeCompare(y.title)).slice(0,12);
   bars(get('topics'),byTopic,{unit:'featured-story links'});
   bars(get('sources'),a.items.map(i=>({title:i.title,count:(i.sources||[]).length,url:issueURL(i.slug)})).sort((x,y)=>y.count-x.count),{unit:'listed source links'});
   const choices=document.getElementById('qp-visual-issue');
   select(choices,a.items.map(i=>({id:i.slug,title:i.title})));
   const drawConnected=()=>{
    const item=a.items.find(x=>x.slug===choices.value)||a.items[0];
    graph(get('connected'),item.title,item.subjects.map(slug=>({name:subjects.get(slug)?.title||slug,url:sURL(slug)})),'subjects');
    const p=put(get('connected'),'p');link(p,issueURL(item.slug),'Open this research story and its dated sources');
   };
   choices.addEventListener('change',drawConnected);drawConnected();
   const connected=c.issues.filter(i=>Array.isArray(i.edges)&&i.edges.length>0)
     .sort((x,y)=>y.edges.length-x.edges.length).slice(0,35);
   const records=document.getElementById('qp-visual-record');select(records,connected.map(x=>({id:x.id,title:x.title})));
   const entityMap=new Map(c.entities.map(e=>[e.id,e]));
   const drawEntities=()=>{
    const it=c.issues.find(x=>x.id===records.value)||connected[0];if(!it)return;
    const edges=(it.edges||[]).filter(x=>entityMap.has(x.entity_id)).map(x=>({name:entityMap.get(x.entity_id).name,url:recordURL('entity',x.entity_id),role:x.role}));
    graph(get('entities'),it.title,edges,'entities');
    const p=put(get('entities'),'p');link(p,recordURL('connected',it.id),'Open the dated issue and its public source lead');
   };
   records.addEventListener('change',drawEntities);drawEntities();
   const representative=a.items.find(i=>(i.whoDoesWhat||[]).length>=4);
   const roleCards=(representative?.whoDoesWhat||[]).slice(0,6).map(x=>({title:x.actor,note:x.function+(x.boundary?' Limitation: '+x.boundary:'')}));
   tiles(get('decisions'),roleCards,'qp-vis-role-grid');
   if(representative){const p=put(get('decisions'),'p');link(p,issueURL(representative.slug),'Read source context for these roles');}
   flows(get('money'),[
    {title:'1. Proposed',note:'A public request or preliminary plan; not an approved payment.'},
    {title:'2. Authorized',note:'The appropriate body has approved a budget or legal authority.'},
    {title:'3. Contracted',note:'A dated agreement sets terms, milestones and limits.'},
    {title:'4. Paid',note:'Transaction records show what has actually been disbursed.'},
    {title:'5. Delivered',note:'Completion or service records establish what was received.'}
   ]);
   flows(get('stages'),[
    {title:'Idea',note:'Need or proposal identified; scope not approved.'},
    {title:'Decision',note:'Public vote, permit or contract requires a dated record.'},
    {title:'Construction or service',note:'Work must be distinguished from intentions.'},
    {title:'Inspection',note:'Verify completion and compliance rather than assume it.'},
    {title:'Outcome',note:'Measure the actual service, cost and public effect.'}
   ]);
   flows(get('timeline'),[
    {title:'Source date',note:'When a document or statement was actually published.'},
    {title:'Event date',note:'When the recorded vote, transaction or incident happened.'},
    {title:'Effective date',note:'When the action legally or operationally takes effect.'},
    {title:'Research edition',note:'When Q Pueblo last reviewed these specific materials.'}
   ]);
   sourceCheck(get('proof'),[
    {title:'Claim appears',note:'Treat a post, quote or rumor as a question, not a verdict.'},
    {title:'Original source found?',note:'Find a dated document, meeting record, report or official answer.'},
    {title:'Independent context',note:'Check jurisdiction, context, dates, contrary evidence and disputed interpretations.'},
    {title:'Conclusion bounded by proof',note:'Describe what is established, contested, unknown or out of date. Correct it when new evidence arrives.'}
   ]);
   const ai=a.items.find(i=>i.slug==='ai-records-transition-2027');
   const aiOptions=(ai?.leap?.possiblePaths||[]).slice(0,3).map(x=>({
    title:x.title||'Possible approach',note:'Potential benefit: '+(x.potentialBenefit||'Not documented')+' Potential downside: '+(x.potentialDownside||'Not documented')+' Required check: '+(x.needs||'Evidence review required')}));
   tiles(get('ai'),aiOptions.length?aiOptions:[
    {title:'Access',note:'Can residents still obtain the underlying public record?'},
    {title:'Accountability',note:'Who can correct or override an automated result?'},
    {title:'Cost',note:'Are the upfront, operating and transition costs documented?'}]);
   status.textContent='Showing the published '+a.asOf+' research edition; connections register '+(c.created||'date not specified')+'. These are not live statistics.';
   document.getElementById('qp-visual-provenance').textContent='Source editions: featured Pueblo developments '+a.asOf+' ('+a.items.length+' editorial entries), subject guide ('+b.subjects.length+' categories), and connected-issues register '+(c.created||'undated')+' ('+c.issues.length+' issue records, '+c.entities.length+' entity labels). Counts overlap and are not unique findings.';
  }catch(e){
   status.textContent='One or more original public datasets are unavailable. No charts or claims have been guessed.';
   for(const node of root.querySelectorAll('[data-visual]')){clear(node);const p=put(node,'p','View the original source-linked information instead.');link(p,'/v2/index.html#pueblo-index','Browse existing public records');}
  }
 };
 draw();
})();
