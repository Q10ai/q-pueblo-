// Example disclosure component v1.0 candidate; no network or side effects on import.
export function renderExample(record, doc = document) {
  const statuses = ["documented","derived","illustrative","simulated","hypothetical"];
  if (!record || !statuses.includes(record.status) ||
      ![record.title,record.description,record.limitations].every(x => typeof x === "string" && x.trim())) {
    throw new Error("Invalid example record");
  }
  const sourceUrls = Array.isArray(record.sources) ? record.sources.map(s => new URL(s.url)) : [];
  if (sourceUrls.some(u => u.protocol !== "https:")) throw new Error("Only HTTPS source links");
  if (record.status === "documented" && !sourceUrls.length) throw new Error("Documented example needs sources");
  const section = doc.createElement("section");
  section.className = "q-example";
  const h = doc.createElement("h3"); h.textContent = record.title; section.append(h);
  const label = doc.createElement("p"); label.textContent = "Example type: " + record.status; section.append(label);
  const p = doc.createElement("p"); p.textContent = record.description; section.append(p);
  const caveat = doc.createElement("p"); caveat.textContent = "Limitations: " + record.limitations; section.append(caveat);
  const details = doc.createElement("details");
  const summary = doc.createElement("summary"); summary.textContent = "Explore the example"; details.append(summary);
  if (record.method) {const method=doc.createElement("p");method.textContent=record.method;details.append(method);}
  for (let i=0;i<sourceUrls.length;i++){const p=doc.createElement("p");const a=doc.createElement("a");a.href=sourceUrls[i].href;a.textContent=record.sources[i].label||"Source";p.append(a);details.append(p);}
  if (details.children.length>1) section.append(details);
  return section;
}
