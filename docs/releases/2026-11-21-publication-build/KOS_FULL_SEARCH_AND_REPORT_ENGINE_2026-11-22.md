# Q Pueblo KOS — full-stack search and reporting candidate

**Edition:** 2026-11-22 · **Status:** DRAFT / NON-PRODUCTION / HUMAN RELEASE GATE.  
**Controlling Q10 private lineage:** draft PR #1193, `src/q10_core/kos_federation.py`, `kos_knowledge_engine.py`, `kos_change_engine.py`, `kos_peer_exchange.py`.  
**Existing public-resource origin:** old KOS context PR #109 and `public/data/qp-resource-registry.js`.  
**Child implementation:** clean KOS draft PR #113, building on release-gate PR #112 and clean parent PR #110.

## What was actually implemented

**Public user path:** `/v2/kos/ask.html` implements an answer-first, accessible form. It searches the existing dated local publication index, identifies a matching reading with edition and source-state caveat, lists nearby research, ranks the original 35 public-source registry entries, displays source-specific check/review dates and missing evidence, opens 22 crosswalked subject facets, and shows cost-bounded multi-path investigation plans. A requested comparison place is labeled as a *candidate* until actual comparable records are supplied. Search does not invent findings or imply the whole public web was inspected.

**Source taxonomy:** `public/v2/kos/public-search-categories.v1.json` maps all **61** original Q10 Pueblo source-family IDs to **22 discoverable categories** and the **25** existing public site subject families. These are separate taxonomic dimensions: do not report 61+22+25 as unique information sources. There are **168** authored subcategory anchors under the 25 entry paths.

**Original external registry:** `scripts/project-v2-public-resources.mjs` deterministically derives `public/v2/public-resources.v1.json` from the original catalog of **35** records. Per-record identifiers, publisher, URL, rights label, tags, format, `checked` and `reviewBy` stay unaltered. New external sources will not be limited to 35 once independently authorized providers become operational.

**Answer rendering:** `public/v2/kos-answer-core.js`, `kos-research-core.js`, `kos-search-ui.js`, `kos-search.css` and `kos/ask.html` form the reader UI. Only real previously published text becomes a preview, labeled as previously indexed. Hypotheses and research branches are not facts. No external provider is contacted when a resident performs the local search.

**Optional live discovery:** `functions/api/kos/discover.js` implements a bounded, fixed-host, read-only metadata search through Crossref bibliographic works and U.S. Data.gov catalog. Requirements: `QP_KOS_PUBLIC_DISCOVERY=enabled`, a real `QP_KOS_RATE_LIMITER` with `limit` method, and a private `QP_KOS_RATE_SALT` at least 24 characters. The browser must submit explicit consent via a separate click. Cross-origin requests, large payloads, invalid parameters, unknown providers, private-host URLs, unbounded responses and upstream redirects are denied. Two providers at most, six source records per provider, sequential short-timeout calls. Responses carry unverified metadata only; they never produce factual claims or public publications. **It is not connected to arbitrary websites and remains default OFF.** Actual provider terms, billing, availability and production bindings must be independently checked before activation.

**Comparable and sister cities:** `rebuild/src/kos/comparable-cities.mjs` scores comparison candidates only when original-source data contain comparable units, measurement periods and geography. Separate sourced sister-city relations are not inferred from similarity. There are no asserted real comparable-city outcomes in this candidate.

**Private Q10 search, TTL and version handling:** The private parent branch plans and budgets seven cross-disciplinary search lanes, ingests evidence only under explicit tenant/purpose grant, applies original-source rights and SHA checks, preserves different source freshness/valid-time clocks, detects source/version changes, invalidates downstream candidate answers, and signs public-safe Q-to-Q transfer packets with TTL, recipient scoping and replay controls. This reference system does not yet execute every provider or independently verify any full generated contextual paper.

## Important states and transitions

```
Visitor question / 25 tiles / subject / candidate comparable city
 -> published local search + original public-source catalog
 -> ordered research answer preview and source-status labels
 -> optional explicitly consented, provider-limited metadata discovery
 -> gated private KOS admission: provenance, rights, dates, tenant, original content hash
 -> evidence/claim crosswalk + historical TTG + multiple hypotheses
 -> source-specific TTL and dependent-answer invalidation
 -> draft readable answer, alternatives, sources, uncertainty and amendments
 -> independent source review + actual human approval
 -> protected versioned public report release (not active)
```

**Source roles are distinct:** discovery URL ≠ acquired document ≠ relevant claim support ≠ independent corroboration ≠ human-reviewed finding ≠ authority to publish. Metadata timestamps and catalog `reviewBy` are NOT automatically a factual freshness certificate.

## Test and packaging design

- Q10 private `.github/workflows/kos-federation-tests.yml`: fully offline tests for federation, local file and SQLite readers, source rights, public metadata projection, research paths, explicit grants, peer exchange, TTL events and idempotent replay.
- Q Pueblo `rebuild/tests/kos-universal-research.test.mjs`, `kos-public-discovery.test.mjs`, `kos-comparable-cities.test.mjs` and the prior site suite: category/ID coverage, false-claim exclusion, source-staleness labels, default-off remote access, same-origin consent, fixed upstreams, reply budgets and provider outages.
- `scripts/browser-audit-v2.mjs` tests answer-first flow, source leads, candidate comparison, JS errors and accessibility at 390/768/1440 px.
- The protected `publish-v2-approved.yml` continues to require exact-source SHA and dated 10+1 issue review. It now stages only `functions/api/kos/discover.js` from exact approved source using `prepare-kos-functions.mjs`, confirms the bytes' SHA, and checks the endpoint after deployment. No legacy API collection is copied, and the endpoint cannot generate reports or activate itself.

## No-duplicate and recovery rules

Old PR #109 is a research lead and architecture source, **not** a separate site to redeploy. Do not copy its legacy UI or old Functions recursively into clean v2. Original resource ID families remain source-of-truth; new manifests are derived projections. Reuse Q10's canonical evidence and TTL policies; no competing database, search agent or hourly task was created. Source change receipts invalidate old candidate findings but preserve their versioned history. Human correction and rollback remain mandatory.

## Unclosed release gates

1. **Legacy deep-link migration:** clean v2 stage previously found **718 unresolved reference occurrences** across HTML, indexed research and JS routes. These are not 718 distinct investigations. Do not lift the clean package gate, redirect all gaps to the homepage or copy legacy frontend merely to make the count zero.
2. **Source coverage:** 35 curated leads + existing indexed files do not represent exhaustive public web reach; external API connectors require trusted consent, source rights, rate limit, security controls, real credentials/billing authorization if applicable and original-source verification.
3. **Output quality:** source-backed full contextual Qified papers, dated claim lineage, cross-city comparisons based on actual datasets, uncertainty bounds and TSLP remain individually necessary—not inferred from a green engineering test.
4. **Production:** private repository and client branch remain drafts. No changes are approved for production without exact-current-head CI, independent privacy/security/reader review, source-specific approval for 10 featured plus agricultural overtime, protected Cloudflare environment approval, and file/function live readback.
5. **Offline and outages:** if a provider fails or rate budget is unavailable, expose an explicit source gap and retain accessible dated local readings.

## Maintainer next actions

Run exact-head Node/Python/browser tests and review open PRs #110 → #112 → #113, then resolve identity-safe migration links. Independently test the deployed read-only research endpoint in a protected preview before configuring `QP_KOS_PUBLIC_DISCOVERY` or any paid service. Recover and amend original research where evidence permits; never claim universal, autonomous, full quantum-computing or worldwide web access from a candidate build.

## Amendment 2026-11-22 — full entry and optional broader-web path

**All 25 contextual subject pages** now link directly to `/v2/kos/ask.html?q=<exact authored question>`; **all 168 authored subcategories** likewise link to the same KOS engine with their own search question. This is a single user journey with distinct source identities, not 25 separate search agents. `scripts/check-v2-release.mjs` and `rebuild/tests/kos-universal-research.test.mjs` assert complete 25/168 routing.

The public discovery endpoint can optionally call **Brave Search** for broader public web-index leads, in addition to Crossref and Data.gov. This is **NOT activated, free, or exhaustive by default**. It requires *all* of: `QP_KOS_PUBLIC_DISCOVERY=enabled`, `QP_KOS_WIDE_WEB_ENABLED=enabled`, a real `QP_KOS_BRAVE_SEARCH_TOKEN` (secret), a real `QP_KOS_RATE_LIMITER`, `QP_KOS_RATE_SALT`, and an independently provisioned `QP_KOS_COST_GUARD.authorize` returning `allowed:true` for the specific costed call. A local user must opt in to sending their question outside the site. Missing paid-provider authority returns an explicit coverage gap; no call is made, no budget is bypassed and no key is exposed. The provider returns web-index metadata leads, not verified page contents, findings or approved papers.

Official current references: [Brave Search Web Search API](https://api-dashboard.search.brave.com/api-reference/web/search/get), [Brave Search authentication](https://api-dashboard.search.brave.com/documentation/guides/authentication), [Crossref REST metadata API](https://www.crossref.org/documentation/retrieve-metadata/rest-api/), [Cloudflare Pages direct-upload functions rules](https://developers.cloudflare.com/pages/get-started/direct-upload/). Provider licensing, quote limits, procurement, data retention and price schedule require independent human acceptance before service activation. The direct-upload deployment must include the **reviewed isolated Pages Functions directory** separately from the static site; the workflow verifies code hash and post-deploy readback.

**Audit distinction:** A successful dry-run or valid search JSON is not evidence that every publicly accessible site was searched, that a source passage supports a claim, or that Q10 private assets were published.

## Amendment — governed source-linked report gateway

**Implemented in clean v2 draft:** `functions/api/kos/paper.js` and `public/v2/kos-paper-ui.js` connect the user-facing **Generate a sourced research paper** button to a separately trusted research service. The browser never receives a model token and cannot generate or publish without a permitted upstream.

`GET /api/kos/paper` advertises only configured/unconfigured status. `POST` is default OFF unless `QP_KOS_PAPER_ENABLED=enabled`, `QP_KOS_PAPER_URL` is HTTPS and matches `QP_KOS_PAPER_ALLOWED_HOST`, `QP_KOS_PAPER_TOKEN` is a secret, `QP_KOS_RATE_LIMITER` and `QP_KOS_RATE_SALT` are configured, and `QP_KOS_PAPER_COST_GUARD.authorize()` explicitly approves the billable request. A resident must separately consent to sending their question and optional city comparison outside the browser. The endpoint checks same-origin requests, bounded inputs, upstream timeout, response byte budget, source-ID integrity, paragraph-level source citations and claim/source crosswalk fields. The paper is labeled `PROVISIONAL_SOURCE_SERVICE_REPORTED`, never independently certified or automatically published.

**Cloudflare publication:** `scripts/prepare-kos-functions.mjs` allowlists exactly **two** Functions: `/api/kos/discover` for source discovery and `/api/kos/paper` for source-backed report requests. It does not copy old server code. Their source hashes are verified by the protected workflow, and both GET endpoints require live readback after an authorized deployment. **The real upstream research service is not configured or verified live; no key or paid account was created.**

**Evidence limit:** machine checks of citation shape cannot prove that a source actually supports a claim. Real source retrieval, contradiction tests, dated authority review, human editorial approval and QIFY acceptance still apply. If they fail, no generated paper appears.
