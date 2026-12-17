# Q Pueblo — replacement foundation

Status: engineering preview, not deployed. The existing Pages project is the recovery edition; do not remove, overwrite, redirect or cancel it while this replacement is being tested.

## Architecture
- Single Cloudflare Worker serves a small public frontend and read-only JSON API.
- D1 stores versioned, reviewed public topic records and relationships. An edition must be deliberately published before readers can see it.
- No third-party AI, public submissions, personal profiles, model keys, scheduled crawling or automatic publication in this increment.
- Reuse rather than copy the existing public subject catalog. The import reads an exact Git commit, records the source path and SHA, and stages the result. A catalog overview is educational context, not primary evidence.
- Every future evidence record, Atlas layer, report and entity relationship must receive a durable ID, edition, source and freshness/review state. Private Q Core stays separate.

## Local preview
1. From the repository root, enter replacement/. Install or use the current approved Wrangler CLI (review its version and lock it before production). No application npm dependencies.
2. Use wrangler.preview.toml locally only. The all-zero D1 UUID is a deliberate placeholder; never deploy this file. Create a separate real preview Worker/D1 resource and a reviewed environment config only when authorized.
3. Run:
   - npx wrangler d1 migrations apply qpueblo-replacement-local --local --config wrangler.preview.toml
   - node scripts/import-subjects.mjs <exact-40-character-reviewed-source-commit> > /tmp/qp-replacement-staged.sql
   - npx wrangler d1 execute qpueblo-replacement-local --local --file /tmp/qp-replacement-staged.sql --config wrangler.preview.toml
4. Review the staged rows and content inventory against the original pinned catalog. For an isolated **local-only** preview, deliberately set that one edition's state to published using its exact ID. Do not run this SQL against a remote database. The migration prevents multiple published editions.
5. npx wrangler dev --local --config wrangler.preview.toml. The public reader works against the database; without a migrated and published edition it displays an honest empty/error state.
6. node --test tests/worker.test.mjs; python3 tests/test_schema.py; python3 tests/test_import.py.

## Replacement / retirement gate
- Capture actual live Pages deployment ID, source SHA, full public manifest and archived URLs; this branch is not evidence of the current live revision.
- Reconcile public research, sources, maps, files, URLs and redirects against exact approved content. Preserve historic editions and source URLs. Review privacy and disputed claims before import.
- Deliver typed Atlas, research, finance and entity endpoints; link them by durable IDs; add primary-source evidence, direct reading links, accessibility checks and detailed content-depth tests.
- Configure a separate preview Worker and D1. Test migrations, data recovery, budget, error behavior, mobile, keyboard, source links, endpoints and old-to-new URL map. Verify no private/secrets access or paid model calls. Do not expose staged content.
- Obtain owner approval for the exact candidate and actual rollback target, then cut over. Keep the legacy Pages site as recovery/archive with redirects only after verified readback. Never delete it merely because the replacement exists.
- Do not add a production deploy workflow or paid service without a separate review.

The scope of this foundation is the initial backend contract and reader, not full research migration, Atlas, finance graph or live AI. These remain explicit release blockers.
