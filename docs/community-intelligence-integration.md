# Community intelligence integration — 2026-12-21

Initial additive implementation. No existing research removed. Source material: supplied community announcements about outage graphics, local business closures, weather closures and weather-first reporting; these describe reporting categories, not verified incidents. No personal credentials independently verified.

## Shared event contract
Required: stable event ID, facility or utility ID, geographic scope, event type, operating status, source URL, source timestamp, verification status, revision history. Unknown values remain null. Separate permanent closure from temporary disruption; separate restoration estimates from confirmed restoration. Never infer reopening or all-clear from expired warnings or missing feeds.

## Processing
Retrieve official source, hash changed content, deduplicate, classify, verify, stage, publish eligible records with human oversight, retain corrections. No automated feed or publication enabled by this change.

## Remaining implementation
Audit existing registries and generated v2 homepage, integrate navigation and search, migrate remaining project research with provenance, validate source links and accessibility, implement deterministic ingestion with stale-state handling, test and use existing protected release workflow. No new deployment mechanism. Do not treat a commit as production readback.

## December 26 continuation — existing reader integration

Original PR #337, head f1c0af36ffcc1cc96f7f932a7db44884ab8bf779, proposed a new root page. Its original contract above is retained; its original public page remains recoverable in that PR. Integrate the reader-facing content into the existing resident help and media routes instead of duplicating navigation or introducing a parallel route. NWS, Pueblo County emergency alerts, CDOT traveler information via FAQ, AirNow, Black Hills outage center, FEMA's published preparedness PDF, and Colorado Secretary of State's filing registry were located through their official domains. CDLE and the direct Ready.gov web page returned access errors; use existing employment help and the indexed official PDF, respectively. No verified incident, restoration, closure, personnel fact, or automated data feed is being published. No credential, personal report or backend notes included in the public reader. Keep unknown status explicit, and require an independent event record and authorized publication before any live claim. Existing generated publication manifest must match the revised static pages; full CI and production rollback/readback remain gates.
