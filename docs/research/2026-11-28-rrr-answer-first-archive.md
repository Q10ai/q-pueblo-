# RRR answer-first archive handoff

Rapid Response, Research & Rendering: answer-first civic knowledge infrastructure
Q Pueblo • 2026-11-28

Abstract
A regional knowledge system should deliver the research it already possesses before directing residents to other pages. Q Pueblo's November 28 review found 252 published edition identities, 176 mapped subtopics, 572 research placements and 230 contextual question entrances, yet the first Ask Q tile had regressed below subject navigation. This case study documents the failure, its causes, a modular RRR architecture, worked civic examples, evidence and accessibility constraints, operational acceptance tests and a reusable reference contract. The candidate restores first-tile entry and makes the prompt builder optional. Local retrieval is not live source verification; coverage, relevance, truth and human outcomes must be measured separately.

1. Problem and method
Observed defects include clipped mobile cards, narrow timeline columns, blank product fields, disconnected historical records, and descriptions instructing visitors to do research already performed. The November 28 review inspected the live revision marker, actual homepage ordering, public integration receipts and source implementations. RRR existed below subject cards. Counts refer to production revision 91ea92267833834f3c0be6589a244abd82456611. This is a systems case study, not a controlled human-subject trial.

2. Findings and root causes
Research storage and rendering were distinct. A legacy issue identifier could open a lead-only record even when a substantial related investigation existed. Missing topic-specific Update to the Moment entries could yield an empty product rather than the existing historical baseline. A prompt workflow could force needless navigation. A later homepage projection placed finance and subject tiles before RRR. Coverage is necessary but insufficient: routing, identity reconciliation, product assembly and visual order are independent failure surfaces. Earlier repairs addressed issue records, automatic products, contextual questions and dated fallback; the new candidate restores ordering.

3. Architecture and interfaces
Rapid Response, Research & Rendering (RRR) is the resident-facing transaction. One ordinary question is sufficient; optional Prompt Builder can refine wording or export a portable prompt. KOS retrieves approved authored records, living research, Aspen packets, source context and dated updates. Exact record identities remain distinct from inferred topic matches. The renderer supplies direct findings, abstract, full available paper, contextual follow-up and supporting sources. Qified supplies readable and downloadable products. LL recovers source editions; Atlas provides mapped geography and dependencies; LEAP supplies worked applications. Each module may be replaced independently. No external research call is required for local retrieval. A future live-research gateway remains separately authorized, bounded and opt-in.

4. Worked case: Aspen Acres
A question about long-term recovery should resolve to the independent investigation and relevant packets, not the original question-only index entry. The preserved July damage revision changes the earlier reported 337 destroyed homes to 319, a decrease of 18, or approximately 5.34% of the initial count. The count is dated; it is not a verified final total. Separate displacement, repaired infrastructure, financial assistance and permanent recovery. An absent new update is not evidence of unchanged conditions. The answer includes the dated baseline, financial and continuity research and a direct follow-up.

5. Worked case: public finance
The earlier preliminary county model uses a $1.26M annual margin, $122.67M revenue assumption, and $9.81M proposed reductions. An illustrative 1% revenue miss removes $1.2267M, leaving $0.0333M. Realizing 80% of proposed reductions removes $1.962M, yielding a $0.702M deficit. Combining the two yields a $1.9287M deficit. These are conditional calculations using the earlier rounded proposal, not adopted results or a forecast. Display calculated scenarios first and make custom inputs optional. New budget evidence supersedes assumptions only after stage, scope, date and authority are reconciled.

6. Evidence contract
Each edition carries identity, date, finding, references, evidence status, unresolved questions and correction history. Exact-ID retrieval has precedence; related records are labeled. Missing dated delta triggers DATED_BASELINE_ONLY if a substantive baseline exists, otherwise EVIDENCE_GAP. Unknown is not zero, proposal is not payment, and a source link is not a verified claim. The NIST generative AI risk profile is an external design reference for confabulation and information integrity, not certification of this implementation.

7. Human experience and accessibility
First tile exposes a labeled question field, optional examples, one submit action and optional Prompt Builder. No mandatory category selection, copying, site traversal or unrelated form filling precedes ordinary answers. Results remain readable with zoom and on small displays; full details may be disclosed progressively without hiding the substantive answer. WCAG 2.2 reflow provides a 320 CSS pixel reference, and minimum target size provides a 24 CSS pixel baseline with exceptions. Prefer 44–48 pixels for primary controls where feasible. These are engineering targets, not a conformance declaration; keyboard, screen-reader and actual user evaluation remain necessary.

8. TSLP acceptance and measurement
Measure completion independently of index size. C = mapped subtopics / registered subtopics; E = exact identity retrieval successes / tested exact requests; B = dated baseline successes / tested unmatched-update requests; U = meaningful answers delivered in one submission / tested eligible questions. Disclose denominators. Published C = 176/176; E, B and U require sampled end-to-end tests and do not establish factual accuracy. Release gates: first tile, one-submit known answer, unknown boundary, source/download identity, mobile reflow, earlier records, no unauthorized gateway activation, approval and rollback. EE and T2Y: avoid unnecessary remote research and repeated generation; measure latency and transfer bytes rather than claim unmeasured savings.

9. Failure modes and governance
Weak matches, stale facts, oversized payloads, repeated content, broken anchors, deceptive live-status labels, untrusted source instructions, disclosure of private queries and host dependence are failure surfaces. Mitigations include bounded matching, dates, abstracts with full readings, escaped rendering, source checks, manifests and rollback. Current URL query parameters may appear in browser or server logs; do not enter private information. Users retain authority to correct or reject findings. No system authorizes public spending, determines eligibility or makes safety-critical decisions.

10. Reusable build and archive
The reference template consists of question entry, retrieval adapter, edition identity, dated-update adapter, reader/product renderer, follow-up, accessibility and release tests. Other Q sites may inherit interfaces and tests with their own corpus and approvals, not Pueblo facts. Preserve paper, registry entry, text download, subject mappings and regression tests. Production status requires exact revision and public readback. Complete unpublished archive recovery, new live research, independent factual review and outcomes remain open. This is a bounded technical paper and source implementation, not field validation or cross-site deployment.

References
Published research projection receipt — https://qpueblo.pages.dev/v2/research/knowledge-projection-receipt.v1.json
Published answer delivery receipt — https://qpueblo.pages.dev/v2/research/answer-delivery-receipt.v1.json
Published revision marker — https://qpueblo.pages.dev/deployment-revision.json
Independent Aspen Acres research — https://qpueblo.pages.dev/v2/research/aspen-acres.html
Preliminary county budget research — https://qpueblo.pages.dev/v2/research/county-budget-recovery-2026.html
W3C WCAG 2.2 — https://www.w3.org/TR/WCAG22/
NIST Generative AI Profile — https://doi.org/10.6028/NIST.AI.600-1

Reference contract: `research/packets/rrr-reference-contract.v1.json`. Production verification pending. Do not call this a live research engine or claim full archive recovery.
