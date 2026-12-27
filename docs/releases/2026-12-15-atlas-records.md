# Regional Atlas records and water history

This change targets the existing Regional Atlas at [/v2/maps.html](https://qpueblo.pages.dev/v2/maps.html). It contains no production authorization. The base is `bfa5475713f166b455e99f8737a9b7043a73f3fc`. It adapts the shortlist and local layer editing work from [#187](https://github.com/Q10ai/q-pueblo-/pull/187) at `d7b0f98f95878ee370290f3797ebca57336c51c4`. That proposal contains other experimental models and remains separate. The 14 external map choices, 12 directory groups, historic maps, emergency sources, practice presets and sandbox stay available.

## What to review

- Search for **budget** and select the county budget and city archive. The list warns about the different authorities and periods. A link to an adopted budget provides a way to inspect the document. It does not verify actual payments.
- Select **1921**. Two published peak measurement ranges include the year. At Fountain Creek, the first peak entry is June 4, 1921 and the daily series starts January 1, 1922. No particular measurement is inferred for a year between two endpoints.
- Toggle a waterway, choose a point and open the original Water Data for the Nation entry. Use **Download sites** to save the visible records with attribution and selected spans. The local studio can import these points and discards properties. Renaming or removing a layer changes only the current tab.
- Compare **1978** and **2026**. The selected record types differ. The map shows metadata coverage, so the number of points cannot establish a change in water quality, streamflow or flood risk.

## Evidence and maintenance

[Public index](../../public/v2/maps.v1.json) is the source of the two new sections. Each USGS site row carries its original URL, site identifier, coordinates, position uncertainty and selected date ranges. These are agency catalog values checked for the December 15 edition. Listings can change. Only a subset of sites and series is included. Current catalog coordinates may differ from historic equipment locations. The north-up plot uses a local equirectangular approximation around 38.27° N, fixed bounds and an approximate distance bar. It draws no inferred river paths, legal boundaries or flood extents. No live provider connector or personal location is used.

The local directory links to official records and dated Q Pueblo reporting. The search index reads links already in the page, groups duplicate destinations and preserves aliases. Time and coverage warnings compare labels only. Unknown metadata stays unresolved. Matching labels never certify compatibility. Downloads require a user action. Sources and user files stay in memory until cleared or the tab closes. Provider links open their own sites.

1. Check official links and individual series under each USGS site's available data and location details. Record corrections and their basis in the next review. Preserve string IDs including leading zeros and check the geographic extent if adding sites.
2. Update the edition and affected entries in `atlas.localRecords` or `atlas.waterSites`. Run `node scripts/project-atlas-records.mjs` and review the generated block in `public/v2/maps.html`.
3. Run `node scripts/project-atlas-records.mjs --check` and `node --test rebuild/tests/atlas-records.test.mjs rebuild/tests/visual-navigation.test.mjs`. The existing v2 workflow runs the visual browser audit, including the new search, export, layer editing and width checks.
4. Check the page on a phone and review dates and exceptions before a separate release decision. Before merge, closing the draft leaves main unchanged. After merge revert the Atlas change as a unit. For a deployed release, use the existing protected rollback process with the verified prior production revision.
