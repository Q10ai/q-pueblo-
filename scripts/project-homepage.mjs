// Release projection only; preserves the source catalog and historical research.
const HOME='https://qpueblo.pages.dev/';
const decode=s=>String(s||'').replace(/&(amp|quot|apos|lt|gt|#39|#\d+|#x[0-9a-f]+);/gi,(m,k)=>{
 const v={amp:'&',quot:'"',apos:"'",lt:'<',gt:'>','#39':"'"}[k.toLowerCase()];if(v!==undefined)return v;
 const n=k[1]?.toLowerCase()==='x'?parseInt(k.slice(2),16):parseInt(k.slice(1),10);
 return n>0&&n<=0x10ffff?String.fromCodePoint(n):m;
});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function projectHomepage(input,entries){
 const order=new Map(entries.map(e=>[e.slug,e.order]));
 if(order.size!==26)throw Error('Expected 26 stable catalog entries');
 let html=input.replace(/<body>/,'<body id="home">')
  .replace(/(<link rel="canonical" href=")[^"]+(")/,'$1'+HOME+'$2')
  .replace(/(<meta property="og:url" content=")[^"]+(")/,'$1'+HOME+'$2')
  .replaceAll(HOME+'v2/index.html#q10-prompt-builder',HOME+'#q10-prompt-builder')
  .replace(/<a class="brand" href="[^"]+"/,'<a class="brand" href="/" aria-label="Q Pueblo home"')
  .replace(/(<a class="qp-home-link" href=")[^"]+(")/,'$1/#home$2');
 html=html
  .replace(/(<meta name="description" content=")[^"]+(")/,'$1Explore Pueblo and Southern Colorado through source-linked civic research, regional issues, local history, connected learning and Qified knowledge tools.$2')
  .replace(/(<meta property="og:title" content=")[^"]+(")/,'$1Explore the Pueblo region | Q Pueblo$2')
  .replace(/(<meta property="og:description" content=")[^"]+(")/,'$1Source-linked Pueblo research, civic questions, regional developments, history and connected learning.$2')
  .replace('The Top 10 is only a featured example—not the limit of Q Pueblo research.','<a href="/v2/now.html">See the ten featured regional developments</a>, a starting point for wider research.')
  .replace('The editorial Top 10 is a starting point','The <a href="/v2/now.html">ten featured developments</a> are a starting point')
  .replace('<div class="featured-entry" aria-label="AI and Pueblo’s future">','<h3 class="all-subjects-title">Featured subject: AI &amp; Pueblo’s future</h3><div class="featured-entry" aria-label="AI and Pueblo’s future">')
  .replace('Search all 26 tiles below, or browse by level.','Search the 26 tiles above, or browse by level below.')
  .replace('action="/v2/library.html" method="get"','action="/v2/kos/ask.html" method="get"')
  .replace('Q Pueblo uses its published research to explain the evidence. You can ask about any local topic, not just the ten featured issues.','Ask Q currently retrieves and assembles dated published research in your browser, rather than generating a new live AI answer. Qified products and personalized research requests are available from the answer page.')
  .replace('<article class="qp-q10-service-card"','<article id="q10-contact" class="qp-q10-service-card"')
  .replace('Q10ASI tool · Free · Works with any AI website','From Q10ASI, the tools provider · Free browser tool')
  .replace('<h2 id="qp-prompt-title">Prompt Builder — ask better questions</h2>','<h2 id="qp-prompt-title">Prompt Builder — ask better questions</h2><p>Q10ASI provides these tools and offers optional custom services. Reading Q Pueblo civic research requires no purchase or service request. Formal operator, funding and conflicts disclosures remain incomplete; <a href="/about.html">read the available project disclosures</a>.</p>')
  .replace(/<a href="mailto:[^"]+">Email Q10 about custom builds<\/a>/,'<a href="#q10-contact">Contact Q10 about custom builds</a>')
  .replace('<div class="guide-choices" id="guide-areas"><p>Loading the available areas…</p></div>','<div class="guide-choices" id="guide-areas"><p>Loading the available areas…</p><noscript><p><a href="/v2/kos/index.html">Browse all subject guides</a> without the interactive menu.</p></noscript></div>')
  .replace('</section>\n<section class="section wrap qp-rumor-section"','<noscript><p>Browse the static directories: <a href="/v2/library.html">research library</a> · <a href="/issues.html">historical issues</a> · <a href="/connections.html">connected issues</a> · <a href="/governance-entities.html">organizations</a> · <a href="/v2/kos/index.html">all subject guides</a>.</p></noscript></section>\n<section class="section wrap qp-rumor-section"');
 const keywords={},items=[];
 html=html.replace(/<a\b[^>]*\bdata-entry-card\b[^>]*>[\s\S]*?<\/a>/g,card=>{
  const href=card.match(/\bhref="(\/v2\/kos\/([a-z0-9-]+)\.html)"/);
  const raw=card.match(/\sdata-search="([^"]*)"/);
  const title=card.match(/<strong class="tile-title">([^<]+)<\/strong>/);
  if(!href||!raw||!title||!order.has(href[2]))throw Error('Unmapped homepage entry');
  const slug=href[2];if(Object.hasOwn(keywords,slug))throw Error('Duplicate homepage entry '+slug);
  keywords[slug]=decode(raw[1]);
  items.push({'@type':'ListItem',position:items.length+1,name:decode(title[1]),url:HOME.slice(0,-1)+href[1]});
  return card.replace(raw[0],' data-topic="'+slug+'" aria-label="'+esc('Read the story: '+decode(title[1]))+'"').replace(/(<span class="tile-order">)Entry \d+(<\/span>)/,'$1Entry '+String(order.get(slug)).padStart(2,'0')+'$2');
 });
 if(items.length!==26)throw Error('Homepage projection must preserve every entry');
 const json=JSON.stringify({'@context':'https://schema.org','@type':'ItemList','@id':HOME+'#explore','name':'Explore the Pueblo region','numberOfItems':items.length,'itemListElement':items}).replace(/</g,'\\u003c');
 html=html.replace('</head>','<script type="application/ld+json">'+json+'</script></head>');
 if(!html.includes('id="home"')||!html.includes('rel="canonical" href="'+HOME+'"')||!html.includes('property="og:url" content="'+HOME+'"'))throw Error('Homepage metadata projection failed');
 return {html,keywords:{schema:'qp.v2.tile-keywords.v1',entries:keywords}};
}
