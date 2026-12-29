# Promotion Checklist

This file now tracks the Instagram launch work on `instagram-launch`, and keeps the older DEV → production notes underneath.

## Instagram launch (completed on `instagram-launch`)

- [x] Instagram link in the footer and More menu: Follow @fairwayweather.golf on Instagram
- [x] Contact us `mailto:hello@fairwayweather.com` in the footer and More menu
- [x] About / How it works page at `/about/`, including Playability Score copy, real data sources, GodsChild in Swindon, UK, and the contact address
- [x] Privacy policy rewritten for the current site; Terms page added at `/terms/`
- [x] Open Graph and Twitter cards with a 1200×630 image; favicon and apple-touch-icon checked
- [x] Share button draws 1080×1920 and 1080×1080 score cards, with download and copy-link fallbacks
- [x] Homepage How it works section and sample score card for first-time visitors
- [x] Mobile header uses icon buttons so the course name can show in full or wrap
- [x] Today tab explains when no tee times remain, and defaults to the next available time today
- [x] Best tee windows are per-day results, with a plain-language reason
- [x] Settings uses consumer wording
- [x] Alerts copy explains what an alert is, when it appears, and how to dismiss it

## Conflicts with `DEV_NOTES.md`

- `DEV_NOTES.md` still describes production as the January 2026 static-dataset promotion. Live production is the premium shell: root `index.html` loads `/dev/js/app.js`.
- `DEV_NOTES.md` says a “Support ☕” Buy Me a Coffee link sits in the footer. The current premium footer did not include that link; this launch added Instagram, contact, About, Privacy, and Terms instead.
- `DEV_NOTES.md` and `docs/DEV_ADVANCED_FEATURES.md` still talk about some tools as `/dev`-only. Production currently uses the same rebuilt app script.
- The Playability Score algorithm was not changed. Best-window labels now show a range when several tee times share the top score, because OpenWeather 3-hour blocks often make those scores equal.
- Affiliate “Paid link” gear cards are not in this repo. `affiliateCards` remains `false`. Settings and Privacy describe partner links without turning cards on.
- Privacy previously described Golf Society Hub accounts, camera upload, and `support@`. The live contact address for this launch is `hello@`.

## Older DEV → Production notes

The repo used `/dev` as a safe testing environment. Production lives at the repo root (`/`).

### Preconditions

- **DEV approved**: Expanded country coverage, search, and forecast flows are signed off in `/dev`.
- **OSM attribution present**: “© OpenStreetMap contributors” is visible in DEV and remains visible in production.
- **No DEV-only UI leaks**: DEV banner must not ship to production.
- **Support link**: If DEV includes the “Support ☕” Buy Me a Coffee link, promote it to production in the same footer placement.

### Step 1 — Verify DEV is healthy

- [ ] Load `/dev` and confirm there are **no console errors**
- [ ] Confirm country selection works and datasets lazy-load
- [ ] Confirm USA flow works (country=US → state selector → results)
- [ ] Select a course and confirm weather forecast loads
- [ ] Confirm Round Selection Tool is above the fold and smooth on mobile
- [ ] Confirm search is debounced and capped results feel responsive
- [ ] Confirm Society tee sheet generates 8-minute intervals (when enabled)

### Step 2 — Decide promotion approach

See the original Option A / Option B notes in git history if a future `/dev` copy is needed. Production already serves the rebuilt premium app from the root shells.

### Step 3 — Production validation (do not skip)

- [ ] Load production root `/` and confirm there are no console errors
- [ ] Country selector (if enabled) behaves correctly
- [ ] UK + Ireland search works
- [ ] USA state flow works
- [ ] Selecting a course loads forecast correctly
- [ ] OSM attribution visible

### Step 4 — Post-promotion

- [ ] Monitor logs/analytics for spikes in errors
- [ ] If needed, rollback by reverting the promotion commit(s)
