/* Q Pueblo Atlas Studio v1 — no external requests or persistent storage.
   Schematic mode and user-supplied geographic data are mutually exclusive. */
'use strict';
(() => {
 const status='ILLUSTRATIVE_NOT_FORECAST';
 const bounds={growth:[0,50],reduction:[0,50],conservation:[0,40]};
 function water(growth,reduction,conservation){
  const values={growth,reduction,conservation};
  for(const [k,v] of Object.entries(values))if(typeof v!=='number'||!Number.isFinite(v)||v<bounds[k][0]||v>bounds[k][1])throw Error('Invalid scenario input: '+k);
  const supply=120*(1-reduction/100),gross=100*(1+growth/100),demand=gross*(1-conservation/100);
  const round=v=>Math.round(v*10000)/10000;
  return {schema:'qp.twinsim.water.v1',status,units:'fictional units',baselineSupply:120,baselineDemand:100,...values,supply:round(supply),demand:round(demand),balance:round(supply-demand),breakEvenConservation:round(Math.max(0,100*(1-supply/gross)))};
 }
 // Deliberately small supported subset of RFC 7946: coordinates in lon/lat.
 // Strip all source properties; never render user-supplied markup.
 function geo(raw){
  if(!raw||raw.type!=='FeatureCollection'||Object.hasOwn(raw,'crs')||!Array.isArray(raw.features)||raw.features.length<1||raw.features.length>250)throw Error('Use a WGS84 GeoJSON FeatureCollection of 1–250 features, without a custom CRS.');
  let count=0;const result=[];
  function point(p){
   if(!Array.isArray(p)||p.length!==2||p.some(x=>typeof x!=='number'||!Number.isFinite(x))||p[0]<-180||p[0]>180||p[1]<-85||p[1]>85||++count>10000)throw Error('Invalid coordinate or coordinate limit exceeded.');
   return [p[0],p[1]];
  }
  function line(a,ring=false){
   if(!Array.isArray(a)||a.length<(ring?4:2)||a.length>10000)throw Error('Invalid line or polygon ring.');
   const p=a.map(point);
   if(p.some((v,i)=>i&&Math.abs(v[0]-p[i-1][0])>180))throw Error('Antimeridian crossing not supported.');
   if(ring&&(p[0][0]!==p.at(-1)[0]||p[0][1]!==p.at(-1)[1]))throw Error('Polygon ring must be closed.');
   return p;
  }
  for(const f of raw.features){
   if(!f||f.type!=='Feature'||!f.geometry)throw Error('Feature geometry required.');
   const {type,coordinates:c}=f.geometry;
   if(type==='Point')result.push({type,coordinates:point(c)});
   else if(type==='LineString')result.push({type,coordinates:line(c)});
   else if(type==='Polygon'&&Array.isArray(c)&&c.length>=1&&c.length<=100)result.push({type,coordinates:c.map(a=>line(a,true))});
   else throw Error('Supported geometry: Point, LineString, Polygon. Split multipart geometry before import.');
  }
  return {features:result,coordinateCount:count};
 }
 function project(layers){
  const points=[];for(const l of layers)for(const f of l.features){
   const c=f.coordinates;if(f.type==='Point')points.push(c);else if(f.type==='LineString')points.push(...c);else for(const r of c)points.push(...r);
  }
  if(!points.length)return null;
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),west=Math.min(...xs),east=Math.max(...xs),south=Math.min(...ys),north=Math.max(...ys);
  if(east-west>30||north-south>30)throw Error('Local viewer supports a maximum 30-degree regional extent; no global or dateline rendering.');
  const cos=Math.cos((north+south)/2*Math.PI/180),sx=Math.max((east-west)*cos,0.0001),sy=Math.max(north-south,0.0001),scale=Math.min(700/sx,360/sy);
  return p=>[400+(p[0]-(east+west)/2)*cos*scale,220- (p[1]-(north+south)/2)*scale];
 }
 function frame(state){
  const r=water(state.growth,state.reduction,state.conservation);
  return {schema:'qp.atlas.story.v1',mode:'SYNTHETIC',title:'A fictional water system',model:r,visibleLayers:state.layers.map(l=>({id:l.id,opacity:l.opacity})),effect:state.effect,stage:state.stage,limitations:['No real geography or water data','No forecast, water-rights or engineering determination','No calibrated causal or spatial impact analysis'],publicationAuthorized:false};
 }
 if(typeof module==='object'&&module.exports){module.exports={water,geo,project,frame};return;}
 const $=id=>document.getElementById(id),root=$('atlas-studio');if(!root)return;
 const svg=$('studio-map'),synthetic=$('studio-fiction'),actual=$('studio-geography'),ns='http://www.w3.org/2000/svg';
 const controls=Array.from(root.querySelectorAll('[data-studio-layer]'));
 const local=[],palette=['#78e4dd','#f9bb70','#b6a9ff','#f18da0'];
 const presets={"all":["terrain","habitat","zones","parcels","flood","roads","water","services"],"streets":["roads","water","services"],"nature":["terrain","habitat","water"],"water":["terrain","flood","water","roads"],"land":["zones","parcels","roads","water"],"services":["roads","services","zones"],"compare":["roads","parcels","zones","water"]};
 const presetButtons=Array.from(root.querySelectorAll('[data-studio-preset]'));
 let activePreset='all';
 let mode='synthetic',page=0,loading=false,nextLayer=1;
 const steps=['Region and baseline','Selected layers','TwinSIM scenario','Alternatives and limitations'];
 function inputs(){return {growth:Number($('studio-growth').value),reduction:Number($('studio-reduction').value),conservation:Number($('studio-conservation').value),layers:controls.filter(c=>c.checked).map(c=>({id:c.dataset.studioLayer,opacity:Number($('studio-opacity-'+c.dataset.studioLayer).value)/100})),effect:$('studio-effect').value,stage:Number($('studio-stage').value)};}
 function attr(tag,atts){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(atts))e.setAttribute(k,String(v));return e;}
 function renderGeo(){
  actual.replaceChildren();if(mode!=='local'||!local.length)return;
  const p=project(local);if(!p)return;
  const toPath=a=>a.map((xy,i)=>(i?'L':'M')+p(xy).map(n=>n.toFixed(2)).join(' ')).join(' ');
  for(const l of local){
   if(!l.visible)continue;
   const g=attr('g',{opacity:l.opacity,stroke:l.color,fill:l.color,'stroke-width':2});
   for(const f of l.features){
    if(f.type==='Point'){const [x,y]=p(f.coordinates);g.append(attr('circle',{cx:x,cy:y,r:4}));}
    else if(f.type==='LineString')g.append(attr('path',{d:toPath(f.coordinates),fill:'none'}));
    else g.append(attr('path',{d:f.coordinates.map(a=>toPath(a)+' Z').join(' '),'fill-opacity':0.18,'fill-rule':'evenodd'}));
   }actual.append(g);
  }
 }
 function render(){
  const s=inputs(),r=water(s.growth,s.reduction,s.conservation);
  $('studio-empty-map').hidden=mode!=='local'||local.length>0;
  for(const b of presetButtons)b.setAttribute('aria-pressed',String(mode==='synthetic'&&activePreset===b.dataset.studioPreset));
  synthetic.setAttribute('display',mode==='synthetic'?'inline':'none');actual.setAttribute('display',mode==='local'?'inline':'none');
  $('studio-mode-label').textContent=mode==='synthetic'?'FICTIONAL SCHEMATIC — NOT PUEBLO GEOGRAPHY':(local.some(l=>l.sourceRiver)?'USGS CATALOG POINTS'+(local.some(l=>!l.sourceRiver)?' + USER MAP FILES (UNVERIFIED)':'')+' — NO BASEMAP':'LOCAL USER DATA — UNVERIFIED GEOMETRY');
  svg.setAttribute('aria-label',mode==='synthetic'?'Illustrative layered map; no real geography':'Map locations in an approximate shared regional view; no basemap');
  for(const [i,c] of controls.entries()){
   const g=$('studio-layer-'+c.dataset.studioLayer);
   g.setAttribute('display',c.checked?'inline':'none');g.setAttribute('opacity',$('studio-opacity-'+c.dataset.studioLayer).value/100);
   g.setAttribute('transform',s.effect==='exploded'?'translate(0 '+(-i*9)+')':'translate(0 0)');
  }
  $('studio-change').setAttribute('display',s.effect==='compare'?'inline':'none');
  $('studio-swipe').setAttribute('width',800*s.stage/100);
  $('studio-swipe-line').setAttribute('x1',800*s.stage/100);$('studio-swipe-line').setAttribute('x2',800*s.stage/100);
  $('studio-tone').setAttribute('fill',s.effect==='analytical'?'#152b3f':'url(#studio-bg)');
  $('studio-supply').setAttribute('width',Math.min(1,r.supply/150)*500);
  $('studio-demand').setAttribute('width',Math.min(1,r.demand/150)*500);
  $('studio-balance').textContent=(r.balance>=0?'+':'')+r.balance.toFixed(1)+' fictional units';
  $('studio-result').textContent='Supply '+r.supply.toFixed(1)+' · Demand '+r.demand.toFixed(1)+' · Break-even conservation '+r.breakEvenConservation.toFixed(2)+'%';
  for(const k of ['growth','reduction','conservation','stage'])$('studio-'+k+'-value').textContent=$( 'studio-'+k).value+'%';
  $('studio-story-title').textContent=(page+1)+' / '+steps.length+' — '+steps[page];
  $('studio-story-text').textContent=[
   'Baseline: 120 supply units, 100 demand units. The artwork is fictional.',
   'Active schematic layers: '+(s.layers.map(l=>l.id).join(', ')||'none')+'. Visual overlap is not measured impact.',
   'Water balance '+r.balance.toFixed(1)+' fictional units. Growth '+r.growth+'%, supply reduction '+r.reduction+'%, conservation '+r.conservation+'%.',
   'Break-even conservation '+r.breakEvenConservation.toFixed(2)+'%. Other options change supply or demand; feasibility and costs are unknown.'
  ][page];
  $('studio-export').disabled=mode!=='synthetic';$('studio-image').disabled=mode!=='synthetic';$('studio-html').disabled=mode!=='synthetic';
  $('studio-prev').disabled=page===0;$('studio-next').disabled=page===steps.length-1;
  $('studio-story').hidden=mode!=='synthetic';
  $('studio-synthetic-controls').hidden=mode!=='synthetic';
  $('studio-model').hidden=mode!=='synthetic';
  if(mode==='local')renderGeo();else actual.replaceChildren();
 }
 // Local controls adapted from Atlas research PR 187. Keep identity and color tied to the
 // layer, independent of where it sits in the draw order. Never use a private filename.
 function refreshLocal(){
  const list=$('studio-local-list');
  list.replaceChildren();
  local.forEach((layer,i)=>{
   const row=document.createElement('li');
   const label=document.createElement('label'),visibility=document.createElement('input');
   visibility.type='checkbox';
   visibility.checked=layer.visible;
   const text=document.createTextNode('');
   label.append(visibility,text);
   visibility.addEventListener('change',()=>{layer.visible=visibility.checked;renderGeo();});
   const nameLabel=document.createElement('label'),name=document.createElement('input');
   name.type='text';
   name.autocomplete='off';
   name.maxLength=48;
   name.value=layer.name;
   nameLabel.append('Layer '+(i+1)+' name',name);
   const rangeLabel=document.createElement('label'),opacity=document.createElement('input');
   opacity.type='range';
   opacity.min='0';opacity.max='100';
   opacity.value=String(Math.round(layer.opacity*100));
   rangeLabel.append('Opacity',opacity);
   opacity.addEventListener('input',()=>{layer.opacity=Number(opacity.value)/100;renderGeo();});
   row.append(label,nameLabel,rangeLabel);
   function action(title,disabled,change){
    const button=document.createElement('button');
    button.type='button';button.textContent=title;button.disabled=disabled;
    button.addEventListener('click',()=>{
     if(loading)return;
     change();
     refreshLocal();render();
     const index=local.includes(layer)?local.indexOf(layer):Math.min(i,local.length-1);
     (list.children[index]?.querySelector('input[type=checkbox]')||$('studio-files')).focus();
     $('studio-local-status').textContent=local.length?local.length+' local layers. The last draws on top.':'Local geometries cleared.';
    });
    row.append(button);
   }
   action('Move backward',i===0,()=>{[local[i-1],local[i]]=[local[i],local[i-1]];});
   action('Move forward',i===local.length-1,()=>{[local[i+1],local[i]]=[local[i],local[i+1]];});
   action('Remove',false,()=>{local.splice(i,1);});
   function describe(){
    const position='layer '+(i+1)+' · '+layer.name;
    text.textContent=' Show '+position+' ('+layer.features.length+' features, '+layer.colorName+')'+(layer.sourceRiver?' · USGS catalog: '+layer.sourceRiver:'');
    opacity.setAttribute('aria-label','Opacity for '+position);
    for(const button of row.querySelectorAll('button'))button.setAttribute('aria-label',button.textContent+' · '+position);
   }
   name.addEventListener('input',()=>{layer.name=name.value.trim()||layer.initial;describe();});
   name.addEventListener('change',()=>{name.value=layer.name;});
   describe();list.append(row);
  });
 }
 function download(text,type,name){
  const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 function schematicSVG(){
  const copy=svg.cloneNode(true);copy.querySelector('#studio-geography').remove();copy.setAttribute('xmlns',ns);
  return new XMLSerializer().serializeToString(copy);
 }
 function storyDocument(){
  const s=frame(inputs()),r=s.model;
  const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const map=schematicSVG(),layers=s.visibleLayers.map(l=>esc(l.id)+' ('+Math.round(l.opacity*100)+'%)').join(', ')||'None';
  const rows=[['Baseline',120,100],['Scenario',r.supply,r.demand]].map(x=>'<tr><th scope="row">'+x[0]+'</th><td>'+x[1].toFixed(1)+'</td><td>'+x[2].toFixed(1)+'</td><td>'+(x[1]-x[2]).toFixed(1)+'</td></tr>').join('');
  const alt=water(r.growth,r.reduction,Math.min(40,Math.ceil(r.breakEvenConservation)));
  const slides=[
   '<p class="kicker">Q PUEBLO / ATLAS STUDIO / 01</p><h1>Water under pressure</h1><p class="lead">A fictional TwinSIM resource scenario.</p><p>Baseline supply 120 · baseline demand 100 fictional units.</p>',
   '<p class="kicker">02 / VISUAL CONTEXT</p><h2>Selected overlays</h2>'+map+'<p>'+layers+'</p><p>Illustrative schematic; not real geography or measured exposure.</p>',
   '<p class="kicker">03 / SCENARIO</p><h2>Supply versus demand</h2><p class="metric">'+esc(r.balance.toFixed(1))+' units</p><p>Growth '+r.growth+'% · supply reduction '+r.reduction+'% · conservation '+r.conservation+'%</p><table><caption>Fictional water units</caption><thead><tr><th>Case</th><th>Supply</th><th>Demand</th><th>Balance</th></tr></thead><tbody>'+rows+'</tbody></table>',
   '<p class="kicker">04 / ALTERNATIVES</p><h2>What would change the balance?</h2><p>Break-even conservation: '+r.breakEvenConservation.toFixed(2)+'%. A capped illustrative alternative of '+alt.conservation+'% conservation gives '+alt.balance.toFixed(1)+' units. This is arithmetic, not a feasibility finding.</p><p>Supply restoration or reducing demand are other mathematical options. Water rights, actual capacity, hydrology, costs and impacts are unmodeled.</p><p class="foot">Model qp.twinsim.water.v1 · Source: explicitly fictional baseline and selected assumptions · No publication authority.</p>'
  ];
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;; style-src &apos;unsafe-inline&apos;; base-uri &apos;none&apos;"><title>TwinSIM — Water under pressure</title><style>body{margin:0;background:#102633;color:#eff7fa;font:18px/1.5 system-ui,sans-serif}nav{padding:16px;text-align:center}nav a{color:#b7eafd;margin:8px}section{box-sizing:border-box;min-height:90vh;max-width:1100px;margin:20px auto;padding:clamp(20px,5vw,64px);background:#193747;border:1px solid #739ba7;border-radius:16px}h1{font-size:clamp(2rem,6vw,4rem);line-height:1.1}h2{font-size:clamp(1.8rem,4vw,3rem)}.kicker,.foot{color:#ffda9b;font-size:.85rem}.metric{font-size:clamp(2rem,7vw,4rem);font-weight:bold;color:#ffda9b}.lead{font-size:1.35rem}svg{width:100%;height:auto}table{border-collapse:collapse;width:100%}th,td{padding:.4rem;text-align:left;border-bottom:1px solid #90aab4}@media print{nav{display:none}section{min-height:0;break-after:page;max-width:none;margin:0;color:#111;background:white;border:0}.metric,.kicker,.foot{color:#163b53}}</style></head><body><nav aria-label="Slides">'+slides.map((_,i)=>'<a href="#slide-'+(i+1)+'">Slide '+(i+1)+'</a>').join('')+'</nav>'+slides.map((x,i)=>'<section id="slide-'+(i+1)+'">'+x+'</section>').join('')+'</body></html>';
 }
 function choosePreset(id){if(!Object.hasOwn(presets,id))return;mode='synthetic';activePreset=id;$('studio-mode').value=mode;controls.forEach(c=>{c.checked=presets[id].includes(c.dataset.studioLayer);$('studio-opacity-'+c.dataset.studioLayer).value='80';});$('studio-effect').value=id==='compare'?'compare':'immersive';$('studio-stage').value='50';$('studio-preset-help').textContent=(id==='compare'?'Use the before-and-after slider in individual layer settings. ':presets[id].length+' layers shown. ')+'This is a fictional drawing, not Pueblo geography.';if(id==='compare')$('studio-synthetic-controls').querySelector('details').open=true;render();}
 for(const b of presetButtons)b.addEventListener('click',()=>choosePreset(b.dataset.studioPreset));
 $('studio-mode').addEventListener('change',()=>{mode=$('studio-mode').value;if(mode==='local'){activePreset=null;$('studio-import').open=true;}render();});
 const waterButton=$('studio-pueblo-water');
 if(waterButton)waterButton.addEventListener('click',()=>{
  if(loading)return;
  try{
   const rows=Array.from(document.querySelectorAll('#water-sources [data-site][data-river][data-lon][data-lat]'));
   const rivers=['Arkansas River','Fountain Creek'];
   const missing=rivers.filter(r=>!local.some(layer=>layer.sourceRiver===r));
   if(!missing.length){mode='local';activePreset=null;$('studio-mode').value=mode;$('studio-import').open=true;render();$('studio-local-status').textContent='Both Pueblo water layers are already on your map.';return;}
   if(local.length+missing.length>4)throw Error('Make room for the water layers by removing one or more maps first.');
   const free=palette.filter(color=>!local.some(layer=>layer.color===color));
   const incoming=missing.map((river,i)=>{
    const features=rows.filter(row=>row.dataset.river===river).map(row=>({type:'Feature',geometry:{type:'Point',coordinates:[Number(row.dataset.lon),Number(row.dataset.lat)]}}));
    const g=geo({type:'FeatureCollection',features}),color=free[i],initial=river+' · USGS sites';
    return {...g,initial,name:initial,visible:true,opacity:.8,color,colorName:['aqua','gold','purple','rose'][palette.indexOf(color)],sourceRiver:river};
   });
   const merged=[...local,...incoming];project(merged);local.splice(0,local.length,...merged);
   mode='local';activePreset=null;$('studio-mode').value=mode;$('studio-data-options').open=true;$('studio-import').open=true;refreshLocal();render();
   $('studio-local-status').textContent='Pueblo water locations added from the USGS catalog. Dates and sources are in Water history; no live readings or basemap.';
  }catch(e){$('studio-local-status').textContent='Could not add water layers: '+e.message.slice(0,160);$('studio-import').open=true;}
 });
 $('studio-files').addEventListener('change',async()=>{
  if(loading)return;loading=true;$('studio-files').disabled=true;
  try{
   const files=Array.from($('studio-files').files||[]);if(!files.length)return;
   if(files.length+local.length>4)throw Error('At most four local layers.');
   const incoming=[];for(const f of files){if(f.size>1000000)throw Error('Each file must be at most 1 MB.');incoming.push(geo(JSON.parse(await f.text())));}
   const free=palette.filter(color=>!local.some(l=>l.color===color));
   const merged=[...local,...incoming.map((g,i)=>{
    const color=free[i],initial='Map '+(nextLayer+i);
    const colorName=['aqua','gold','purple','rose'][palette.indexOf(color)];
    return {...g,initial,name:initial,visible:true,opacity:0.8,color,colorName};
   })];
   project(merged);nextLayer+=incoming.length;local.splice(0,local.length,...merged);mode='local';activePreset=null;$('studio-mode').value=mode;refreshLocal();render();
   $('studio-local-status').textContent=local.length+' local layers. Attributes discarded. Data stays in this browser tab.';
  }catch(e){$('studio-local-status').textContent='Import rejected: '+e.message.slice(0,160);}
  finally{loading=false;$('studio-files').value='';$('studio-files').disabled=false;}
 });
 $('studio-clear').addEventListener('click',()=>{if(loading)return;local.length=0;nextLayer=1;actual.replaceChildren();refreshLocal();render();$('studio-local-status').textContent='Local geometries cleared.';});
 for(const el of root.querySelectorAll('[data-studio-update]'))el.addEventListener('input',()=>{if(el.matches('[data-studio-layer]')||el.id.startsWith('studio-opacity-')||el.id==='studio-effect'){activePreset=null;$('studio-preset-help').textContent='Custom layer settings. This is a fictional drawing.';}render();});
 $('studio-prev').addEventListener('click',()=>{page=Math.max(0,page-1);render();});
 $('studio-next').addEventListener('click',()=>{page=Math.min(steps.length-1,page+1);render();});
 $('studio-export').addEventListener('click',()=>{if(mode==='synthetic')download(JSON.stringify(frame(inputs()),null,2),'application/json','twinsim-story.json');});
 $('studio-image').addEventListener('click',()=>{if(mode==='synthetic'){
  download(schematicSVG(),'image/svg+xml','atlas-illustrative-map.svg');
 }});
 $('studio-html').addEventListener('click',()=>{if(mode==='synthetic')download(storyDocument(),'text/html','twinsim-water-story.html');});
 $('studio-reset').addEventListener('click',()=>{if(loading)return;mode='synthetic';$('studio-mode').value=mode;controls.forEach(c=>{c.checked=true;$('studio-opacity-'+c.dataset.studioLayer).value='80';});$('studio-growth').value='15';$('studio-reduction').value='20';$('studio-conservation').value='10';$('studio-stage').value='50';$('studio-effect').value='immersive';page=0;activePreset='all';$('studio-preset-help').textContent='All eight practice layers are visible. The drawing is fictional.';render();});
 render();
})();
