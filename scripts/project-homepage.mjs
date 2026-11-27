import {questionHelp} from './project-answer-delivery.mjs';
// Release projection only; preserves the source catalog and historical research.
const HOME='https://qpueblo.pages.dev/';
const decode=s=>String(s||'').replace(/&(amp|quot|apos|lt|gt|#39|#\d+|#x[0-9a-f]+);/gi,(m,k)=>{
 const v={amp:'&',quot:'"',apos:"'",lt:'<',gt:'>','#39':"'"}[k.toLowerCase()];if(v!==undefined)return v;
 const n=k[1]?.toLowerCase()==='x'?parseInt(k.slice(2),16):parseInt(k.slice(1),10);
 return n>0&&n<=0x10ffff?String.fromCodePoint(n):m;
});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* Reuse the site's approved illustrated assets and semantic vector diagrams. */
const diagrams={
 money:'<path d="M34 40H166" stroke="#b0f0e8" stroke-width="3"/><path d="M63 34l9 6-9 6m44-12 9 6-9 6m44-12 9 6-9 6" fill="none" stroke="#b0f0e8" stroke-width="2"/>'+[25,75,125,175].map((x,i)=>'<rect x="'+(x-14)+'" y="26" width="28" height="28" rx="5" fill="#233b5e" stroke="#f4ce82" stroke-width="2"/><text x="'+x+'" y="75" text-anchor="middle" font-size="9" fill="#e9f4ff">'+['Plan','Approve','Pay','Deliver'][i]+'</text>').join(''),
 decisions:'<path d="M100 33V50M38 50H162M38 50V63M100 50V63M162 50V63" fill="none" stroke="#b0f0e8" stroke-width="2"/><rect x="66" y="12" width="68" height="22" rx="5" fill="#294768" stroke="#f4ce82"/><text x="100" y="26" text-anchor="middle" font-size="10" fill="#fff0cc">Authority</text>'+[38,100,162].map((x,i)=>'<rect x="'+(x-25)+'" y="63" width="50" height="19" rx="4" fill="#233b5e" stroke="#f4ce82"/><text x="'+x+'" y="76" text-anchor="middle" font-size="9" fill="#fff0cc">'+['City','County','State'][i]+'</text>').join(''),
 connected:'<path d="M100 48L32 23M100 48L168 23M100 48L32 76M100 48L168 76M32 23L168 23M32 76L168 76" stroke="#b0f0e8" stroke-width="1.6" opacity=".85"/>'+[[32,23],[168,23],[32,76],[168,76],[100,48]].map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i===4?16:10)+'" fill="'+(i===4?'#b5813e':'#2e5976')+'" stroke="#f4ce82" stroke-width="2"/>').join(''),
 sources:'<rect x="25" y="16" width="50" height="64" rx="5" fill="#2b4766" stroke="#f4ce82"/><path d="M35 30h30m-30 12h30m-30 12h20" stroke="#b0f0e8" stroke-width="2"/><rect x="88" y="22" width="50" height="58" rx="5" fill="#2b4766" stroke="#f4ce82"/><path d="M98 36h30m-30 12h30m-30 12h20" stroke="#b0f0e8" stroke-width="2"/><circle cx="156" cy="46" r="18" fill="#183149" stroke="#f4ce82" stroke-width="3"/><path d="M169 60l15 17" stroke="#f4ce82" stroke-width="4" stroke-linecap="round"/>'
};
function visualPolish(html){
 html=html.replace(/(<a href="\/v2\/visuals\.html#visual-(money|decisions|connected|sources)">)(<strong>)/g,(_,a,key,b)=>a+'<svg aria-hidden="true" focusable="false" viewBox="0 0 200 96" xmlns="http://www.w3.org/2000/svg">'+diagrams[key]+'</svg>'+b);
 const art=['learning','twin','government','community-action'];let i=0;
 html=html.replace(/<article class="support-card">/g,tag=>i<art.length?tag+'<img class="qp-support-art" src="/assets/subject-icons/'+art[i++]+'.webp" loading="lazy" decoding="async" width="192" height="192" alt="">':tag);
 html=html.replace(/<p>(<a href="(?:\.\.\/|\/)issues\.html">Historical issue records<\/a>[\s\S]*?<a href="\.\/legal\.html">Legal evidence standards<\/a>)<\/p>/,(_,links)=>'<div class="qp-evidence-links">'+links.replaceAll(' · ','')+'</div>');
 return html;
}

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
 html=html.replace('<a href="https://grok.com/" target="_blank" rel="noopener noreferrer">Grok</a>','<a href="https://grok.com/" target="_blank" rel="noopener noreferrer">Grok</a><a href="https://www.kimi.com/" target="_blank" rel="noopener noreferrer">Kimi</a><a href="https://chat.deepseek.com/" target="_blank" rel="noopener noreferrer">DeepSeek</a>');
 html=visualPolish(html);
 const rrrTile="<section id=\"rrr\" class=\"wrap qp-rrr\" aria-labelledby=\"rrr-title\"><div class=\"qp-rrr-intro\"><p class=\"eyebrow\">Ask Q · KOS · Prompt Builder</p><h2 id=\"rrr-title\">Ask anything about Pueblo</h2><p>Get the available research, findings, context, calculations and supporting sources in one answer. No need to browse the site first.</p></div><form id=\"rrr-form\" class=\"qp-followup-form\" action=\"/v2/kos/ask.html\" method=\"get\" role=\"search\"><label for=\"rrr-query\">What would you like to know?<input type=\"search\" id=\"rrr-query\" name=\"q\" maxlength=\"180\" required autocomplete=\"off\" placeholder=\"Ask your question…\"></label><button type=\"submit\">Get my answer</button></form><div class=\"qp-rrr-examples\" aria-label=\"Example questions\"><a href=\"/v2/kos/ask.html?q=What%20happened%20at%20Aspen%20Acres%3F\">Aspen Acres</a><a href=\"/v2/kos/ask.html?q=What%20does%20the%20county%20budget%20mean%20for%20residents%3F\">County budget</a><a href=\"/v2/kos/ask.html?q=What%20are%20the%20costs%20of%20the%20municipal%20jail%20agreement%3F\">Jail agreement</a><a href=\"/v2/kos/ask.html?q=What%20is%20Project%20Falcon%3F\">Project Falcon</a></div><details><summary>Build a reusable prompt (optional)</summary><p>The same question can become an evidence-first prompt for another AI. You can use Ask Q directly without building or copying a prompt.</p><a href=\"#q10-prompt-builder\" id=\"rrr-prompt-link\">Open the Q10ASI Prompt Builder</a></details><p class=\"micro\">RRR — Rapid Response, Research &amp; Rendering. Uses existing dated public research. New live source verification is not enabled. Do not enter private information.</p></section>";
 if(!html.includes('<main id="main">'))throw Error('Missing homepage main');
 html=html.replace('<main id="main">','<main id="main">'+rrrTile.replace('</form>','</form>'+questionHelp()));
 const contractsSection="<section class=\"section wrap\" id=\"contracts-public-assets\" aria-labelledby=\"contracts-assets-title\"><p class=\"eyebrow\">Dedicated research section</p><h2 id=\"contracts-assets-title\"><a href=\"/v2/research/contracts-public-assets.html\">Contracts &amp; Public Assets</a></h2><p>What does Pueblo own, who can commit it, what is promised, what is paid, and what does the public actually receive?</p><p><a href=\"/v2/research/contracts-public-assets.html#categories\">Browse contracts, land, leases and procurement</a> · <a href=\"/v2/research/contracts-public-assets.html#cases\">Read local investigations</a> · <a href=\"/v2/research/contracts-public-assets.html#records\">Explore the accountability framework</a></p></section>";
 if(!html.includes('<section class="section wrap" id="full-library">'))throw Error('Missing contracts section anchor');
 html=html.replace('<section class="section wrap" id="full-library">',contractsSection+'<section class="section wrap" id="full-library">');
 html=html.replace(/href="#ask-and-search"/g,'href="#rrr"').replace('Choose one of the 26 tiles below, open any subtopic, and read the answer. Or ask a question in your own words.','Ask your question in the first tile, or explore the subjects below.');
 html=html.replace('<p id="qp-prompt-status"','<p><button type="button" id="qp-prompt-ask-q">Get the answer from Ask Q</button></p><p id="qp-prompt-status"');
 html=html.replace('</head>','<script defer src="/v2/rrr-entry.js"></script></head>');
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
