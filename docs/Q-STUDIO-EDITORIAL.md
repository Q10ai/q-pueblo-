# Q Studio — Q Pueblo editorial workspace v1

This is a bounded editorial integration for the existing static Q Pueblo site, not a website migration. It uses the hosted Pages CMS GitHub application as an optional editing client. The owner must authorize that application for this repository only; no installation or authenticated session is implied by the configuration.

## Owner setup

1. Open https://app.pagescms.org/ and sign in as the GitHub account authorized for Q10ai/q-pueblo-.
2. If requested, install the Pages CMS GitHub app for only Q10ai/q-pueblo-. Review its actual permissions; do not grant access to q10-core or other repositories.
3. Open Q10ai/q-pueblo-, select branch **editorial/studio-v1**, and check that the Website sections, Corrections and improvements, Incoming research and social signals, and Featured priority nominations forms appear. Do not edit main.
4. Save one small homepage wording change. Verify its Git diff contains only editorial/homepage.json. An app save is a draft-branch commit, not a production release.
5. Use the pull request checks to review a candidate. The existing release pipeline remains the only production route: merge reviewed changes, regenerate derived assets when needed, authorize an exact revision, pass CI and verify production readback.

The project is a PUBLIC GitHub repository. Its branches and commit history are public. Do not upload raw screenshots, private tips, addresses, private messages, personal health information, or identifying information about private people. Submit only public-safe summaries and public URLs. Use the existing private research process for restricted material. CMS configuration is an editing convenience, not an access-control boundary for a GitHub manager.

## Editing scope

- Homepage wording: three allowlisted section headings and introductions, rendered as escaped text during the clean site build. Links, stable IDs, layout, evidence and publication controls remain unchanged.
- Corrections: a maintained request list, including exact public page, current wording, proposed correction, type and optional source. No automatic application.
- Signals: a maintained list of public-safe observations, source links and existing issue IDs. A signal is not a finding.
- Featured nominations: candidate records, rationale and evidence for editorial selection. Saving a nomination does not reorder the current ten or authorize publication.

The source registry and all historic versions remain authoritative. The daily review queue covers historical records, connected records, entities, living research, curated reports, coverage candidates and existing featured/update/resource lanes, with explicit overlapping counts. Crosswalk candidates are not silently merged. A missing source or review date remains unresolved.

## Release lanes

- Typo/grammar: text diff, stable section check, automated regression checks, owner release.
- Wording/layout/artwork: semantic or visual check, accessibility and source preservation, owner release.
- Factual correction: original records, dated evidence, changed claim, retained historical edition, owner release.
- New signal: deduplicate and reconcile existing issue IDs; research before promotion.
- Featured nomination: choose ten based on documented urgency, consequence and evidence; maintain non-featured records. Rotating in a new featured topic still requires the existing story/artwork schema and deterministic site rebuild. This first version does not provide drag-and-drop or direct live reordering.

## Preview and verification

The PR's normal v2 CI builds and checks the exact candidate. Download its reviewed artifact for local inspection; the editorial branch does not deploy automatically. No external AI API keys or new public APIs are required. Full visual block editing, asset replacement, private tip management, authenticated integration and a browser-based preview are later milestones; not claimed complete.

References: https://pagescms.org/docs/configuration/ ; https://pagescms.org/docs/how-it-works/ ; https://pagescms.org/docs/reference/ ; https://pagescms.org/docs/guides/editing/
