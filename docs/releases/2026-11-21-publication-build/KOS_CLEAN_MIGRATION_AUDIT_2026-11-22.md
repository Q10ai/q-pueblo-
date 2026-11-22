# Clean Q Pueblo v2 — legacy knowledge and URL migration assurance

**Audit date:** 2026-11-22. **Status:** ENGINEERING CANDIDATE — MIGRATION BLOCKED. **Do not deploy.**

## Concrete latest results

The new clean static packager in `scripts/prepare-clean-v2-publication.mjs` produced a candidate of **100 package files** with **zero copied legacy frontend files** at source commit `e4b113cb4760f7f511c950c3f5d0184adcf9a413`. The CI candidate audit detected **718 unresolved reference occurrences** across three surfaces: HTML links, the public search-index document URLs, and JavaScript navigation links. This is **not** a count of distinct missing pages, distinct sources or unique research reports. It supersedes the HTML-only 192-occurrence preliminary number. The exact gap list is in the CI artifact `clean-migration-readiness.json` for that revision.

The package's `publicationApproved` flag remains false, and the human-approved Cloudflare workflow now calls the clean packager. **Any unresolved reference causes the approved packaging job to fail closed.** Neither merged production content nor editorial approvals were changed by this patch.

## Reconciliation without legacy UI contamination

1. **Authority and provenance:** Locate the source record in the original versioned public register or private approved parent. Preserve canonical claim/source IDs, dates, author, jurisdiction, rights, exclusions and historical amendments. Duplicate search references should resolve to one canonical old identity, never be counted as new evidence.
2. **Content translation:** Generate a clean, independently rendered v2 reader view from source-safe records, preserving the original report substance and evidence links when approved. Do not import old JavaScript/CSS, routes as assumed authority, tracking, unverified allegations, or private memories.
3. **Navigation remap:** Use an explicit, testable `oldRoute -> newRoute` map with a lineage identifier and review state. The replacement must actually contain the intended substantive content before redirecting; a generic landing-page redirect must not masquerade as a preserved deep link.
4. **Index regeneration:** Rebuild `v2/library-index.v1.json`, in-tile connection links and guided-search destination records from those reviewed v2 routes; scan *all three* route-reference surfaces before asserting closure.
5. **Risk-tier review:** Recheck current or legally consequential claims (public office, finance, budgets, rates, lawsuits, rights, service eligibility and agricultural labor law) against dated original sources. Historical entries may carry explicit not-current states and relevant primary material.
6. **QA and proof:** Run exact-commit deterministic builds, no-JavaScript/accessibility/device tests, source/identity crosswalk checks, cryptographic file manifest, independent privacy/security review, rollback rehearsal and real deployed readback.
7. **Human gate:** Obtain named reviewers for all ten featured issues plus agricultural overtime, recorded source snapshots, consented public attestations and protected production environment maintainers.

## Engineering invariant

A static v2 reader can link to original externally owned public evidence, but **may not depend on old local frontend pages being in the v2 deployed package**. A legacy endpoint, synthetic Twin, KOS method label or previous review snapshot is never silently promoted into current verified knowledge. Private Q10 database and storage integrations use the separate tenant-isolated federation contract; public Q Pueblo imports only a bounded, reviewed metadata projection.

## Current deliverables and statuses

- 25 illustrated entry paths plus the supporting KOS/source guide — IMPLEMENTED DRAFT.
- 168 source-outlined subcategory anchors and extended context — IMPLEMENTED DRAFT, full factual research not proven per subtopic.
- 10 featured + one secondary current issue readings — SOURCE RECHECK / EDITORIAL APPROVAL PENDING.
- Local guided search suggestion records — IMPLEMENTED DRAFT, browser QA required for current head.
- Private Q10 allowlisted-file and SQLite source adapters — OFFLINE TESTED; live provider API connectors not authorized/connected.
- Public-safe Q10→Q Pueblo metadata projection interface — IMPLEMENTED DRAFT; not a public data feed.
- Clean static output, 100 files, no legacy frontend — STAGE TESTED; 718 unresolved reference occurrences, so RELEASE HOLD.
- Production endpoint — UNCHANGED; automatic draft deployment disabled.

**Release condition:** route-equivalence review and link migration closure, actual publication/source approvals, protected Cloudflare release, exact readback, and human acceptance. Do not equate 100 staged files or green engineering CI with permission to publish.
