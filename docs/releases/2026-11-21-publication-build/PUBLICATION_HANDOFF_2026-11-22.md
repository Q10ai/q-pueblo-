# Q Pueblo — production-release handoff (2026-11-22)

> HISTORICAL HANDOFF, superseded by PR #119's one-page Top 10 summary model. The eleven-report queue and old candidate SHA below are retained for provenance only, NOT as actionable release blockers. See the current deployment procedure and source checks.

**Authorization request:** Site owner has instructed the team to publish the new Q Pueblo website and retain all of the KOS/search/report builds. **No fact-checking, named editorial signature, secrets access or production-environment confirmation was supplied by that instruction alone.** Do not counterfeit a human attestation or bypass the protected workflow.

**Repo:** `Q10ai/q-pueblo-` · **Candidate:** PR #113 (`q-pueblo/clean-kos-every-tile-2026-11-22`) layered on PR #112 and parent PR #110.  
**Source candidate at this handoff:** `2f7ab919f705c24113aa79f4f348528df1cabab9`; future commits supersede the approval SHA and require exact-head validation.  
**Active deployment remains:** existing Cloudflare Pages project `qpueblo` at `https://qpueblo.pages.dev`. No deployment from a draft or ordinary PR check.  
**Rollback provenance:** published-baseline revision `3d32fdb252a51e07f5c32423712c982047f8eea7` has an earlier content-readback receipt. Revalidate the latest live baseline and preserve full package before any new production release.

## What the clean website includes

- The original **25 illustrated homepage pathways** with their **168 distinct authored subcategories**, each linked to one answer-first Ask KOS interface. The first current-issues pathway retains exactly **10 featured readings plus 1 secondary agricultural overtime reading**.
- The 617-entry prior-public-research index (overlapping collections), 35 original public resource leads, 61 original source-family identifiers and 22 grouped discovery categories. These are separate inventory dimensions.
- A readable, source-status-preserving research workflow, source-specific TTL indicators, history and alternative-explanation planning, and optional comparable/sister-city scopes without invented outcomes.
- The original public historical reading paths preserved as **text-only noindex historical editions** with original public-file SHA-256 digests and no legacy scripts or stylesheet. Explicitly referenced public JSON/CSV downloads carry their own source hash receipt.
- Two separately staged, default-OFF Pages Functions (`/api/kos/discover` and `/api/kos/paper`) with consent, fixed providers/upstream, real cost guard, rate limit and human release authority. No Q10 private source bytes or model secrets are publicly shipped. **No paid API activation is authorized by this release.**

## Outstanding issue-specific human source attestations

The approval schema requires human-authored public-safe SHA-256 source-snapshot receipts. The table below is an **open review queue, not an approval**. All 11 records must have authentic reviewer identity, tested source snapshots, privacy/fairness review and completed release decision before the approved publisher may be dispatched.

| # | Record ID | Existing status | Review due | Approval |
|---|---|---|---|---|
| 1 | `qp:change:public-trust-transition-2027` | Oversight questions · claims require proof | 2026-12-01 | **PENDING** |
| 2 | `qp:change:regional-jobs-coordination-2027` | Partnership transition · results to verify | 2026-12-10 | **PENDING** |
| 3 | `qp:change:county-budget-2027` | Preliminary · under review | 2026-11-30 | **PENDING** |
| 4 | `qp:change:city-budget-2027` | Proposed · under review | 2026-11-30 | **PENDING** |
| 5 | `qp:change:energy-rate-2027` | Rate proposal · decision pending | 2026-12-03 | **PENDING** |
| 6 | `qp:change:medicaid-2027` | Enacted · upcoming | 2026-12-01 | **PENDING** |
| 7 | `qp:change:sheriff-staffing-2027` | Staffing reductions under consideration | 2026-12-05 | **PENDING** |
| 8 | `qp:change:csac-2027` | Funding dispute · decisions pending | 2026-12-08 | **PENDING** |
| 9 | `qp:change:pueblo-west-infrastructure-2027` | Projects approved · budget/rates under review | 2026-12-15 | **PENDING** |
| 10 | `qp:change:ai-records-transition-2027` | Transition analysis · local costs not yet quantified | 2026-12-15 | **PENDING** |
| 11 | `qp:change:ag-overtime-2027` | Enacted · upcoming | 2026-12-15 | **PENDING** |

## Release blockers (must resolve before deploying)

1. **Route migration:** the historical migration reduced the initial 718 unresolved local references to **1**, as shown by the previous completed clean-package audit (`c89656b6f9c382aab9fbc605df3157cd6d371813`). The last `/research/economic-development-20261119.html` route has been added to the migration; exact-current-head success and a **zero-gap** receipt still must be confirmed.
2. **Named publication approvals:** `rebuild/approvals/approval-template.json` is only a template. A newly human-authored approval JSON, with authenticated names, real source-snapshot digests for every issue, rollback owner/receipt and privacy review, must live on the controlled `main` revision.
3. **PR dependency and independent review:** promote and review #112 into the #110 candidate branch, then #113 into that combined branch, then merge the exact validated result to `main` only when maintainers accept the candidate. Merely merging cannot grant a deployment approval.
4. **Cloudflare production:** ensure the `qpueblo-production` GitHub environment requires maintainers and that narrowly scoped account/deploy secrets are available. No plaintext keys in repo or chat.
5. **True production step:** from **Actions → Publish human-approved Q Pueblo v2 → Run workflow** on main, supply exact approved 40-char `source_sha` and the human approval file path `rebuild/approvals/<approved>.json`. The workflow rechecks five CI workflows, prepares a clean exact-SHA package, verifies both default-off API gateway hashes, waits on production environment protection, deploys the existing `qpueblo` Cloudflare Pages project, then hashes the entire live deployment.
6. **Post-release:** verify hero, all 25/168 subjects, the ten issue readings and one secondary, archive and downloads, Ask KOS, two inactive-by-default API health routes, source integrity, noindex archive, mobile accessibility, 404s, security headers, and return path to the prior release. Record the production readback and any amendments.

**Forbidden shortcuts:** approving oneself on behalf of unnamed reviewers; filing arbitrary hashes as if they were reviewed source snapshots; widening public model access; turning paid API calls on; deleting the old release; treating 200 fallback HTML as a working migrated document; copying old JS/CSS to force a zero missing-link count; publishing private Q10 research to Q Pueblo.

**Decision state:** SOURCE-BOUNDED ENGINEERING CANDIDATE; PUBLICATION HELD UNTIL AUTHENTIC APPROVALS AND VERIFIED LIVE DEPLOYMENT. This handoff is a versioned build receipt, not an editorial finding.
