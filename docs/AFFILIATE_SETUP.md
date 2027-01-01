# Affiliate cards

The `affiliateCards` flag in `dev/js/config/devFeatures.js` is off. The card renderer also requires an approved retailer and a valid HTTPS tracking template for the matching category. Missing links render no card and reserve no space.

After Awin confirms a programme, Brian should supply the exact tracking or deep link format for that retailer. Put the retailer name and category template in `dev/js/monetisation/affiliateLinks.js`. Each template must contain `{utm_source}`, `{utm_medium}` and `{utm_campaign}` in positions supported by Awin. Test an outbound click in the Awin dashboard before publishing. No tracking link or publisher identifier is inferred from the publisher account number.

To activate after approval, set `affiliateCards: true` in `dev/js/config/devFeatures.js`, bump the asset version, run `npm test`, and deploy. To stop cards immediately, set the flag back to `false` and deploy. The cards do not promise a price, discount or delivery date. The in-browser `affiliate_click` event records only the category. It sends no additional network request.

The images in `docs/screenshots/affiliate` are component previews with `example.test` links. Those links are test fixtures and are never configured for the website.
