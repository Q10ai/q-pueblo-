# Q Pueblo v2 — Release Readiness, Ownership and Rollback
Edition: November 21, 2026. Status: reviewable draft, not a production authority.

## What exists
- Exactly 25 illustrated story-first homepage entrances, with What's Happening Now as one of the 25.
- Seven discovery groups, four expanding guided search levels, forgiving local keyword search, 25 underlying subject records, 11 dated issue records, of which 10 are editorially featured and 1 remains linked, with source links and review dates.
- LL/Quilt/LEAP links, macro-to-household issue impacts, original Q Pueblo artwork and access to existing legacy learning, entity, Twin, participation and research-library routes.
- The KOS methods guide is reachable beside Explore; it is not a 26th homepage tile.
- Pueblo/Colorado illustrations are artwork, not documentary photographic evidence. Entry writing targets an average high-school reading level.

## What is NOT operational
Measured audience popularity analytics, independently verified live source retrieval, complete automated investigative papers, live AI question answering, real external model review, authenticated professional expert panels, autonomous publication, verified live fiscal ledgers or a fully operating Digital Twin. Simulated reviewers and linked legacy pages do not establish those capabilities.

## Data contracts
- public/v2/entry-stories.v1.json — 25 entry questions, teaser stories, local scene anchors, illustration declarations.
- public/v2/explore-levels.v1.json — seven groups partitioning the 25 visible entries.
- public/v2/subjects.v1.json — 25 subject IDs, overviews, subtopics and related subjects; KOS is the method guide.
- public/v2/now-2027.json — ten editorially featured and one additional connected dated investigations, sources, official/process status, impacts, crosswalks and review deadlines.
- public/v2/search-explorer.js, site.js, detail.js — four-level browser navigation, public keyword search and safe rendered stories.
- scripts/check-v2-content-integrity.mjs — deterministic source review queue and honest release-gate report.

Do not overwrite source history, claim ledger status, entity appointments or corrections silently. Separate proposed, approved and spent funds; unknown is not zero. Allegations are not findings. Crosswalks are not evidence of causation.

## Gate G0 — Evidence and editorial approval
For every time-sensitive or consequential claim, reopen the original source, record publisher, date, snapshot/version, applicability and dispute status. Review allegations, rights impacts, costs and conflicting statements independently and proportionately. Record explicit accountable human approval.

## Gate G1 — Engineering integrity
Run the repository's regression, static site, content hierarchy and route-inventory scripts:
  node --test rebuild/tests/*.test.mjs
  node scripts/check-v2-release.mjs
  node scripts/check-v2-content-integrity.mjs
  node scripts/check-site-inventory.mjs

The content script produces release-audit/v2-review-queue.json and release-audit/v2-readiness.json. These show recorded links and review deadlines, not externally confirmed current facts. Do not convert an automated pass into editorial verification.

## Gate G2 — Real browser and accessibility
Run the pinned Playwright/axe workflow at phone, tablet and desktop sizes. Verify keyboard focus, four expandable levels, deep links to story sections, misspelling recovery, accessible headings, sufficient color contrast, alt text, no horizontal overflow, no broken pages and meaningful offline fallbacks.

## Gate G3 — Privacy and security
Protect personal and sensitive records, source licenses, unknown or hostile links and public legal allegations. Prevent unsafe HTML, undisclosed tracking, direct AI provider calls and automated publication. Any future provider must be separately licensed, scoped, consented, cost-bounded, logged and human-reviewed.

## Gate G4 — Exact production verification
The production branch remains main. A green GitHub workflow for a draft branch may validate release assets without deploying them. After authorized deployment, verify the exact SHA and live hostname by HTTP-reading all priority pages, assets, data JSON and scripts. Recheck mobile keyboard use and displayed source dates.

## Gate G5 — Human release and rollback
Record responsible publisher, reviewers, exact approved commit, verification receipts, correction channel, limitations, tested previous version and rollback command/owner. Only then approve merging and production routing. Preserve legacy routes until their replacement is proven.

## Incremental activation backlog
P0: human fact-checking with source snapshots, correction log and disputed-status tracking.
P0: stage readback, link verification and rollback tested against exact deployed SHA.
P0: verified regional entity/officeholder authority and date-specific identity crosswalks.
P1: full-text search over reviewed public documents, with stale labels and typo/synonym handling.
P1: read-only automated review reminders; do not automatically promote findings.
P1: LL/Quilt/Twin integration connected to documented records and clearly labeled scenarios.
P2: live KOS retrieval, provider/evaluation harness, independent audit and governed full-paper generation.
P2: real expert consultations with credentials, conflicts and consent verified, distinct from simulated panels.

## Failure and abuse responses
A missing or changed source must become a visible gap, not a generated update. A new officeholder gets a dated new record, not silent overwriting. Conflicts receive procedural stages and relevant responses, not unproved accusations as facts. Missing spending figures remain unknown. A failed plugin or model is isolated; public browse-only pages stay accessible. Harmful or broken deployment is rolled back to the approved commit with a public correction.

Build-ready means readable and testable. Publish-ready additionally requires G0 through G5 with human evidence. Operational KOS activation is a distinct release.

## Publication engineering completion — November 21
The 36 static readings, full public-library search, explicit reconciliation gaps, exact candidate packager, production hash verifier, tested baseline reconstruction and human-approved publication workflow are documented in `docs/releases/2026-11-21-publication-build/BUILD_REVIEW.md`. This completes the publication engineering path without asserting G0 human editorial approval. The same Actions artifact includes the promoted-root candidate and exact browser/readback receipts. The source baseline is not an operational KOS activation.
