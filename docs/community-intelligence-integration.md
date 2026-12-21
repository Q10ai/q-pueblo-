# Community intelligence integration — 2026-12-21

Initial additive implementation. No existing research removed. Source material: supplied community announcements about outage graphics, local business closures, weather closures and weather-first reporting; these describe reporting categories, not verified incidents. No personal credentials independently verified.

## Shared event contract
Required: stable event ID, facility or utility ID, geographic scope, event type, operating status, source URL, source timestamp, verification status, revision history. Unknown values remain null. Separate permanent closure from temporary disruption; separate restoration estimates from confirmed restoration. Never infer reopening or all-clear from expired warnings or missing feeds.

## Processing
Retrieve official source, hash changed content, deduplicate, classify, verify, stage, publish eligible records with human oversight, retain corrections. No automated feed or publication enabled by this change.

## Remaining implementation
Audit existing registries and generated v2 homepage, integrate navigation and search, migrate remaining project research with provenance, validate source links and accessibility, implement deterministic ingestion with stale-state handling, test and use existing protected release workflow. No new deployment mechanism. Do not treat a commit as production readback.
