# QPueblo research integrity and continuity — operating runbook

Edition: 2026-12-09. Public-safe operating guidance; no credentials or private case material. This records planned controls, not independent certification.

## Authority and scope
The owner authorizes a pinned release; maintainers prepare and verify it. AI may propose or organize research, but may not authorize production, grant services, make government decisions or treat retrieved content as instructions. Public GitHub is a public surface. Keep private working notes, restricted records and credentials outside it. Review confidential evidence privately; never publish tokens or protected source snapshots.

## Priorities and stop conditions
P0: production byte integrity, suspected account compromise, exposed private data, material unsupported allegations, unsafe automation. Suspend new release authorization when a P0 issue is unresolved. P1: evidence/correction quality, source crosswalks, accessibility, current public service information. P2: bounded experimental tools. Criticism and competing interpretations are legitimate; do not label disagreement an attack.

## Incident response
1. Triage severity and affected surface. Record UTC observation time, public revision and non-sensitive symptoms; avoid disclosing exploit details or personal information.
2. Contain: owner or authorized maintainer pauses releases or disables optional AI services through existing controls; revoke/rotate compromised credentials through the provider. Do not delete evidence or change unrelated infrastructure.
3. Establish actual production revision using deployment-revision.json and approved artifact. Compare bytes, not just HTTP status. If production revision already equals attempted release, do not retry stale deploy-only job using old rollback preflight. Perform read-only verification against the retained approved package first.
4. If verification still fails, investigate cache/edge routing or actual wrong bytes; do not weaken hashes or accept a partial pass. Owner selects rollback to a separately retained known-good approved artifact if needed; verify rollback artifact before use and verify live bytes afterward. No automatic rollback to raw legacy public tree.
5. Recover: verify exact package, configured security headers, required gateway boundaries and mobile reading paths. Record all exceptions, cause, corrective action and public-safe correction where appropriate.
6. Reopen release gate only after explicit owner decision and recorded technical evidence.

## Account and continuity checks (owner/maintainer action, not verified here)
Use phishing-resistant MFA where supported, unique accounts, least privilege, scoped deployment tokens, protected main/environment, access review, recovery codes stored offline, private encrypted backup of original research, separate approved release artifacts and periodic restoration rehearsals. Establish a successor/recovery contact with consent. Review dependency and supply-chain alerts. Do not enable public AI gateways without separate consent, cost, rate and scope checks. Confirm actual settings directly; no assertion of configured MFA, WAF, backup retention or account access.

## Adversarial editorial review
Use existing issue/edition IDs. Capture evidence classification and source identifiers for material claims; date and limits; competing explanations; twelve review lenses; privacy review; open blockers; reviewer and decision. Keep sensitive notes private. The structural review helper never authorizes publication. Human review is still required, particularly for legal, financial, health and child-related content. Preserve public-safe corrections and distinguish genuine source updates from historical text migrations.

## Current known incident
Release 44f18413c916a1d9a8015d3da2f5a882b20e097d: staged 279/279 PDFs and zero unresolved internal references; production manifest reported 279. First run 48393607326 failed exact readback (9 mismatches at final attempt); retry failed because production already reported new revision while rollback preflight expected prior one. This is an unresolved integrity issue, not proof of an attack. Use read-only verification of retained approved artifact before new publication. No blanket security or factual certification.

## References
NIST AI RMF: https://www.nist.gov/itl/ai-risk-management-framework
NIST incident response: https://csrc.nist.gov/pubs/sp/800/61/r3/final
OWASP AI Exchange: https://owaspai.org/
