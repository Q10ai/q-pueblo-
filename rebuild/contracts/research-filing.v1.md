# Q Pueblo — Research filing, story lineage and output integrity

Status: proposed extension to rebuild/contracts/identity.v1.json and production-output.v1.md. Date: 2026-12-08. Human review required. Public-safe specification; private archives are not included.

## One record, many perspectives
Maintain distinct subject, issue, study, story, source/version, claim, entity/person/role, event, fund/transaction, artifact/edition, model and learning records. Adopt the existing canonical ID policy. Existing legacy IDs and namespaces are immutable pointers; no UUID is minted from a title, URL, filename or search similarity. The filing audit uses namespace-prefixed *references*, not new canonical identities. Preserve parent/subissue structure. Subject and story guides are editorial views, never evidence.

One issue may have multiple stories: a new decision, historical account, stakeholder position, outcome, educational version, correction, and technical case study. Use a separate issue only if the question, decision authority, event, material scope or obligation is distinct. Same topic or shared entity is insufficient for merging. Record candidate match, exact evidence, conflicting scopes, reviewer, disposition and supersession; retain aliases and redirects. No deletion or automatic merges.

## Master indexes
- Subject index: stable subject ID, title/aliases, scope, primary and secondary issue refs, educational and resident resource views.
- Issue index: canonical ID, legacy refs, jurisdiction, scope, event/decision dates, parent/related issues, status, source and claim refs, entities and dated role edges, report editions and review deadline.
- Story index: story ID, issue refs, perspective, audience, edition, source/claim refs, correction lineage, public route and artifact refs. A story is a derivative, not an additional unique issue count.
- Entity index: distinguish legal institutions, public roles, officeholders, businesses, community organizations, stakeholder classes and sources. Movers, shakers and players are neutral, evidence-based role views, not influence scores or allegations. Record appointments and responsibilities as dated evidence-backed edges; separate self-reported, historical and confirmed relationships. Preserve unresolved group labels without asserting one legal entity.
- Source/claim index: original issuer, URL and exact locator, document date, event date, retrieval/check date, version hash, license, claim scope, uncertainty, contrary evidence and review deadline. Preserve URL occurrences when deduplicating.
- Artifact index: immutable artifact ID, issue/story/study ref, edition, format, MIME type, storage tier, file locator, SHA-256, bytes, readability/accessibility, source edition and approval. Public files use verified public URLs; private Drive/Gamma links stay in the access-controlled manifest only. A filename match is a candidate, never proof of identity.

## Packet layout and retention
Logical (not a move instruction): issues/<canonical-id>/manifest; evidence/; narratives/; technical/; learning/; releases/<edition>/. Store original evidence once with rights/permissions and link by immutable ref. A complete packet includes plain-English story, original citations, evidence/claim ledger, relevant entities and authority, timeline, facts/figures/funds, competing accounts, uncertainties, LL, appropriate options/models, correction and version history. Add technical depth only where justified. The technical artifacts remain available to reviewers; never expose sensitive submissions or private notes. No forced filler sections. Use existing repository directories and generators; no physical migration until validated crosswalk and rollback.

## Public formats and release
Each substantive issue should have a mobile-readable HTML destination and a stable, versioned PDF edition where content warrants it. Multiple stories may be consolidated into one issue paper with distinct sections and provenance; separate meaningful editions retain their own links. Generate both from the same approved source version. PDF must be text-searchable, accessible, appropriately licensed, dated and source-linked, with tested hyperlinks, content parity and pagination. A TXT file is not a PDF. Missing/unknown PDFs receive EXTERNAL_EDITION_UNRECONCILED; never attach an unrelated document or publish a blank placeholder. Separate archive presence, content match, rights review, public accessibility and verified delivery.

## Gate sequence
Discover -> preserve -> exact ID crosswalk -> candidate scope review -> evidence verification -> editorial/technical review -> artifact checks -> human approval -> deploy -> live readback -> corrections. Enforce proposed/authorized/obligated/paid/delivered/outcome distinctions. Separate original facts, attributed claims, disputes, analysis and scenario models. Update shared facts once and mark dependent editions stale. No automated authority, private-data leakage or uncontrolled publication. A passed structural check is not a fact check.

## Existing recovery
See rebuild/research/2026-12-08-filing-audit-r2.json (revision 2; original receipt retained), existing 347-row identity crosswalk, 290-source recovery index, December 8 evidence and output dependency registers, and the staged recovery page. Preserve the original catalogs. Do not sum historical, connected, paper or search counts as unique cases. The public GitHub tree currently has no PDF files; external PDF catalog recovery is required before one-PDF-per-issue coverage can be certified.

## Audit workflow
Run node scripts/check-filing-audit.mjs from the repository root against the staged snapshot. A mismatch is a review trigger, not permission to silently change original records. Refresh the snapshot with exact IDs and explicit source blob versions when inputs change.
