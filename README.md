# Q-Pueblo — Regional Civic Knowledge Service

Independent, nonpartisan civic evidence, source-linked local research and decision support for the Pueblo region. This public website is separate from controlled Q10 systems.

## Actual capabilities
- Dated historical issue index and source directory; curated, human-reviewed explanatory briefs.
- Qify a question: conservative lexical matching to a dated published brief, direct source links and a locally generated research-lead packet. A match is **not** fresh verification.
- Q Tools: browser-local normalized EE / T2Y, nominal lifecycle comparison, and challenge draft exports.
- Institution directory, update snapshots and user-directed email inquiries.
- Read-only source availability watch; no automatic public edits.

## Not enabled
Live AI research, autonomous crawlers/publication, verified live fiscal ledgers, public contributions backend, full digital twin, or Cloudflare Pages Functions. Public safety and source review remain human-governed.

## Deployment
Cloudflare Pages: repository `Q10ai/q-pueblo-`, production branch `main`, framework None, no build command, output `public`. A GitHub merge does not deploy or verify the host. Gate launch on the exact deployed commit, HTTP readback of all major pages/scripts, mobile and keyboard checks, source checks and a documented rollback. Refer to `docs/LAUNCH-RELEASE-NOTES.md`.

## Developer checks
Run `node scripts/check-launch.mjs`, `node scripts/check-qify.mjs`, `node scripts/check-q-tools.mjs`, `node scripts/check-workbench.mjs` and other checks configured in `.github/workflows/validate.yml`.

## Story-first v2 publication candidate
The current v2 build adds 25 static subject guides, one expandable Top 10 current-issues page, full public-library text search, explicit identity/source gaps, exact release packaging and a human-approved publication workflow. See [the publication build review](docs/releases/2026-11-21-publication-build/BUILD_REVIEW.md) and [the current Cloudflare deployment procedure](DEPLOY-CLOUDFLARE.md). Run `node scripts/build-v2-publication.mjs --check` to detect stale generated readings/search. The new publication channel promotes its prepared homepage at `/`; copying the repository's unpromoted public tree alone does not perform that promotion. KOS activation remains a separate release.

## Last verified production and current code (2026-11-23 Mountain / 2026-11-24 UTC)
- Existing public site: https://qpueblo.pages.dev/. The latest exact approved publication readback verified source `c76c8d142edb9ce3a4d9aec6907a36a4ed36cf8f` with **286 served/config files and zero mismatches** in [run 45328411909](https://github.com/Q10ai/q-pueblo-/actions/runs/45328411909). A separate [read-only live-parity run](https://github.com/Q10ai/q-pueblo-/actions/runs/45329225634) independently rebuilt and checked the same exact source with zero mismatches.
- Newer merged repository code, including the permission-gated civic-signals prototype, is **not automatically present on the production host**. A successful validate/CI job is not a deployment receipt.
- The currently served read-only research remains editioned; source data recorded in 2026-11-21 watch records is not magically refreshed by a new Git commit. Q Pueblo's full issue/archive registers overlap and must not be summed into a unique investigation count.
- Any subsequent rollout requires a **new** source-specific approval and deployment that checks the **actual current live rollback SHA**. Do not re-run a one-time workflow pinned to an older production revision. See [the versioned release ledger](docs/releases/2026-11-24-consolidated-release-ledger.md).

## Public-evidence research and safeguards
The [2026-12-21 research protocol](docs/research/2026-12-21-public-evidence-guardrails.md) extends the existing crosswalk, continuity and production contracts: full reports, RX, scenarios, needs and guardrail discovery, evidence-linked alternatives, reusable safeguards, and human decision authority. The [candidate register](docs/research/2026-12-21-guardrail-discovery.v1.json) is not a verified implementation or legal applicability catalog. Run `node scripts/check-q-research-guardrails.mjs` for the new offline regression fixtures. No automatic research, external contact, publication or deployment is authorized.
