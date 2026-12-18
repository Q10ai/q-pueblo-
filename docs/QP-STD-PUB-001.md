# QP-STD-PUB-001 — Universal document accessibility and distribution

Proposed v1.0, 2026-12-09. HTML is the public default; preserve source research, claims, evidence date, uncertainty, correction history, original edition and durable ID. Store semantic structured master records, never turn a summary into a claimed full report. New web editions must be readable without JavaScript. Use external local CSS/JS; keep existing CSP. No mandatory account, tracking, third-party fonts, embedded viewer or external presentation platform. Keep old URLs and original versions. Use a stable route with explicit edition history.

## Release gates
- Target WCAG 2.2 AA; test 320 CSS px, 200% text and 400% browser zoom, keyboard focus/order, headings/landmarks, contrast, links, no-JS and screen readers. Test mobile Safari and Chrome, desktop and print.
- PDF: 12 pt minimum body, 11 pt table text, real text, correct language/title, bookmarks, links, tags, logical order; target PDF/UA, validate with an independent checker and manual assistive-technology review. Never equate tagged with certified.
- Preserve full paragraphs, tables/row labels, all source URLs and limitations. Check text and semantic parity, verify links and distinguish format changes from fact updates.
- Keep HTML, PDF, plain text and original archive linked under one stable record. Optional EPUB/audio/translated editions must preserve the original and mark their limitations.
- Do not add analytics, AI agents, inbox ingest, autonomous updates or deployment just by enabling reader controls. Use human release process in DEPLOY-CLOUDFLARE.md and exact-byte live readback.
- Pilot QP-HSG-2026-1209-01: original research v1.0, reading edition v1.1. External generated full HTML/PDF/text files must be imported, verified and linked before marking pilot live. Existing collections overlap; inventory and deduplicate by stable ID instead of summing counts.

## Tool choices
Native HTML/CSS/JS, browser print/find/read-aloud, GitHub Actions, Cloudflare Pages, and accessible PDF generator are core. Google Drive for authorized working documents, Gmail/Calendar for separately consented private intake; do not copy private email or calendars into public Git. Optional maps, census data, public records, HUD and official agency links; avoid mandatory Gamma or third-party PDF viewers. No external scripts are required by the new reader. Only link tools with independently verified URLs; preserve dated resource provenance.
