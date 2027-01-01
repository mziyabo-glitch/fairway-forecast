import test from "node:test";
import assert from "node:assert/strict";
import { renderHomeView } from "../../dev/js/views/HomeView.js?v=20270101-affiliate-1";

test("Home uses the same completed score and selected tee as Forecast", async () => {
  globalThis.window = {};
  globalThis.document = { addEventListener() {} };
  const { FairwayApp } = await import("../../dev/js/app.js?v=20270101-affiliate-1");
  const app = Object.create(FairwayApp.prototype);
  app.selectedCourse = { id: "static-2529", name: "Boundary Lakes Golf Course" };
  app.selectedTeeTime = 1798802280;
  app.holes = 18;
  app.weatherLoading = false;
  app.favouriteSummaries = new Map();
  app.persistence = { getFavourites: () => [], isFavourite: () => false };
  app.courseService = { getCountry: () => "gb" };
  app.getForecastState = () => ({ verdict: { score: 24, verdict: "AVOID", label: "AVOID — NOT WORTH PLAYING", message: "Wet throughout.", status: { key: "avoid" } }, selectedTeeTime: app.selectedTeeTime, tzOffset: 0, days: [], bestDay: null, weatherIcon: "🌧️" });
  const home = app.getHomeState();
  assert.equal(home.verdict.score, 24);
  assert.equal(home.selectedTeeTime, app.getForecastState().selectedTeeTime);
  assert.match(renderHomeView(home), /fw-home-score[^>]*>24</);
  app.weatherLoading = true;
  assert.equal(app.getHomeState().verdict, null);
  assert.doesNotMatch(renderHomeView(app.getHomeState()), /fw-home-score[^>]*>0</);
});
