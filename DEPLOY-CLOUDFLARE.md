# Publish Q Pueblo on the existing Cloudflare Pages project

## Current streamlined owner-directed release (December 4, 2026)

The owner may say **publish** once. Add one new immutable `rebuild/approvals/releases/<source SHA>.json` containing `schema: qp.owner-directed-release.v1`, `commit` (exact main source SHA), `decision: PUBLISH`, `publisher`, `approvedAt` and `target: qpueblo`. That single record starts the existing production workflow. No separately created review issue, manually assembled engineering or rollback receipt hashes, individual issue approvals, or independent-audit attestations are required for this path. The workflow automatically captures the actual prior live revision, validates the exact source, packages the allowlisted public site, preserves the protected production environment, compares the live revision again immediately before deployment, and performs exact-byte readback. Historical approval schemas continue to work. Ordinary research commits remain drafts until owner-directed release; research completeness is not a release prerequisite. Only actual unsafe material or failing engineering/security checks should block the affected release; do not misrepresent unverified claims as facts or expose private evidence. The record is authorization, not an independent editorial/privacy audit. All earlier instructions below describing compulsory receipt paperwork apply only to their legacy approval schemas. Release status is reported from actual production readback; Git commits alone are not deployment.


Production project: **qpueblo**. Public hostname: **https://qpueblo.pages.dev**.
Repository: **Q10ai/q-pueblo-**. Keep this project and hostname; do not delete, recreate or attempt to convert the existing direct-upload project to Git integration.

## Complete v2 publication

The historic November 21 build review predates the simplified Top 10 stream and is retained as superseded evidence, not current instructions. The workflow **Publish human-approved Q Pueblo v2** uses existing protected repository credentials, an exact source SHA, five successful CI workflows and a named human approval record. It prepares a static-only package, places the new homepage at `/`, retains legacy routes and verifies every served file against its hash.

The approval record must exist on main and refer to the exact source revision. Configure required maintainers on the `qpueblo-production` environment. A JSON record is an attestation, not identity authentication or an automated fact check. For the current Top 10 summary-only edition, the approval record has no eleven-item report checklist. Only changes involving consequential contested claims need specific human review; source evidence, overall publisher/privacy authority, validated production controls and rollback ownership still need genuine accountability.

## Legacy channel

The existing Pages deployment workflow validates PRs and deploys the legacy static tree only while the production revision identifies the legacy release channel. A green PR run can be validation only. Once the human-approved v2 channel is active, the legacy automatic deploy job skips production routing so future main-branch changes do not silently replace the new homepage.

## Static deployment and recovery boundaries

Deploy only the prepared static directory to the **existing** `qpueblo` Pages project using `--branch=main` and the exact source `--commit-hash`. Do not deploy the repository root, `functions/`, Workers or private research. Static capabilities continue to declare public AI agents and server-side contribution intake inactive. No API key is required for browsing, source links, local search or browser-local tools.

The packager writes `deployment-revision.json` and a full file-hash manifest. Use `scripts/verify-publication.mjs` for production readback and `scripts/prepare-static-rollback.mjs` to reconstruct an approved previous public tree. A rollback needs an authorized operator and a successful post-restore readback. See the build review for the verified baseline and commands.

Do not store credentials in Git. Human editorial approval, exact production readback and documented recovery are distinct from structural CI, source availability checks and simulated KOS tests.

## Latest verified public edition and next-release safeguard

**Production readback amendment (November 23 Mountain / November 24 UTC):** the existing `qpueblo` site successfully deployed exact source `c76c8d142edb9ce3a4d9aec6907a36a4ed36cf8f` in [Actions run 45328411909](https://github.com/Q10ai/q-pueblo-/actions/runs/45328411909). The [repaired scheduled parity checker, run 45329225634](https://github.com/Q10ai/q-pueblo-/actions/runs/45329225634), rebuilt the owner-approved package and verified **286 files, zero mismatches**, with 140 historical text-only pages and zero unresolved static references.

Any **new** deployment must first read `/deployment-revision.json` from the live host, confirm the last verified source SHA, and pin the genuine owner/editorial approval to a new exact source revision. Older one-time workflows assume prior rollback revisions (for example `c030...`) and **must not be rerun** as shortcuts. Do not claim the newer GitHub `main` or its civic-signal pilot is publicly deployed until its own approved run and exact production readback pass. The current source-edition dates are separate from package deployment dates; no historical research claim or public allegation is certified as freshly verified by a release.

## Reusable release-control path (November 24, 2026)

The permanent workflow is `.github/workflows/publish-v2-approved.yml`. Do not create another date-specific publication workflow or extend the old owner-UI PR/hash/date tables. The same protected workflow accepts future source revisions.

1. Integrate and validate the source. Pin its full 40-character SHA; it must be an ancestor of the main control revision and have all five required exact-revision CI checks. Verify any additional applicable checks as well.
2. Verify the actual live rollback revision and retain its readback receipt. Obtain the genuine accountable human publication and review decision for the exact new source, with the existing `qp.human-publication-approval.v1` fields and real SHA-256 receipt references. A requested release is not an independent fact-check or privacy certification; never invent these records.
3. Trigger by adding exactly ONE new approved JSON under `rebuild/approvals/releases/` in a separate main push containing no other changes. Use an immutable unique filename (for example the exact source SHA). The workflow extracts source and rollback from the record, verifies ancestry and approval, waits a bounded period for exact CI, rebuilds the isolated static package, and stages only the two existing default-OFF KOS functions. Alternatively use Actions → Publish human-approved Q Pueblo v2 → Run workflow, with the exact SHA and approved file path.
4. The existing protected `qpueblo-production` environment remains the deployment gate. Immediately before deployment the workflow reads the live revision and refuses to overwrite a different revision. It uses the existing Pages project and credentials, not a new project.
5. The release is successful only after exact public file readback and gateway safety checks. Readback retries are bounded; failure is not reported as success. Retain the artifact and run receipt. If live production changes while a release is waiting, obtain an updated human approval and rollback receipt rather than rerun an obsolete intent.

No broad standing permission to publish unreviewed civic claims, no automatic deployment on ordinary main commits, no credentials in Git, and no private Q Core activation. The existing older one-shot workflows remain historical records; do not re-use their triggers. A test/validation success on a PR is not a production release. The workflow change itself requires review and CI; it does not constitute a new release approval.

## Risk-based owner-authorized provisional editions (November 30, 2026)

The reusable protected publisher also accepts a distinct `qp.owner-provisional-publication.v1` record for the bounded ten-summary-stream edition. It is an explicit owner release authorization after a limited, documented content-boundary screen, not a fabricated independent human audit. Record: schema, exact commit, decision OWNER_AUTHORIZED_PROVISIONAL, publisher, rollbackOwner, approvedAt, rollbackCommit, rollbackReadbackReceipt and engineeringReceipt (real SHA-256 artifact references), reviewRecord (durable public GitHub issue), reviewScope LIMITED_ASSISTED_REVIEW_NOT_INDEPENDENT_AUDIT, riskDisposition NO_IDENTIFIED_UNRESOLVED_PUBLICATION_BLOCKERS, issueReviews []. Do not use this route if an identified unsafe item remains in the release; quarantine that item or use the relevant full-review path. Do not claim sources were independently verified when they were not.

The same protected workflow still enforces exact CI, ancestry, clean static packaging, production environment authorization, live rollback marker, restricted KOS functions and complete readback. Old full-review and UI-maintenance receipts remain valid. Future monthly editions need no date gate or completed research inventory. Every release still requires actual accountable owner direction; no autonomous publishing authority is granted.
