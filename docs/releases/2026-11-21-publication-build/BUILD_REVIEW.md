# Q Pueblo publication build — November 21, 2026

> HISTORICAL BUILD RECORD, superseded by the summary-only Top 10 release candidate in PR #119. Previous eleven-report requirements and counts below describe the prior version; do not use them as current deployment instructions. The active procedure is `DEPLOY-CLOUDFLARE.md` and the current code.

Engineering candidate for PR #110. Publication is not approved by this document.

## Reader-facing work completed

- Retained 25 homepage entries, seven guided areas, ten featured developments and the eleventh linked investigation.
- Added 25 complete static subject guides and 11 complete static issue readings. Each issue opens with its question and explanation, provides expandable options and risks, and ends with original sources, dates and a correction link. These pages work without JavaScript.
- Added full-text search over existing public reading pages and separately identified historical, connected and institutional records: **617 search entries**. Collection memberships overlap; this is not a unique-investigation total. External websites, linked PDFs and private records are excluded. Search is local, capped and supports conservative spelling recovery and collection filters.
- Preserved all 174 historical identities, 211 connected identities, 347 identity-crosswalk rows, 53 living readings, 18 curated reports and 56 institutional labels. No candidate identity was silently merged.
- Made 92 historical source-mapping gaps, 15 unresolved institutional labels and ten identity/scope ambiguities inspectable. These are recorded research gaps, not new findings about the institutions.
- Added canonical reading URLs, sitemap entries, downloadable source datasets and stable record IDs. Existing legacy URLs remain available.

## Engineering and recovery evidence

The local regression suite passed **62 tests**. Every existing `scripts/check-*.mjs` structural check passed (the network source-link check ran separately). The v2 browser audit passed 27 phone/tablet/desktop cases with no serious or critical automated accessibility violations, and 38 no-JavaScript reading/fallback cases. Automated accessibility checks do not replace a manual assistive-technology review.

The production baseline was HTTP-read at revision `3d32fdb252a51e07f5c32423712c982047f8eea7`. Its reconstructed static package passed 353 file checks, including the local hash check of Cloudflare's non-served `_headers` configuration; served files were compared by SHA-256. Five required live security headers were present. The rollback files have been reconstructed, not deployed. See `rollback-baseline-readback.json`.

The publication packager promotes the new homepage at `/`, retains `/legacy-home.html`, updates release diagnostics and preserves all existing paths. It creates an exact source-revision receipt and a hash manifest covering the complete package. The candidate flag never grants publication approval.

## Source review evidence and limits

All 30 source URLs returned reachable responses in the availability check. A separate bounded GET readback captured response metadata and body hashes for 29 sources; KRDO returned HTTP 403 to that client. Its article could be read through the separate web reader. Both outcomes are preserved. Neither an HTTP response nor a content hash is a fact check or publication permission.

Limited original-source readbacks confirmed the following narrow distinctions; they do not constitute review of every statement or the full archive:

| Record | Narrow readback | Review still needed |
| --- | --- | --- |
| County 2027 budget page | Lists a preliminary proposed budget and presentations; its adopted-budget heading had no linked adopted file in the readback. | Adopted resolution, schedules and actual expenditures. |
| City Finance page | Links a 2027 proposed budget. | Adoption records and subsequent amendments. |
| Black Hills company rate-review page | Describes its request and proposed effects subject to PUC approval. | Current regulator docket and order; treat company claims as party statements. |
| Pueblo West September board summary | Distinguishes approved infrastructure agreements from proposed budget/rate scenarios and reports no approved rate adjustment at those meetings. | Original minutes, executed agreements and subsequent decisions. |
| Colorado SB26-121 page | Describes the enacted 56-hour threshold beginning January 1, 2027. | Applicability, exceptions and current implementing guidance for any individual case. |
| KRDO November 18 sheriff report | Includes an email describing potential reductions and decisions still under evaluation. | Original staffing/budget records, subsequent decisions and affected-party responses. |

These observations refer to these dated source readings, not a guarantee that a proposal or future decision remains unchanged:

- https://county.pueblo.org/budget-and-finance-department/2027-budget
- https://www.pueblo.us/92/Finance
- https://blackhillsenergy.com/billing-and-payments/rates-and-regulatory-information/2026-colorado-electric-regulatory-rate-review
- https://www.pueblowestmetro.us/Blog.aspx?IID=14
- https://leg.colorado.gov/bills/SB26-121
- https://krdo.com/news/2026/11/18/pueblo-sheriff-warns-layoffs/

## Exact publication procedure

1. Review the PR's exact head and the `q-pueblo-v2-release-audit` Actions artifact. It contains the complete promoted candidate, browser receipts and package readback.
2. An accountable human completes `rebuild/approvals/approval-template.json` as a new immutable approval record on **main**. Bind it to the reviewed source SHA; name publisher, editorial/privacy reviewers and rollback owner; include the engineering, source and recovery receipts; record approval, reviewer and source-snapshot references for **each of the 11 issues**. The template remains pending and must never be treated as signed approval. The validator checks completeness, not a person's identity or the truth of an attestation.
3. Configure required maintainers on the `qpueblo-production` GitHub environment. Repository environment protection settings have not been inspected or changed by this build.
4. Run **Publish human-approved Q Pueblo v2** from main, giving the exact source SHA and the main-branch approval path. The workflow requires all five CI workflows to have succeeded at that SHA, validates the human record, packages only static assets and deploys only the existing `qpueblo` Cloudflare Pages project. Existing protected repository credentials are reused; no key is copied into code.
5. The workflow compares the production bytes of every served package file, follows only expected same-origin `.html` canonical redirects, checks the deployment revision and required security headers, and saves the readback. An HTTP-200 fallback cannot satisfy a hash check.
6. Once the v2 channel is live, the previous automatic legacy deployment job skips production routing. Future v2 updates use the same human-approved workflow. The daily parity workflow reconstructs the expected package from the immutable source revision and main-branch human approval, without depending on expiring Actions artifacts.

Do not interpret merging the draft, a green validation-only Pages run, a locally prepared candidate, or a completed API/mock test as editorial release approval.

## Recovery commands

Prepare and verify a baseline without changing production:

```sh
node scripts/prepare-static-rollback.mjs --sha 3d32fdb252a51e07f5c32423712c982047f8eea7 --out /tmp/qp-rollback
node scripts/verify-publication.mjs --base https://qpueblo.pages.dev --root /tmp/qp-rollback --sha 3d32fdb252a51e07f5c32423712c982047f8eea7
```

After a future release, comparing this older package with current production is expected to fail. An authorized operator can redeploy the preserved rollback directory to the **existing** `qpueblo` Pages project with `--branch=main --commit-hash=3d32fdb252a51e07f5c32423712c982047f8eea7`, then run the same exact readback. Select a newer approved rollback point when appropriate. The directory is static only; do not deploy the repository root or `functions/`.

Read-only source refresh, without automatic publication:

```sh
node scripts/review-v2-sources.mjs --previous docs/releases/2026-11-21-publication-build/source-readback.json
```

Conditional headers reuse the prior receipt where supported. Unchanged bytes are not relabeled as newly verified facts. Changed/unavailable records go to human review. This command was not added as a second recurring research automation.

## Outstanding release authority and capability boundaries

Human editorial review of all consequential claims, dated source snapshots, privacy/fairness decisions and named publication authority remain **pending**. Current/incoming officeholder identities and unresolved legacy relationships are not silently promoted by the new search. This build does not activate autonomous KOS retrieval, public live AI answers, expert consultations, an operational regional Twin, private intake or automatic publication. Those are separate capability releases.
