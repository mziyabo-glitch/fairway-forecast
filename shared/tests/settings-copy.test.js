import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { renderSettingsView } from "../../dev/js/views/SettingsView.js?v=20261231-analytics-1";

describe("settings consumer wording", () => {
  it("hides developer labels", () => {
    const html = renderSettingsView({ notificationMode: "in_app_only" });
    assert.match(html, /In-app only/);
    assert.match(html, /Shows partner links/);
    assert.doesNotMatch(html, /in_app_only/);
    assert.doesNotMatch(html, /rel="sponsored/);
    assert.doesNotMatch(html, /rel sponsored/);
  });
});
