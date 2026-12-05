import fs from 'node:fs';
import path from 'node:path';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// Native disclosure and links work without JavaScript; never imply live research.
export function guidedQuestions(topic=''){
 const t=String(topic).trim().slice(0,110), n=t.toLowerCase();
 const query=(q,label=q)=>({label,href:'/v2/kos/ask.html?q='+encodeURIComponent(q.slice(0,180))+(t?'&topic='+encodeURIComponent(t):'')});
 const direct=(label,href)=>({label,href});
 if(/things to do, eat, see and create|community life/.test(n))return [
  direct('Find food trucks','/v2/community-life.html#food-trucks'),
  direct('Find restaurants and cafés','/v2/community-life.html#dining'),
  direct('Find specialty shops and markets','/v2/community-life.html#shopping'),
  direct('Find churches and bazaars','/v2/community-life.html#faith'),
  direct('Find church bazaars and fundraisers','/v2/community-life.html#bazaars'),
  direct('Explore local art and classes','/v2/community-life.html#arts'),
  direct('Find dances, music and entertainment','/v2/community-life.html#entertainment'),
  direct('Find sports and leagues','/v2/community-life.html#sports'),
  direct('Find running and cycling events','/v2/community-life.html#races'),
  direct('Find festivals, fairs and holidays','/v2/community-life.html#festivals'),
  direct('Find family activities','/v2/community-life.html#family'),
  direct('Find parks and outdoor recreation','/v2/community-life.html#outdoors')];
 if(/regional news|pulse of the people/.test(n)||!t)return [
  direct('What changed in Pueblo recently?','/v2/regional-pulse-2026-11-27.html#county-budget'),
  direct('What does the 2027 city budget mean?','/year-end-06-city-budget.html#qp-city-budget-findings'),
  direct('What is happening with the county budget?','/v2/research/county-budget-recovery-2026.html'),
  direct('What is happening with county debt, layoffs and public safety?','/v2/research/county-fiscal-workforce-2026-12-04.html'),
  direct('Can displaced county sheriff deputies apply to Pueblo police?','/v2/research/county-fiscal-workforce-2026-12-04.html#deputy-recruitment-20261204'),
  direct('Why are property taxes rising while county services are cut?','/v2/research/county-fiscal-workforce-2026-12-04.html#community-perspectives'),
  direct('Where did marijuana taxes go and what are residents asking about county debt?','/v2/research/county-fiscal-workforce-2026-12-04.html#community-perspectives'),
  direct('What are the municipal jail costs and options?','/municipal-jail-community-safety.html'),
  direct('Can Pueblo City Council remove the police chief?','/v2/research/municipal-jail-2026-11-24.html#leadership-evidence-20261204'),
  direct('What does independent research say about municipal detention, youth and civil mental health treatment?','/v2/research/municipal-jail-2026-11-24.html#leadership-evidence-20261204'),
  direct('What is happening with Project Falcon?','/v2/research/project-falcon-2026-11-24.html'),
  direct('What are people discussing?','/v2/regional-pulse-2026-11-27.html#pulse'),
  direct('How do I find a full research report?','/v2/library.html')];
 if(/city.*budget|budget.*city/.test(n)&&!/county/.test(n))return [
  direct('How much is the city proposing to spend?','/year-end-06-city-budget.html#qp-city-budget-findings'),
  direct('How much money is left in reserves?','/year-end-06-city-budget.html#qp-city-budget-reserves'),
  direct('What happens if revenue falls again?','/year-end-06-city-budget.html#qp-city-budget-stress'),
  direct('Has Council approved the budget?','/year-end-06-city-budget.html#qp-city-budget-status'),
  query('Pueblo city budget effects on public services','How might services be affected?')];
 if(/county.*(budget|fiscal)|sheriff.*staff/.test(n))return [
  direct('What does the county financial model show?','/v2/research/county-budget-recovery-2026.html'),
  query('Pueblo County budget sheriff staffing','What is the impact on sheriff staffing?'),
  query('Pueblo County fiscal recovery alternatives','What alternatives have been studied?')];
 if(/jail|detention/.test(n))return [direct('Read the jail research and cost analysis','/municipal-jail-community-safety.html'),query('Pueblo municipal jail agreement status','What has been decided?'),query('Pueblo municipal jail alternatives costs','What alternatives and costs are documented?')];
 return [query(t+' current findings','What is known so far?'),query(t+' history and decisions','How did this develop?'),query(t+' costs and funding','What does it cost and who pays?'),query(t+' impact on residents','How does this affect residents?'),query(t+' alternatives and outcomes','What options and outcomes are documented?')];
}
export function questionHelp(topic=''){
 return '<details class="qp-question-help"><summary>Need help? Choose a suggested question</summary><p>Open a related answer or search our existing published research. New live research is not enabled; we identify evidence gaps rather than invent answers.</p><ul>'+guidedQuestions(topic).map(x=>'<li><a href="'+esc(x.href)+'">'+esc(x.label)+'</a></li>').join('')+'</ul><p>You can also type any question in your own words.</p></details>';
}
const cityFindings='<section class="qp-knowledge-reading" id="qp-city-budget-findings"><h2>2027 city budget: what the available numbers tell us</h2><p><strong>Evidence checked November 27, 2026.</strong> These figures describe the proposal, as reported by the Pueblo Ledger, not verified final appropriations or audited actual spending. City and County are separate budgets.</p><table class="qp-scenario-table"><thead><tr><th scope="col">General Fund</th><th scope="col">Reported 2026 estimate</th><th scope="col">2027 proposal</th></tr></thead><tbody><tr><th scope="row">Spending</th><td>$120.6M</td><td>$125.0M</td></tr><tr><th scope="row">Revenue</th><td>Not established here</td><td>$117.8M</td></tr><tr><th scope="row">Police and fire</th><td>$66.6M</td><td>$70.5M</td></tr><tr><th scope="row">Ending fund balance</th><td>$34.4M</td><td>$27.2M</td></tr></tbody></table><p>The proposed $7.2M spending-revenue gap is 5.76% of spending. Police and fire account for 56.4% of proposed General Fund spending. The proposed $4.4M increase over estimated 2026 spending is 3.65%; this comparison is not the change from the adopted 2026 budget.</p><h3 id="qp-city-budget-reserves">What happens to reserves?</h3><p>The reported $7.2M drawdown uses about 20.9% of the projected opening fund balance. The reported 2027 Council-designated reserve is $15M, with $3.5M for TABOR emergencies and $8.7M remaining for future spending. These categories are not interchangeable; a fund balance is not automatically unrestricted cash.</p><h3 id="qp-city-budget-stress">What if revenue falls again?</h3><table class="qp-scenario-table"><thead><tr><th scope="col">Illustrative revenue shock</th><th scope="col">Spending-revenue gap</th><th scope="col">Ending fund balance</th></tr></thead><tbody><tr><td>Proposal baseline</td><td>$7.200M</td><td>$27.200M</td></tr><tr><td>1% below proposal</td><td>$8.378M</td><td>$26.022M</td></tr><tr><td>3% below proposal</td><td>$10.734M</td><td>$23.666M</td></tr><tr><td>5% below proposal</td><td>$13.090M</td><td>$21.310M</td></tr></tbody></table><p>Calculated from $117.8M revenue, $125M spending and $34.4M opening balance, holding spending and other flows constant. Not a forecast, audited cash reconciliation or determination of legal reserve availability.</p><h3 id="qp-city-budget-status">What has Council decided?</h3><p>A November 24 secondary meeting report describes budget passage on reconsideration, 5–2. The signed ordinance and amended schedules have not been independently obtained in this pass. The primary PDF was too large to retrieve in this source check, and the online budget summary displayed an expired preview and loading error. The secondary meeting transcript could not be reopened; the 5–2 vote remains a prior reported claim. The city audit directory still identifies fiscal 2024 as its latest posted audit; this does not establish that a 2025 audit does not exist. We have not completed the 2025 audited-to-2026-to-2027 account-level bridge, including legal, audit and lobbying expenditures. No finding of misuse follows from missing evidence.</p><p>Q Pueblo will not present the older research instructions below as completed results. They are retained as historical research context; residents are not expected to perform that reconciliation themselves.</p><p>Evidence: <a href="https://puebloledger.com/government-watch/pueblo-2027-budgets-city-county/">Pueblo Ledger budget figures</a> · <a href="https://www.pueblo.us/92/Finance">City Finance</a> · <a href="https://www.pueblo.us/178/Annual-Comprehensive-Financial-Report">Official audit directory</a> · <a href="https://coloradorecord.org/pueblo/meetings/2026-11-24-city-council-regular-session-nov-24-2026-46d081be-235d-4caa-881a-1e833d677333">Secondary meeting report</a>.</p></section>';
const historicalAnswers={
  "resilience-spill-infrastructure.html":["Arkansas River incident: distinguish the release from the flow discrepancy","The earlier forensic record attributes approximately 4.25 million gallons released to August 26–27 reporting; the city’s September 14 follow-up reports a separate approximately 3 million gallon expected-flow discrepancy. These figures measure different things. The earlier project dossier lists an authorization envelope of $10,279,802 ($7,907,540 base plus $2,372,262 contingency), not an incident cost or payment. The exact engineering relationship, final liability and current river conditions are unresolved. This is not a current water safety clearance.","https://www.pueblo.us/m/newsflash/home/detail/5002"],
  "resilience-wastewater-health.html":["Wastewater monitoring: what the data can and cannot establish","The earlier public-health research identifies aggregate monitoring for fentanyl, xylazine, methamphetamine, cocaine and naloxone. Concentration is not a count of people using a substance, a drinking-water quality finding or a measure of individual behavior. No current concentration trend or validated prevalence estimate is established here. The county dashboard and treatment resources are distinct from the historical sewage incident. In a suspected overdose call 911 and follow dispatcher instructions.","https://county.pueblo.org/public-health-department/substance-use-wastewater-dashboard"],
  "year-end-01-county-financial-crisis.html": [
    "County finances: the recovery margin is narrow",
    "The October preliminary proposal reports $122.67M resources, $121.40M spending, $9.81M reductions and a reported $1.26M operating surplus. At 80% achievement of cuts, the model gives a $702,000 deficit. A separate $22M in anticipated opening financing and asset-sale receipts is not recurring revenue. Of the $41.95M audited 2024 General Fund balance, $4.85M (11.57%) was unassigned. These are different accounting stages; adoption, closings and service effects remain unresolved.",
    "/v2/research/county-budget-recovery-2026.html"
  ],
  "year-end-02-sheriff-staffing.html": [
    "Sheriff staffing: the proposed dollar reduction is not a layoff count",
    "The earlier October presentation lists $46.33M before reductions and $41.44M after a $4.89M target, or 10.55% of the starting budget and about 49.85% of the county-wide $9.81M target. The November 18 warning describes potential cuts, not verified positions eliminated. Neither final roster, shift coverage nor service impact is established. Options include vacancy review, retention and qualified reassignment; no net savings established.",
    "/v2/research/county-budget-recovery-2026.html"
  ],
  "year-end-03-new-jail.html": [
    "New jail: physical capacity does not establish available staffed capacity",
    "The November 24 jail research reports a July move and a design capacity of 672 beds. Current staffed availability and marginal operating cost remain unverified. A worked sensitivity using 20 beds at 75% occupancy produces 5,475 bed-days; hypothetical $60 reimbursement and $100 marginal cost would yield a $219,000 annual shortfall before step costs. This is not a contract price or observed county deficit.",
    "/v2/research/municipal-jail-2026-11-24.html"
  ],
  "year-end-04-municipal-offenses.html": [
    "Municipal jail: what the proposed rates imply",
    "November 23 reporting describes deferral to January 25, 2027, not an approved agreement. At 30 beds and full-year utilization, $77.16 per day would cost $844,902; $83.47 would cost $913,996.50. Billing, guaranteed capacity, medical exceptions and the final agreement remain unverified. Detention, supervision, treatment and a capped hybrid pilot are distinct options; no local comparative safety outcome has been established.",
    "/v2/research/municipal-jail-2026-11-24.html"
  ],
  "year-end-05-sheriff-transition.html": [
    "Sheriff transition: which constraints predate the election?",
    "The October 15 budget presentation precedes the November election. Proposed staffing reductions and budget uncertainty therefore predate the transition. Public disclosure does not establish an individual's knowledge or motives. Commission funding authority, sheriff operating responsibilities, funded positions and actual service outcomes must remain distinct. This edition does not establish certified election totals or an adopted transition staffing plan.",
    "/v2/research/county-budget-recovery-2026.html"
  ],
  "year-end-07-ai-governance.html": [
    "AI governance: useful early applications versus consequential decisions",
    "The November 26 library AI study records a reported multi-model initiative and examines privacy, procurement, accessibility, review and exit controls. A source-linked records assistant is a different risk class from an automated eligibility or employment decision. No measured local savings, verified district contract value or operational Q government integration is established. Human review, non-AI access and bounded pilots are proposed controls, not a claim of legal compliance.",
    "/v2/research/library-ai-governed-intelligence.html"
  ],
  "year-end-08-leap-2027.html": [
    "Modernization: use existing systems before replacing them",
    "The November 24 civic learning study implements browser-local arithmetic scenarios and identifies three practical applications: county finances, jail costs and industrial investment. It does not establish a production regional AI system, measured service savings or field-tested rollout. Read-only integration, parallel validation and rollback are lower-commitment options than immediate replacement; actual five-year cost requires local inventory and procurement data.",
    "/v2/research/civic-learning-empowerment-2026.html"
  ],
  "resilience-aspen-five-year.html": [
    "Aspen Acres: recovery is more than infrastructure repair",
    "The existing investigation separates damage, public costs, assistance, mitigation, housing and household recovery. Its earlier year-end register identifies $321,833.63 in county direct costs; this is not total regional loss or verified current spending. The full investigation contains separate dated packets, not a finding that recovery is complete.",
    "/v2/research/aspen-acres.html"
  ],
  "resilience-regional-shock.html": [
    "Aspen Acres: connected recovery effects",
    "Restoring roads and watershed infrastructure does not establish restoration of household housing, income or business continuity. The existing investigation separates federal, county and household responsibilities and preserves dated evidence. No complete household outcome census is established.",
    "/v2/research/aspen-acres.html"
  ],
  "resilience-burn-scar-mitigation.html": [
    "Mitigation: grants, construction and outcomes are different",
    "The November 27 regional source pass records county-reported acceptance of approximately $18M in watershed protection grant funding. A grant agreement is not verified expenditure, completed treatment or proof of reduced downstream risk. Aspen Acres packets retain the related recovery chronology and evidence limitations.",
    "/v2/research/aspen-acres.html"
  ],
  "resilience-water-drought-budget.html": [
    "Water and regional productive capacity",
    "The existing food and water study reports 13,392 irrigated acres in Pueblo County in 2022. Agricultural acreage is not a measurement of annual municipal water consumption. The five-county Lower Arkansas Valley model is not a Pueblo-specific forecast. No reconciled 2027–2031 municipal supply and demand ledger is established here.",
    "/v2/research/food-water-security-2026.html"
  ],
  "resilience-water-users-industry.html": [
    "Water users: agricultural acreage is not a use allocation",
    "The 2022 agricultural baseline records 758 farms and 13,392 irrigated acres in Pueblo County. These do not establish volumes consumed by parks, golf courses, industrial sites or proposed data centers. Cross-sector allocation shares cannot be calculated without compatible metered and rights data. The regional food-water research supplies the documented agricultural baseline.",
    "/v2/research/food-water-security-2026.html"
  ],
  "community-signals-2026-11-18.html": [
    "Community concerns and the evidence available",
    "The later November 27 Pulse records concerns about staffing, detention and access to local news. These are observed themes, not representative polling. The county financial and municipal jail analyses contain worked scenarios but do not establish local crime causation, a final layoff list or misuse of funds.",
    "/v2/regional-pulse-2026-11-27.html"
  ]
};
export function historicalAnswer(route){
 const v=historicalAnswers[route];
 return v?'<section class="qp-knowledge-reading" id="qp-available-findings"><h2>'+esc(v[0])+'</h2><p><strong>Reused dated Q Pueblo research; not a new independent source check.</strong></p><p>'+esc(v[1])+'</p><p><a href="'+esc(v[2])+'">Read the complete supporting research and evidence</a></p></section>':'';
}
export function foldHistoricalNotes(html){
 const start='<section class="archive-text">',i=html.indexOf(start);
 if(i<0)return html;
 const tail=html.slice(i),end=tail.lastIndexOf('</section>',tail.indexOf('<section aria-label="Original outbound references">')>=0?tail.indexOf('<section aria-label="Original outbound references">'):tail.indexOf('<p><a href="/v2/kos/ask.html">Investigate this topic with KOS</a>'));
 if(end<0)return html;
 return html.slice(0,i)+start+'<details><summary>Earlier edition and research notes (historical)</summary>'+tail.slice(start.length,end)+'</details>'+tail.slice(end);
}
export function projectAnswerDelivery({stageRoot,read,write}){
 const files=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(x=>x.isDirectory()?files(path.join(dir,x.name)):[path.join(dir,x.name)]);
 let count=0;
 for(const f of files(stageRoot)){if(!f.endsWith('.html'))continue;const rel=path.relative(stageRoot,f).replaceAll(path.sep,'/');if(rel==='404.html')continue;let html=read(rel);
  if(['index.html','v2/index.html'].includes(rel)){if(html.includes('id="rrr-form"'))write(rel,html.replace(/(<form id="rrr-form"[\s\S]*?<\/form>)/,'$1'+questionHelp()));continue;}
  if(['v2/kos/ask.html','v2/record.html','v2/library.html'].includes(rel)){html=html.replace(/<script defer src="\/v2\/(?:kos-search-ui|record|library)\.js">/,m=>'<script defer src="/v2/answer-delivery-core.js"></script>'+m);if(rel==='v2/kos/ask.html'){html=html.replace('<form id="ask-kos-form"',()=>questionHelp()+'<form id="ask-kos-form"');html=html.replace('<label for="qified-output">Your generated product</label>\n<textarea id="qified-output" rows="12" readonly></textarea>','<h3>Your research product</h3><div id="qified-readable" class="qp-authored-body" aria-live="polite"></div><textarea id="qified-output" rows="12" readonly hidden aria-label="Copyable research product"></textarea>').replace('Mini-report from the available reading','Complete available answer').replace('Update to the Moment — dated evidence brief','Latest dated update').replace('Build my product','Refresh product');html=html.replace('<p class="eyebrow">Q Pueblo · Search, research and explain</p>','<p class="eyebrow">Q Pueblo · RRR — Rapid Response, Research &amp; Rendering</p>').replace('<div class="kos-query-options">','<details><summary>Optional search preferences</summary><div class="kos-query-options">').replace('</p></div></div>\n<button type="submit"','</p></div></div></details>\n<button type="submit"');}write(rel,html);continue;}
  const h=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);if(!h||!/<main\b/i.test(html))continue;
  const topic=h[1].replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&#39;/g,"'").trim().slice(0,180);
  const form='<form class="qp-followup-form" action="/v2/kos/ask.html" method="get" role="search"><label>Ask about this topic<input type="search" name="q" maxlength="180" required autocomplete="off" placeholder="What else would you like to know?"></label><input type="hidden" name="topic" value="'+esc(topic)+'"><button type="submit">Ask Q</button></form>';
  html=html.replace(h[0],()=>h[0]+form+questionHelp(topic));
  const findings=rel==='year-end-06-city-budget.html'?cityFindings:historicalAnswer(rel);
  if(findings){html=html.replace(h[0]+form+questionHelp(topic),()=>h[0]+form+questionHelp(topic)+findings);html=foldHistoricalNotes(html);}
  html=html.replace(/<details><summary>Read the complete available research edition<\/summary>/g,'<details><summary>Read the complete research</summary>');
  if(rel==='v2/leap.html'){html=html.replace('<section><h2>From knowledge to accomplishment</h2>','<section><h2>What our research makes achievable</h2><article class="qp-knowledge-reading"><h3>County financial recovery</h3><p>At 80% of proposed reductions the dated model produces a $702,000 annual shortfall; adding a 1% revenue miss yields $1.9287M. The goal is recurring balance without unverified savings or unacceptable service losses. These are modeled gaps, not confirmed funding sources.</p><p><a href="/v2/research/county-budget-recovery-2026.html#budget-simulator">Full financial analysis and worked scenarios</a></p></article><article class="qp-knowledge-reading"><h3>Aspen Acres recovery</h3><p>Restored roads, temporary lodging, permanent housing, income and assistance are distinct outcomes. The independent investigation connects the recovery evidence and continuity products; infrastructure repair does not prove that every household recovered.</p><p><a href="/v2/research/aspen-acres.html">Read the independent research and products</a></p></article><article class="qp-knowledge-reading"><h3>Regional industrial development</h3><p>Proposed jobs, cash commitments, construction and employment delivered are distinct milestones. Our Falcon and production investigations quantify conditional costs and payroll, not guaranteed outcomes.</p><p><a href="/v2/research/project-falcon-2026-11-24.html">Falcon findings</a> · <a href="/v2/research/pueblo-production-falcon-2026.html">Production research</a></p></article></section><details><summary>Eight-stage LEAP method</summary><section><h2>From knowledge to accomplishment</h2>').replace('</article></div></section><section><h2>Worked example: county financial recovery','</article></div></section></details><section><h2>Worked example: county financial recovery').replace('<section><h2>Make your preparation record</h2>','<details><summary>Optional personal preparation record</summary><section><h2>Make your preparation record</h2>').replace('</noscript></section><section><h2>After preparation','</noscript></section></details><section><h2>After preparation');}
  if(rel==='v2/research/county-budget-recovery-2026.html'){html=html.replace('<form class="qp-model-form" id="qp-budget-model">','<h3>What the model already tells us</h3><p>The dated baseline has a $1.26M annual margin. A 1% revenue miss nearly eliminates it. Missing opening receipts reduce ending balance, not recurring operating results.</p><table class="qp-scenario-table"><thead><tr><th>Illustrative scenario</th><th>Annual</th><th>Ending</th></tr></thead><tbody><tr><td>Baseline</td><td>+$1.2600M</td><td>+$2.1600M</td></tr><tr><td>1% revenue miss</td><td>+$0.0333M</td><td>+$0.9333M</td></tr><tr><td>80% reductions achieved</td><td>−$0.7020M</td><td>+$0.1980M</td></tr><tr><td>Combined stress</td><td>−$1.9287M</td><td>−$1.0287M</td></tr></tbody></table><p>Illustrative sensitivity, not a current budget forecast. Customize only if you want a different scenario.</p><details><summary>Optional custom scenario</summary><form class="qp-model-form" id="qp-budget-model">').replace('Calculate scenario</button></form>','Calculate scenario</button></form></details>');}
  write(rel,html);count++;
 }
 write('v2/research/answer-delivery-receipt.v1.json',JSON.stringify({schema:'qp.answer-delivery.v1',questionEntrances:count,historicalAnswerRoutes:Object.keys(historicalAnswers).length+1,scope:'Topic-prefilled question entrances, accessible contextual question suggestions, visible existing research and worked examples. City fiscal bridge partial: dated figures and scenarios, not an audit. No live research activated.'},null,2)+'\n');
 console.log('Q_PUEBLO_ANSWER_DELIVERY '+count);
}
