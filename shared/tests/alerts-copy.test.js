import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { renderAlertsView } from "../../dev/js/views/AlertsView.js?v=20270101-affiliate-1";

describe("alerts consumer copy", () => {
  it("explains what an alert is, when it appears, and how to turn it off", () => {
    const html = renderAlertsView({ alerts: [] });
    assert.match(html, /saved round has changed/);
    assert.match(html, /when you open FairwayWeather/);
    assert.match(html, /do not need browser notification permission/);
    assert.match(html, /email address, or a phone number/);
    assert.match(html, /tap Dismiss/);
    assert.match(html, /delete that saved round/);
    assert.doesNotMatch(html, /Push delivery is off/);
  });
});
