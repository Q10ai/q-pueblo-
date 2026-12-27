import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
export const food=JSON.parse(readFileSync(new URL('../rebuild/data/food-access-2026-12.v1.json',import.meta.url),'utf8'));
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
export function validateFood(x){
 assert(date(x.checked)&&date(x.reviewBy)&&x.reviewBy>x.checked);
 const seen=new Set();
 for(const r of x.entries){
  assert.match(r.id,/^[a-z][a-z0-9-]+$/);assert(!seen.has(r.id));seen.add(r.id);
  assert(['locator','regular-hours','not-accepting'].includes(r.status));
  assert(r.name?.trim()&&r.detail?.trim());
  const u=new URL(r.source);assert(u.protocol==='https:'&&!u.username&&!u.password);
 }
 assert(x.entries[0]?.status==='locator','Start with an available referral path');
}
const summary=(label,body)=>`<details><summary>${label}</summary>${body}</details>`;
export function projectResidentTrust({read,write}){
 validateFood(food);
 const update=(route,re,insert)=>{
  const source=read(route);assert.match(source,re,route);assert(!source.includes(insert));
  write(route,source.replace(re,m=>m+insert));
 };
 const cards=food.entries.map(r=>`<li><a href="${esc(r.source)}">${esc(r.name)}</a><p>${esc(r.detail)}</p></li>`).join('');
 update('v2/community-resources.html',/<h2>Food &amp; groceries<\/h2>/,
  `<div id="food-before-you-go"><h3>Need food? Start here</h3><p>Provider pages checked <time datetime="${food.checked}">${food.checked}</time>. Recheck by <time datetime="${food.reviewBy}">${food.reviewBy}</time>. These are dated listings, not a live schedule. Confirm holiday hours and availability before you go.</p><ul>${cards}</ul></div>`);
 const links='<p><a href="/v2/public-trust.html#how-publishing-works">How publishing works</a> · <a href="/v2/public-trust.html#privacy-and-contact">Privacy and corrections</a></p>';
 update('v2/connect.html',/<h1\b[^>]*>[^<]+<\/h1>/,links);
 const methods=`<section id="how-publishing-works"><h2>How we publish and correct research</h2><p>Q Pueblo records the source and its date, separates findings from proposals and estimates, and keeps earlier editions for comparison.</p>${
  summary('Publishing and corrections process','<ol><li>Review the underlying records and label unresolved claims.</li><li>A human authorizes an exact release; automated checks and a recoverable prior release are required before publication.</li><li>Check the live release after publishing. If a claim changes, publish a dated correction that identifies what changed and links to the new evidence. Earlier editions are retained as historical records.</li></ol><p>This is the release process, not proof that every claim has had an independent audit.</p>')}
  <h3>December 24, 2026 · Research updates</h3><ul><li><a href="/v2/now.html#ye-city-budget">City Council budget approval</a> is confirmed by the R4 roll call, 5–2, not by a proposed total.</li><li><a href="/v2/now.html#ye-medicaid-grace">Colorado Medicaid</a> guidance separates January reporting from coverage noncompliance enforcement through June.</li><li><a href="/v2/research/council-dec28-2026.html">Project Falcon</a> is on the December 28 agenda after the veto. No outcome reported before the meeting.</li><li><a href="/v2/now.html#year-end-evidence">Year-end updates</a> include the childcare waitlist, state benefit redesign, appeals and Clerk notices.</li></ul><h3>December 20, 2026 · Research updates</h3><ul><li>The <a href="/v2/research/county-budget-recovery-2026.html#ye-county-budget">adopted county budget figures</a> supersede the October proposal for current comparisons.</li><li>The <a href="/follow-money.html#ye-pura">PURA audit</a> distinguishes authority-wide expenses from the restricted Expanded Downtown District fund balance.</li></ul></section>`;
 const privacy=`<section id="privacy-and-contact"><h2>Privacy and contact</h2><p>For a correction, send the page link, the claim you want us to check, and a supporting public source if you have one. <a href="/v2/connect.html">Open the public correction options</a>. Don’t include passwords, account details, or someone else’s private information.</p>${
 summary('What happens when you use a tool or open a link','<p>The research-library search runs in your browser after loading the published index. The homepage search puts the search words in a Q Pueblo URL, which can appear in browser history or hosting logs. Don’t search for sensitive personal information here.</p><p>External links take you to services with their own practices. If you choose to send email, your mail provider handles it and the recipient sees your return address and what you send. Optional Ask Q features may behave differently from basic library search; read their instructions before entering anything. We have not completed a production-wide network or data-retention audit, and we do not make a blanket no-tracking claim.</p>')}</section>`;
 update('v2/public-trust.html',/<h1>Public trust, disclosures and corrections<\/h1>/,methods+privacy);
}
