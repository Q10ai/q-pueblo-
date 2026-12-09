# QPueblo multiscale issue standard
Edition: 2026-12-08 | Status: research integration proposal, not a production release.

Extends EDITORIAL-PROTOCOL.md and docs/story-first-answer-standard.md. Use the existing issue identities, story, paper, source and entity indexes. No Gamma dependency. Public story first, approximately grades 9–10, with full authored research and original source links underneath. No automatic publication or invented report when evidence is missing.

## Coverage contract
For every issue, screen global, federal, state, regional, county, municipal, institutional, neighborhood, block/street, community group and household/individual scales. These are lenses, not a strict territorial hierarchy. Identify actual relevant jurisdiction, geographic boundary, dates, affected groups, denominator, data resolution and source. Distinguish actual observations from proposed or hypothetical outcomes. Mark each lens evidenced, research lead, unknown, or not applicable with reason. No private household identifiers or small-cell disclosure; use aggregate data and voluntary, safely anonymized accounts. Do not infer block-level outcomes from county averages.

Record directional links: top-down, bottom-up, horizontal, feedback, cumulative and cost displacement. Every edge has a source and target, relation, time window, geography, mechanism, evidence status, source locator, alternative explanations and confidence limitation. Record direct, second-order, third-order and later effects only where traceable; possible positive, negative, neutral and mixed consequences are all eligible. A chain is not proof of causation. Never add impacts across overlapping geographies or count transfers as new money. Compare baseline, change, counterfactual and confounders when data permit.

## Issue package — 24 checks
1. Public story
2. Authored research report
3. Facts, figures and findings
4. Primary-source links with access and document dates
5. Entities and verified roles
6. Historical timeline and revisions
7. Top-down pathways
8. Bottom-up pathways
9. Regional and geographic coverage
10. Related issue crosswalk
11. First-order effects
12. Second-order effects
13. Third-order and cumulative effects
14. Financial/resource flows and denominators
15. Legal/regulatory authority
16. Community observations (signals, not established facts)
17. Counterevidence and alternative explanations
18. Conditional scenarios, where appropriate
19. Accessible visuals, where useful
20. Unresolved questions and likely custodians
21. Correction/version history
22. Monitoring indicators and freshness
23. AI test-bed observations and limitations
24. Publication, accessibility and live parity verification

All checks use explicit states: evidenced, partial, gap, not-applicable, or not-assessed. A not-applicable state needs a reason. A mapped link is a lead, not an evidence review. Automated metadata matching is not a completed editorial audit. Keep existing dated snapshots immutable; corrections are append-only. Publish public-safe findings with documented owner authorization and exact-revision engineering checks per existing editorial and release protocols.

## Integration
Use historical:<ID> and connected:<ID> namespaces and existing identity crosswalk. Candidate matches are not merges; no fuzzy ID joins or source transfers. Link authored papers and public stories only through explicit verified references. Maintain a separate audit output per dated run. The audit script reports structural presence, never certifies substantive completeness. Existing UI and deployment paths remain unchanged in this branch.

Pilot: research/packets/QP-FISCAL-MULTISCALE-2026-12-08.md. Audit: node scripts/audit-multiscale-coverage.mjs > /tmp/qp-multiscale-audit.json
