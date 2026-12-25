# FairwayWeather traffic and discovery

## Activate measurement

1. In Cloudflare Web Analytics add www.fairwayweather.com. Choose manual installation and copy the public beacon token into the token constant in traffic.js. Never paste an API key. If using automatic Cloudflare injection instead, leave the token empty to avoid double counting. The manual loader runs on production only, respects Do Not Track and Global Privacy Control, and skips previews.
2. Open the production homepage, follow a course and change app tabs. In browser developer tools confirm a single Cloudflare beacon loads and verify page views in the dashboard. Browser blocking and privacy preferences can reduce measured visits. Do not add raw request counts to visits.
3. Add fairwayweather.com as a Domain property in Google Search Console. Verify with the TXT record supplied by Google in Cloudflare DNS, unless already verified. Keep the TXT record. Alternatively add a URL-prefix property for https://www.fairwayweather.com/ and paste Google's verification meta tag into the production homepage head before deploying. Mirror the homepage change in courses, rounds and forecast index files.
4. Submit https://www.fairwayweather.com/sitemap.xml to Search Console after release. Inspect the Belfry and both Caddie URLs and check Google's selected canonical. Submission does not guarantee indexing.

## Weekly report

Compare the last 28 complete days against the preceding 28. Record release dates and weather events that could affect comparison.

| Measure | Source | Current | Previous |
| --- | --- | --- | --- |
| Visits and page views | Cloudflare Web Analytics | | |
| Top paths, countries, devices and referrers | Cloudflare Web Analytics | | |
| Search clicks, impressions, CTR and average position | Search Console Performance | | |
| Indexed course URLs and exclusions | Search Console Pages | | |

Filter search performance by /golf-weather/courses/ and compare impressions and clicks by course. Look for high impressions and low click-through before revising titles. Track /caddie/ and /wind/ separately. Visits are not unique golfers. WhatsApp sends, completed rounds and user retention are not measured by a page-view beacon.

## Maintain the course directory

Run `node scripts/course-pages.mjs` from the repository root after changes to data/courses/gb.json or scripts/featured-courses.json. Coordinates and names must match the source. Review deleted or renamed slugs manually and redirect retired URLs. Run `npm test` before publishing. The featured list is curated, not ranked by traffic. Forecast rows require JavaScript and the weather API. The weekly comparison only shows complete windows returned by the service. Favourite changes are checked on Home for up to five courses on this device. No background delivery is configured.
