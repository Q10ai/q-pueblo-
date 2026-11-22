# Publish Q Pueblo on the existing Cloudflare Pages project

Production project: **qpueblo**. Public hostname: **https://qpueblo.pages.dev**.
Repository: **Q10ai/q-pueblo-**. Keep this project and hostname; do not delete, recreate or attempt to convert the existing direct-upload project to Git integration.

## Complete v2 publication

The v2 publication procedure is in [the publication build review](docs/releases/2026-11-21-publication-build/BUILD_REVIEW.md). The workflow **Publish human-approved Q Pueblo v2** uses existing protected repository credentials, an exact source SHA, five successful CI workflows and a named human approval record. It prepares a static-only package, places the new homepage at `/`, retains legacy routes and verifies every served file against its hash.

The approval record must exist on main and refer to the exact source revision. Configure required maintainers on the `qpueblo-production` environment. A JSON record is an attestation, not identity authentication or an automated fact check. Source review of the 11 dated issues, source snapshots, privacy/fairness review and rollback ownership must be completed by accountable people.

## Legacy channel

The existing Pages deployment workflow validates PRs and deploys the legacy static tree only while the production revision identifies the legacy release channel. A green PR run can be validation only. Once the human-approved v2 channel is active, the legacy automatic deploy job skips production routing so future main-branch changes do not silently replace the new homepage.

## Static deployment and recovery boundaries

Deploy only the prepared static directory to the **existing** `qpueblo` Pages project using `--branch=main` and the exact source `--commit-hash`. Do not deploy the repository root, `functions/`, Workers or private research. Static capabilities continue to declare public AI agents and server-side contribution intake inactive. No API key is required for browsing, source links, local search or browser-local tools.

The packager writes `deployment-revision.json` and a full file-hash manifest. Use `scripts/verify-publication.mjs` for production readback and `scripts/prepare-static-rollback.mjs` to reconstruct an approved previous public tree. A rollback needs an authorized operator and a successful post-restore readback. See the build review for the verified baseline and commands.

Do not store credentials in Git. Human editorial approval, exact production readback and documented recovery are distinct from structural CI, source availability checks and simulated KOS tests.
