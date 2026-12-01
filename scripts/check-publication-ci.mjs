// Unique landmark illustrations: retain exact-revision validation.
// Editorial reading refinement: retain exact-revision validation and existing artwork.
// Align browser assertion with the revised plain-language answer heading; retain substantive answer checks.
// Mobile-flow maintenance: exact-revision gates include welcome order, reduced duplicate forms and compact search.
// Re-run all required gates after adapting the legacy Atlas interaction audit.
// Atlas usability maintenance: require the same exact-revision publication checks.
// Visual maintenance: retest the exact revision, including separate AI and social destination groups.
// Risk-based provisional release policy still requires all five exact-revision CI workflows.
// Read-only exact-revision CI gate. No secrets or API responses are logged.
// This shared release-gate file is intentionally covered by all five required
// main-branch workflows. Inventory-only repairs may otherwise omit browser and
// Pages validation runs. A new candidate must obtain its own exact-SHA results;
// earlier green runs cannot be transferred to a repaired revision.
// The guided-homepage audit repair is a release candidate too: this shared
// trigger ensures the otherwise path-filtered v2 and Pages checks run together.
const sha=process.env.QP_SOURCE_SHA,token=process.env.GH_TOKEN;
if(!/^[a-f0-9]{40}$/.test(sha||'')||!token)throw Error('Exact source revision and read-only GitHub token required');
const required=['validate-v2-rebuild.yml','browser-audit.yml','validate.yml','launch-checks.yml','pages-deployment.yml'];
const url='https://api.github.com/repos/Q10ai/q-pueblo-/actions/runs?head_sha='+sha+'&per_page=100';
const r=await fetch(url,{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'},signal:AbortSignal.timeout(20000)});
if(!r.ok)throw Error('Cannot read exact-revision CI status: '+r.status);
const runs=(await r.json()).workflow_runs||[];
for(const file of required){
 const latest=runs.filter(x=>x.head_sha===sha&&x.path==='.github/workflows/'+file).sort((a,b)=>b.id-a.id)[0];
 if(!latest||latest.status!=='completed'||latest.conclusion!=='success')throw Error('Exact-revision CI gate not passed: '+file);
}
console.log('PASS all five required workflows at '+sha);
