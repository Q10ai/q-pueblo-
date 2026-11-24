# Q Pueblo production economy integration — November 23, 2026

**Release channel:** Clean v2 static publication (existing `qpueblo` Cloudflare project)  
**Source branch:** `research/pueblo-production-merged-made-20261123`  
**Engineering stage:** Candidate for pull-request CI  
**Editorial authority:** Human review **pending**  
**Published status:** Verify only through exact Cloudflare URL/readback; a source commit does not publish.

This technical evidence review complements the existing [Made in Pueblo](../../public/v2/made-in-pueblo.html) story and the November 23 Council Watch rather than replacing either.

## Change set

| Layer | Artifact / action | Boundary |
| --- | --- | --- |
| Reader | `public/v2/research/pueblo-production-portfolio-20261123.html` | A single public-facing, four-project source-bound living article; not a completed audit |
| Structured research | `public/data/qp-production-portfolio-20261123.json` | Project lifecycle, financial states, provenance, source links and unresolved verification |
| Archive | `research/packets/QP-ECON-PRODUCTION-20261123.md` + `INDEX.md` | Versioned packet and evidence requirements; no private images |
| Now | `public/v2/now.html` | Additional developing-story card outside immutable editorial Top 10 |
| Economy entry | `public/v2/kos/economy.html` | Connect production article and source register |
| Broader investigation | `public/research/economic-development-20261119.html` | Preserve earlier research; link newer source edition |
| Publication | `scripts/build-v2-publication.mjs`, `public/v2/publication-build.v1.json`, `public/sitemap.xml` | Explicit v2 route allowlist; page hash and source-dated crawl entry |
| Checks | `scripts/check-production-portfolio.mjs`, `.github/workflows/validate-v2-rebuild.yml` | Enforce source/stage boundaries, correct route, report inclusion and JSON inclusion in clean package |

## Source snapshot

Primary City Council meeting on 2026-11-23: https://puebloco.portal.civicclerk.com/event/1691/overview

- Falcon N7: first-presentation MOU, not proof of completed approval.
- Little Leaf R12/R13: final-presentation proposed lease and employment ordinances, R13 proposal includes $6,169,600 appropriation. No outcome was certified from the agenda at this stage.
- Ecoasis remains a developer-project assertion pending a controlling county docket.
- Driven Plastics existing activity should not be confused with certified current jobs or independent road performance.

Secondary-source claims from Nicki Hart's 2026-11-20 article remain attributed. The example $35.24 million annual payroll combination is arithmetic, **not** a projected or observed net public benefit.

## Required verification

1. Run `node --check scripts/check-production-portfolio.mjs`.
2. Run `node scripts/check-production-portfolio.mjs`.
3. Run `node scripts/build-v2-publication.mjs --check`; do not silently regenerate or overwrite reviewed source during release.
4. Run `node scripts/check-v2-release.mjs` and `node scripts/check-site-inventory.mjs`.
5. Run full KOS and browser audits on the exact PR head, including the clean candidate stage; inspect `clean-migration-readiness.json`.
6. Confirm report is served unabridged at `/v2/research/pueblo-production-portfolio-20261123.html`, raw registry at `/data/qp-production-portfolio-20261123.json`, and links appear on `/v2/now.html` and `/v2/kos/economy.html`.
7. Review the Council meeting's final recorded vote and the controlling executed agreements. Append a new dated edition rather than changing old stage descriptions silently.

## Non-activation and release gates

No public autonomous KOS, live Twin, private evidence ingestion, source-crawler execution or automatic publication is enabled by these files. The original publisher's editorial and privacy checks, exact revision approval, CI results, existing Cloudflare credentials, human protected environment and post-deployment hash readback are all separately required under `DEPLOY-CLOUDFLARE.md`.

Do not claim `/v2/research/pueblo-production-portfolio-20261123.html` is currently live unless fetched from production after the actual approved workflow.
