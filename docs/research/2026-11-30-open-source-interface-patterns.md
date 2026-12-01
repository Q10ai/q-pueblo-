# Open-source interface patterns for Q Pueblo — 2026-11-30

Scope: incremental maintenance of the existing Q Pueblo site, not a replacement interface or a claim of conformance. Reviewed project documentation and public repository descriptions, not full external source-code audits.

## Adopted in the current candidate

- US Web Design System card guidance: meaningful images and consistent responsive cards, with direct, readable destinations. Q Pueblo reuses its existing illustrative assets, with text separate from images and no new image dependencies.
- GOV.UK Design System accordion/details guidance: don't hide essential information or make a disclosure mandatory for a primary task. Q Pueblo uses native HTML details/summary for optional suggested questions and records links; the full research links remain visible. The browser itself handles touch and keyboard disclosure without a framework.
- Maintain an explicit keyboard focus indicator, meaningful text labels alongside decorative icons, and viewport tests at 320, 390, 768, 1024 and 1440 CSS pixels. This is a test plan, not a certification of accessibility.

## Next bounded evaluations (not installed or enabled)

- Pagefind: compare a build-time static full-text index with the existing KOS exact-ID and dated research retrieval. Preserve source identity, publication dates, and evidence status; measure retrieval relevance, index bytes, latency and offline limitations before adding a dependency. Do not replace KOS with keyword search.
- Open Civic Data and OpenStates: assess common identifiers and source provenance for government bodies, bills and events; do not assume coverage of local Pueblo records. Retain local primary sources and existing correction history.
- Use existing GitHub Actions for regression checks and public readback. No third-party runtime calls, automatic publication authority, credentials, tracking or collection added.

## References

- https://github.com/uswds/uswds
- https://designsystem.digital.gov/components/card/
- https://design-system.service.gov.uk/components/accordion/
- https://github.com/alphagov/govuk-frontend
- https://github.com/Pagefind/pagefind
- https://github.com/openstates
- https://open-civic-data.readthedocs.io/en/latest/

No third-party source code has been copied; these are independently implemented patterns. Assess license, maintenance, security, compatibility and resource costs before any dependency adoption.
