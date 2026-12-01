export const localArt=[
  {
    "name": "civic-courthouse",
    "route": "v2/kos/governance.html",
    "slot": "hero",
    "landmark": "Pueblo County Courthouse",
    "gitBlob": "3eeba7989ad886a79f736babf093f8049408de7a"
  },
  {
    "name": "water-reservoir",
    "route": "v2/kos/water.html",
    "slot": "hero",
    "landmark": "Lake Pueblo",
    "gitBlob": "22591b908e74bcdea518f2296e4c5ffc84b4b1e4"
  },
  {
    "name": "economic-downtown",
    "route": "v2/kos/economy.html",
    "slot": "hero",
    "landmark": "Downtown Pueblo and Union Depot",
    "gitBlob": "f506e7eed1c87e8a4a7db4a021dcc02180a24341"
  },
  {
    "name": "community-riverwalk",
    "route": "v2/regional-pulse-2026-11-27.html",
    "slot": "hero",
    "landmark": "Historic Arkansas Riverwalk",
    "gitBlob": "943de870d85c9688fdd08d49913b069738761f82"
  },
  {
    "name": "history-depot",
    "route": "v2/kos/history.html",
    "slot": "hero",
    "landmark": "Historic Pueblo architecture and Union Depot",
    "gitBlob": "6c6da1ef9dea523edafa0c8b058a51a6601a752a"
  },
  {
    "name": "atlas-riverwalk",
    "route": "v2/maps.html",
    "slot": "hero",
    "landmark": "Historic Arkansas Riverwalk",
    "gitBlob": "f967aced6520f1d9e3f996904ac96af8d1684017"
  },
  {
    "name": "water-infrastructure",
    "route": "v2/maps.html",
    "slot": "water-practice",
    "landmark": "Lake Pueblo-inspired fictional water infrastructure",
    "gitBlob": "704b5a950a002d56c2436797e6af151d4bd9e072"
  }
];

const prefix='/assets/local-story-art/';
function esc(s){return s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
export function applyLocalArt(html,entry){
 const src=prefix+entry.name+'.webp';
 const description='AI-generated illustration inspired by '+entry.landmark+'; not a documentary image or exact map.';
 const img=(cls)=>'<img class="'+cls+' qp-local-art" src="'+src+'" width="640" height="800" loading="lazy" decoding="async" alt="" title="'+esc(description)+'">';
 const pattern=entry.slot==='hero'?/(<div class="qp-story-hero"[^>]*>)<img[^>]*>/:/(<button type="button" data-studio-preset="water"[^>]*>)<img[^>]*>/;
 if(!pattern.test(html))throw Error('Missing local artwork placement '+entry.name);
 html=html.replace(pattern,(_,open)=>open+img(entry.slot==='hero'?'qp-story-picture':'qp-mode-art'));
 if(entry.slot==='hero'){
  html=html.replace('<span class="qp-art-note">Concept illustration</span>','<span class="qp-art-note">'+esc(description)+'</span>');
 }else{
  html=html.replace(/(<button type="button" data-studio-preset="water"[^>]*>[\s\S]*?)(<\/button>)/,(_,a,b)=>a+'<span class="qp-local-art-note">Illustrative, not actual dam geometry</span>'+b);
 }
 if(html.split(src).length!==2)throw Error('Duplicate local artwork on '+entry.route);
 return html;
}
export function projectLocalArt({read,write,copy,htmlRoutes}){
 const files=new Set(),slots=new Set();
 for(const entry of localArt){
  const slot=entry.route+'#'+entry.slot;
  if(files.has(entry.name)||slots.has(slot))throw Error('Duplicate local art or slot');
  files.add(entry.name);slots.add(slot);
  copy('local-story-art/'+entry.name+'.webp');
  write(entry.route,applyLocalArt(read(entry.route),entry));
 }
 const pages=htmlRoutes();
 for(const entry of localArt){
  const src=prefix+entry.name+'.webp';
  const hits=pages.reduce((n,route)=>n+read(route).split(src).length-1,0);
  if(hits!==1)throw Error('Local artwork must occur exactly once across HTML: '+entry.name+' '+hits);
 }
 write('v2/research/local-story-art-receipt.v1.json',JSON.stringify({schema:'qp.local-story-art.v1',placements:localArt,unique:files.size,policy:'One original image per curated placement. No random or decorative duplicates added. Existing legacy art retained; these are AI-generated landmark-inspired interpretations, not evidence.'},null,2)+'\n');
}
