# Living research publication: historical baseline and current edition

The December 2 release exposed a duplicate-file equality bottleneck. The November 24 source is now preserved at its original historical bytes; the v2 living text retains that complete record and appends separately headed dated amendments. The legacy download link continues to resolve to the full living text. The original edition remains in Git and the canonical download.

The deterministic build now checks the baseline before generating indexes, and the clean packager independently enforces the same byte-preservation rule. Unit tests cover identical and appended editions, deletion, mutation, empty input and malformed amendments. Corrections must be appended and clearly supersede earlier claims, not silently rewrite historical evidence. New material still requires source review and exact-revision release validation. This does not bypass owner authorization, rollback preflight, security, accessibility, or production readback gates. No continuous external monitoring or automatic deployment of unreviewed claims is enabled.

Reuse the same pattern for other genuinely append-only living reports after inventory and route review; do not assume every existing report has identical archival semantics.
