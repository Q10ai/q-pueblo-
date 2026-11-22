# Q Pueblo v2 — Architecture, Engineering, Security and Release-Gate Audit

**Audit edition:** 2026-11-22 | **Status:** REVIEWED CANDIDATE; **not** editorial publication approval
**Source scope:** Q10ai/q-pueblo- PR #110 source commit `34eb9c31f222bf667e1b4495a7b2766323d92070`; comparison to main `3d32fdb252a51e07f5c32423712c982047f8eea7`. Code-review threads, workflow source, QA artifact `q-pueblo-v2-release-audit`, candidate desktop/mobile screenshots, and exact local readback were inspected. This audit is not a full independent penetration test or a certification of external reporting.

## Product/architecture contract — verified in candidate

1. Exactly **25 illustrated public entry tiles**: first is **What's Happening Now**, followed by 24 subject tiles. The 25th non-tile subject resource is KOS/Ask Q; no 26th homepage tile. Each tile has an authored question/story and subject routes have subtopics. Seven guided topic groups and four guided levels remain.
2. The Now tile leads to **10 featured issue cards**, plus **one clearly secondary agricultural-overtime research story**. This is not 11 featured cards; retain secondary report with dated sources and **its own issue-specific human editorial approval**.
3. The static builder produces 25 subject guides and 11 dated issue readings, preserves historical paths, and indexes 617 public search entries. Counts for 174 historical issues, 211 connected records, 53 living routes, 18 curated reports and 56 institutional labels overlap; none equals 617 separate factual investigations.
4. KOS graph, Twin/Shadow, external expert panel and on-demand retrieval are **non-operational reference capability**, not live AI/public decision authority. Public AI capabilities and autonomous publication remain disabled.
5. Candidate local readback: 411 package file checks passed; 27 responsive browser screenshots had no reported serious/critical automatic accessibility violations; 38 no-JavaScript cases passed. These are local candidate checks, not Cloudflare production proof or manual accessibility testing.

## Findings and control fixes

### P0 / release blocker — legacy Cloudflare workflow can publish an unapproved v2 draft

**Evidence:** `.github/workflows/pages-deployment.yml` triggers on `push` to `main` when `public/**` changes; while the live release ID is `QP-PUBLIC-*`, its legacy deployment branch copies **all** `public/`, including draft `public/v2/`. The v2 publication workflow is manual and gated, but a PR #110 merge could first expose `/v2/now.html`, the 11 static issue readings, the search index and sitemap without using that approval gate.

**Patch:** derive `production_mode=hold-unapproved-v2` whenever `public/v2` exists on `main` but the live release remains legacy. The ordinary legacy deployment job can only run with `production_mode=legacy`. After a duly authorized v2 release the existing `human-v2` skip path remains. This fails closed, and it intentionally suspends *all* automatic legacy publication until the v2 release is approved or the draft removed. Verify this behavior on a separate branch before integrating into PR #110; do **not** merge PR #110 without the corrected workflow.

### P1 / alternate channel — optional GitHub Pages mirror bypasses editorial gating

**Evidence:** `.github/workflows/publish-pages.yml` can be manually dispatched from main and uploads the entire `public/` without a v2-specific approval check. An unreviewed mirror is an uncontrolled disclosure/publication channel even if Cloudflare is held.

**Patch:** explicitly reject the mirror job if `public/v2` is present. A separate reviewed, approval-aware mirror design is necessary before this channel can publish v2.

### P1 / approval record disclosure — public package embeds full reviewer fields

**Evidence:** `scripts/prepare-v2-publication.mjs` originally serialized the complete `approvalRecord` into the downloadable `publication-package.json`, potentially exposing reviewer names, internal source-snapshot locations, operational receipts or non-public links. The source-tree secret scan does not inspect this **generated** approved package.

**Patch:** retain full signed/reviewed approval as a durable GitHub control-plane file; put only `approvalRecordSha256` into the public package. Add a test staging a **synthetic** approved release and asserting that reviewer/snapshot strings cannot appear in the generated manifest. This limits disclosure; separate review of source approvals and staged assets is still required.

### P1 / public GitHub approval metadata — prevent private research disclosure

**Confirmed:** `Q10ai/q-pueblo-` is a **public** GitHub repository. Committing `rebuild/approvals/*.json` to `main` makes that complete attestation readable by anyone, regardless of the Pages package scrub. The original validator accepted any nonempty source snapshot and receipt strings; these could inadvertently disclose internal document links, signed URLs, case notes, or source-store paths.

**Additional patch:** accept only `sha256:<64-lowercase-hex>` digests for external source snapshots and publication/recovery receipts; restrict reviewer fields to public-safe accountable names, reject arbitrary new properties and private `notes`, and test failure modes. Keep the original dated and substantive evidence in an access-controlled repository/vault, retain approval-to-digest provenance, and publish source URLs for claims separately on the public reading page. A digest proves only a byte identity when separately checked against the source; it is **not** proof of source reliability, a human signature, or confidential evidence access control. Obtain reviewer consent before committing public identities.

### P1 / ownership controls — evidence not yet sufficient for production

- `rebuild/approvals/approval-template.json` is `PENDING`; no authentic issue-by-issue reviewer/source-snapshot attestation is on `main`. Do not treat the owner's general request to publish as eleven individually documented evidence reviews.
- The source approval validator checks **presence and exact source SHA**, not real-world identity or accuracy of sign-off. Human access control, required independent maintainers and environment enforcement are necessary. GitHub `main` showed `protected:false` at the audit; `qpueblo-production` GitHub environment protection was **not independently verified**.
- The release action requires all five named CI workflows green on the exact commit, and the production workflow tests file hashes and required security headers. Those features are useful, but only enforce real safeguards when the environment and branch permissions are configured.

### P2 / existing code-review issues — patched, independently examine once more

1. **Full-text search:** Earlier PR review found generated issue sections missing from search. Current builder indexes impacts, actors, options, learning, related issues and sourced text. A regression asserts `unincorporated` retrieves the sheriff-staffing report. Inspect exact output and rerun CI on any amended source SHA.
2. **KOS edge-to-claim graph:** Earlier PR review found an edge could outlive its claim after applying `maxClaims`. Current `createBreakdown()` budgets edge-support claim IDs before accepting an edge; a regression verifies retained edges are linked to present claims. This fix is in a reference-only capability and must not be misrepresented as a live verified knowledge engine.
3. Existing review threads remain open until the reviewer resolves them; a test green state alone is not resolution.
4. Visual review of 1440px and 390px screenshots shows the Pueblo illustrated theme, semantic headings and 25 clickable entry cards. On narrow screens 25 vertically stacked tiles produce a very long page. This is an optional UX optimization, not a release approval substitute. Use real-device keyboard/screen-reader checks, image-license/provenance validation and contrast tests before final public acceptance.

## Explicit limitations and evidence boundaries

- Reported source URL reachability and hashes **do not** establish claim truth, currency, completeness or permission to publish. Recheck official budgets, rate dockets, election/officeholder dates, sheriff staffing records, and agricultural overtime exemptions against dated original snapshots. Publish the 10+1 reports only with documented review.
- The staged candidate local HTTP readback is **not** a production deployment receipt. After actual approved deployment run same-origin exact-file SHA-256 readback, header checks, revision check and rollback rehearsal.
- The exposure scanner recognizes common token patterns and internal account strings only; it cannot certify that no private data, confidential allegation, personal information or copyrighted image is present. Audit archive Markdown and all `public/data` outputs for inadvertent personal/private disclosure.
- No Cloudflare credentials or environment protection settings were inspected. Nothing in this report asserts that the new site is published or its source claims are editorially approved.

## Required pre-release actions, in order

1. Integrate/review the three patch controls above **before** allowing new `public/v2` files on `main`. Confirm ordinary legacy pushes before the candidate still work, candidate merges hold legacy deploys, and manually dispatched mirror cannot bypass the gate.
2. Run Node regression tests, full deterministic build consistency, static checks, browser/keyboard and local exact-package readback on the **new head**; reopen or resolve old review threads based on evidence.
3. Reconcile PR #109 separately, avoiding an unreviewed partial KOS endpoint or duplicate/rebranded category records. Preserve the user's existing 25 tile outlines, artwork and original story/subtopic mapping.
4. Recheck consequential report claims against independent current original sources, then record *11* issue-level approvals (10 featured + one secondary), reviewer identities, source snapshots, privacy/fairness review and recovery receipts **as an immutable main control record bound to the exact reviewed source SHA**.
5. Independently inspect the `qpueblo-production` environment, required maintainers, branch push restrictions, Cloudflare project identity and available rollback.
6. Trigger only `Publish human-approved Q Pueblo v2`. Verify release ID, full package file-by-file comparison, security headers and public capability accuracy. Keep the previous release until gates pass.

**Final disposition:** `ENGINEERING_FIXES_PROPOSED` and `EDITORIAL_HUMAN_GATE_REQUIRED`. No automatic publication, merge or permission bypass is authorized by this audit.
