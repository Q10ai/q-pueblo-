// Release projection only; preserves the source catalog and historical research.
const HOME='https://qpueblo.pages.dev/';
const decode=s=>String(s||'').replace(/&(amp|quot|apos|lt|gt|#39|#\d+|#x[0-9a-f]+);/gi,(m,k)=>{
 const v={amp:'&',quot:'"',apos:"'",lt:'<',gt:'>','#39':"'"}[k.toLowerCase()];if(v!==undefined)return v;
 const n=k[1]?.toLowerCase()==='x'?parseInt(k.slice(2),16):parseInt(k.slice(1),10);
 return n>0&&n<=0x10ffff?String.fromCodePoint(n):m;
});
export function projectHomepage(input,entries){
 const order=new Map(entries.map(e=>[e.slug,e.order]));
 if(order.size!==26)throw Error('Expected 26 stable catalog entries');
 let html=input.replace(/<body>/,'<body id="home">')
  .replace(/(<link rel="canonical" href=")[^"]+(")/,'$1'+HOME+'$2')
  .replace(/(<meta property="og:url" content=")[^"]+(")/,'$1'+HOME+'$2')
  .replaceAll(HOME+'v2/index.html#q10-prompt-builder',HOME+'#q10-prompt-builder')
  .replace(/<a class="brand" href="[^"]+"/,'<a class="brand" href="/" aria-label="Q Pueblo home"')
  .replace(/(<a class="qp-home-link" href=")[^"]+(")/,'$1/#home$2');
 const keywords={},items=[];
 html=html.replace(/<a\b[^>]*\bdata-entry-card\b[^>]*>[\s\S]*?<\/a>/g,card=>{
  const href=card.match(/\bhref="(\/v2\/kos\/([a-z0-9-]+)\.html)"/);
  const raw=card.match(/\sdata-search="([^"]*)"/);
  const title=card.match(/<strong class="tile-title">([^<]+)<\/strong>/);
  if(!href||!raw||!title||!order.has(href[2]))throw Error('Unmapped homepage entry');
  const slug=href[2];if(Object.hasOwn(keywords,slug))throw Error('Duplicate homepage entry '+slug);
  keywords[slug]=decode(raw[1]);
  items.push({'@type':'ListItem',position:items.length+1,name:decode(title[1]),url:HOME.slice(0,-1)+href[1]});
  return card.replace(raw[0],' data-topic="'+slug+'"').replace(/(<span class="tile-order">)Entry \d+(<\/span>)/,'$1Entry '+String(order.get(slug)).padStart(2,'0')+'$2');
 });
 if(items.length!==26)throw Error('Homepage projection must preserve every entry');
 const json=JSON.stringify({'@context':'https://schema.org','@type':'ItemList','@id':HOME+'#explore','name':'Explore the Pueblo region','numberOfItems':items.length,'itemListElement':items}).replace(/</g,'\\u003c');
 html=html.replace('</head>','<script type="application/ld+json">'+json+'</script></head>');
 if(!html.includes('id="home"')||!html.includes('rel="canonical" href="'+HOME+'"')||!html.includes('property="og:url" content="'+HOME+'"'))throw Error('Homepage metadata projection failed');
 return {html,keywords:{schema:'qp.v2.tile-keywords.v1',entries:keywords}};
}
