// Deterministic public navigation projection; adds no new research claims or collection authority.
import assert from 'node:assert/strict';
export const hubPath="/v2/research/news-media-information-infrastructure.html";
export const homepageTile="<section class=\"section wrap\" id=\"news-media-information\" aria-labelledby=\"news-media-information-title\"><p class=\"eyebrow\">Dedicated research section</p><h2 id=\"news-media-information-title\"><a href=\"/v2/research/news-media-information-infrastructure.html\">News, Media &amp; Information Infrastructure</a></h2><p>Explore the region’s news pipeline, Pulse of the People, independent research, source directory and interactive resilience models in one place.</p><p><a href=\"/v2/research/news-media-information-infrastructure.html\">Open the complete collection</a> · <a href=\"/v2/research/regional-information-infrastructure.html\">Information infrastructure research</a> · <a href=\"/v2/research/regional-information-sovereignty.html\">RISA research and models</a></p></section>";
export const hubLink="<p class=\"qp-knowledge-actions\"><strong><a href=\"/v2/research/news-media-information-infrastructure.html\">News, Media &amp; Information Infrastructure</a></strong> — full papers, Pulse, source directory, resilience models and lessons learned.</p>";
export const crosslinkPaths=['v2/now.html','v2/kos/ask.html','v2/kos/media.html','v2/read/subject-media.html','v2/kos/sources.html','v2/regional-pulse-2026-11-27.html','v2/research/regional-information-infrastructure.html','v2/research/regional-information-sovereignty.html','twin.html'];
export function projectInformationHub({read,write}){
 const home=read('v2/index.html'),anchor='<section class="section wrap" id="explore">';
 assert(home.includes(anchor),'Information hub homepage insertion anchor missing');
 assert(!home.includes('id="news-media-information"'),'Duplicate information hub homepage tile');
 write('v2/index.html',home.replace(anchor,()=>homepageTile+anchor));
 for(const route of crosslinkPaths){
  const page=read(route);
  assert(/<h1\b[^>]*>[\s\S]*?<\/h1>/i.test(page),'Missing information hub heading '+route);
  assert(!page.includes('href="'+hubPath+'"'),'Duplicate information hub link '+route);
  write(route,page.replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/i,heading=>heading+hubLink));
 }
}
