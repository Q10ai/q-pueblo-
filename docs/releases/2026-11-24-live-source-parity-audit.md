# Q Pueblo — exact live versus source reconciliation

**Local audit edition:** November 23, 2026 (Mountain time). **Scope:** read-only inspection of live Pages, GitHub, latest CI and draft queues. This document is **not** an owner approval, independent investigation, or deployment certification for unreleased code.

## Production actually observed
- Public host: https://qpueblo.pages.dev/ (HTTP 200 via independent live-page retrieval).
- Exact production release receipt: `c76c8d142edb9ce3a4d9aec6907a36a4ed36cf8f` / `QP-V2-CLEAN-c76c8d142e`, mode `OWNER_AUTHORIZED_WEBSITE_CORRECTIONS`.
- Approved deployment run [45328411909](https://github.com/Q10ai/q-pueblo-/actions/runs/45328411909): preparation and deploy jobs both succeeded, including rollback guard and byte-for-byte live readback.
- Live Now, Visual Explorer and Ask Q pages returned HTTP 200. New source-only civic signals route returned HTTP 404 against the current live host. No assertion that new main-branch changes are deployed.

## Latest source and inventory at inspection
- Source main observed at `4564e259a3732f399ed2fd68eb3b720544ba283a` (repository changes are occurring concurrently; re-read exact HEAD before any release). Earlier code candidate `c07bd41c26bd0c4fbba6969338bc87c79527c6dc` was **three commits ahead** of the verified live source and later amended by other active integration lanes.
- Inspected source tree: **206 HTML**, **86 JavaScript** public files. The 141-route legacy directory and 65-route v2 inventory are intentionally separate; do not sum their research IDs.
- Published/reviewed register snapshot: **616** search entries, **26** home entry tiles (**25** subject families plus Now), **10** featured developments, **25** educational guides, **18** canonical reports, **53** living research routes, **174** historical IDs, **211** connected IDs, **56** dated entity labels, and **347** identity crosswalk entries. Registers overlap and are not unique cases or content quality scores.
- Existing `public/v2/publication-build.v1.json` still says **2026-11-21** with humanEditorialApproval **PENDING** for generated candidate material. The new source revision must not be relabeled as reviewed simply because GitHub checks pass.

## Draft integration lanes — no automatic merges
| PR | Work | Latest inspected checks | Release disposition |
|---|---|---|---|
| [#135](https://github.com/Q10ai/q-pueblo-/pull/135) | Project Falcon longitudinal timeline / second-life analysis | Five successful, but PR remains draft and currently not mergeable | Reconcile against current v2, review dated sources and public spending stages |
| [#133](https://github.com/Q10ai/q-pueblo-/pull/133) | Visual/map navigator | Two failed workflows, draft/conflicted | Repair browser and v2 integrity before any release |
| [#111](https://github.com/Q10ai/q-pueblo-/pull/111) | Traffic/growth and Boulevard corridor | Public Beta Validation failed | Correct tests, reconcile with financial case and check original actions |
| [#108](https://github.com/Q10ai/q-pueblo-/pull/108) | Manufacturing and Made in Pueblo | Multiple workflows failed | Rebase, independently source-check project milestones and actual jobs |
| [#109](https://github.com/Q10ai/q-pueblo-/pull/109) | Contextual KOS research | Four CI checks passed; draft/conflicted | Preserve default-OFF live generation and source boundaries |

**Release control:** source commits, content verification dates, reviewer approvals, deployment SHA and rollback SHA are different records. Do not merge public trust or financial claims by route name, and do not infer that a previously approved one-time UI release authorizes newer candidate code.

## Exact next release gates
1. Re-read main SHA after concurrent work settles; compare with production receipt and enumerate changed paths.
2. Select approved additive paths, review all conflicts and incomplete editorial evidence; carry forward source dates, version history and material unknowns unchanged.
3. Require the five exact-revision workflows and browser/accessibility checks green, plus public exposure/privacy/source review for changed claims.
4. Request genuine exact-SHA owner approval and protected production environment review; never forge or reuse approvals.
5. Deploy through the existing guarded workflow, verify served revision, all public file bytes, safety headers, browser flows and default-OFF functions. Preserve rollback proof and prior public edition.

**Boundary:** This document records an inspection, not complete certification of all pages, live research capabilities, LL archive recovery, source truth or external integrations.
