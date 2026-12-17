const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer"
};
const json = (body, status=200, extra={}) => new Response(JSON.stringify(body), {status,headers:{...headers,...extra}});
const bad = (code,status) => json({error:code},status);
const slugOK = s => /^[a-z0-9][a-z0-9-]{0,79}$/.test(s);
const active = "JOIN editions e ON e.id=t.edition_id AND e.state='published'";
const escapeLike = s => s.replace(/[\\%_]/g, "\\$&");
export async function handle(request, env) {
  const {pathname,searchParams} = new URL(request.url);
  if(!pathname.startsWith("/api/")){
    return env.ASSETS ? env.ASSETS.fetch(request) : bad("assets_unavailable",503);
  }
  if(request.method!=="GET") return json({error:"method_not_allowed"},405,{Allow:"GET"});
  if(pathname==="/api/v1/health"){
    if(!env.DB) return bad("database_unavailable",503);
    try{
      const edition=await env.DB.prepare("SELECT id,as_of FROM editions WHERE state='published'").first();
      return json({status:edition?"ready":"no_published_edition",edition:edition??null});
    }catch{return bad("catalog_unavailable",503);}
  }
  const isList=pathname==="/api/v1/topics";
  const detail=pathname.match(/^\/api\/v1\/topics\/([^/]+)$/);
  if(!isList&&!detail) return bad("not_found",404);
  if(detail&&!slugOK(detail[1])) return bad("invalid_slug",400);
  if(!env.DB) return bad("database_unavailable",503);
  try {
    if(isList){
      const q=(searchParams.get("q")??"").trim();
      if(q.length>100) return bad("query_too_long",400);
      const val=searchParams.get("limit")??"50", offset=searchParams.get("offset")??"0";
      if(!/^\d{1,3}$/.test(val)||!/^\d{1,5}$/.test(offset)) return bad("invalid_pagination",400);
      const limit=Math.max(1,Math.min(50,Number(val))), skip=Number(offset);
      const like="%"+escapeLike(q)+"%";
      const result=await env.DB.prepare("SELECT t.slug,t.title,t.description,e.as_of FROM topics t "+active+" WHERE t.title LIKE ? ESCAPE '\\' OR t.description LIKE ? ESCAPE '\\' OR t.overview LIKE ? ESCAPE '\\' ORDER BY t.title,t.slug LIMIT ? OFFSET ?").bind(like,like,like,limit+1,skip).all();
      const rows=result.results??[];
      return json({items:rows.slice(0,limit),nextOffset:rows.length>limit?skip+limit:null});
    }
    const item=await env.DB.prepare("SELECT t.*,e.source_commit,e.source_path,e.source_status,e.as_of FROM topics t "+active+" WHERE t.slug=?").bind(detail[1]).first();
    if(!item) return bad("not_found",404);
    const related=await env.DB.prepare("SELECT t.slug,t.title FROM topic_links l JOIN topics t ON t.edition_id=l.edition_id AND t.slug=l.to_slug JOIN editions e ON e.id=t.edition_id AND e.state='published' WHERE l.edition_id=? AND l.from_slug=? ORDER BY t.title").bind(item.edition_id,item.slug).all();
    return json({slug:item.slug,title:item.title,description:item.description,overview:item.overview,subtopics:JSON.parse(item.subtopics_json),related:related.results??[],provenance:{commit:item.source_commit,path:item.source_path,sourceStatus:item.source_status,asOf:item.as_of,kind:"educational_catalog_not_primary_evidence"}});
  } catch { return bad("catalog_unavailable",503); }
}
export default {fetch:handle};
