import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ALERT_TYPES, compareRoundWeather } from "../../dev/js/alerts/compareRoundWeather.js?v=20261231-analytics-1";
import { snapshotFromKnown, recordRoundWeather, getRoundWeatherPair, resetRoundWeatherHistory } from "../../dev/js/rounds/roundWeatherHistory.js?v=20261231-analytics-1";
import { renderRoundsView } from "../../dev/js/views/RoundsView.js?v=20261231-analytics-1";
import { computeGolfVerdict } from "../forecast-engine.js?v=20261231-analytics-1";

const tee = 1_800_000_000;
const round = { id: "missing-score", course: { name: "Test course" }, teeTime: tee, holes: 18, lastKnownForecast: { score: 85, rainProbability: 10 } };
const scoreDrop = (original, latest) => compareRoundWeather(original, latest).filter(a => a.type === ALERT_TYPES.SCORE_DROP);

describe("saved-round missing forecast regression", () => {
  it("preserves absent metrics through snapshot normalization and storage", () => {
    resetRoundWeatherHistory();
    try {
      const known = snapshotFromKnown({ score: null, rainProbability: null, rainMm: null, wind: null, gust: null, tempC: null, rainStartUnix: null, checkedAt: null });
      assert.ok(Object.values(known).every(v => v === null));
      assert.equal(snapshotFromKnown({ score: "" }).score, null);
      assert.equal(snapshotFromKnown({ score: 0 }).score, 0);
      recordRoundWeather(round.id, { score: null }, { seedOriginal: round.lastKnownForecast });
      const pair = getRoundWeatherPair(round.id);
      assert.equal(pair.original.score, 85);
      assert.equal(pair.latest.score, null);
      assert.deepEqual(scoreDrop(pair.original, pair.latest), []);
      recordRoundWeather(round.id, { score: 0 });
      assert.equal(getRoundWeatherPair(round.id).latest.score, 0);
    } finally { resetRoundWeatherHistory(); }
  });

  it("does not compare an unavailable score but preserves genuine zero", () => {
    for (const score of [null, undefined, "", NaN]) {
      assert.deepEqual(scoreDrop({ score: 85 }, { score }), []);
      assert.deepEqual(scoreDrop({ score }, { score: 0 }), []);
    }
    assert.equal(scoreDrop({ score: 85 }, { score: 0 }).length, 1);
    assert.deepEqual(compareRoundWeather({ score: 85, rainStartUnix: tee, tempC: 16 }, { score: null, rainStartUnix: null, tempC: null }), []);
    assert.deepEqual(compareRoundWeather({ rainProbability: null, rainMm: null }, { rainProbability: 80, rainMm: 2 }), []);
  });

  it("shows a missing live score as unavailable, not a current saved score or AVOID", () => {
    const verdict = computeGolfVerdict([{ dt: tee, temp: 15 }], [], tee, 4);
    assert.equal(verdict.score, null);
    const html = renderRoundsView({ upcoming: [round], summaries: new Map([[round.id, { score: verdict.score, verdict: verdict.verdict, rainProbability: null }]]) });
    assert.match(html, /Forecast unavailable/);
    assert.match(html, /Saved forecast: GOOD · 85/);
    assert.doesNotMatch(html, /fw-round-card-verdict|AVOID|Rain 10%|Latest weather for this tee window/);
  });

  it("still renders a genuine zero score and labels a saved-only fallback", () => {
    const live = renderRoundsView({ upcoming: [round], summaries: new Map([[round.id, { score: 0, verdict: "AVOID", rainProbability: 0 }]]) });
    assert.match(live, /AVOID · 0/);
    assert.doesNotMatch(live, /Forecast unavailable/);
    assert.match(renderRoundsView({ upcoming: [round] }), /Saved forecast: GOOD · 85/);
  });

  it("guards the saved-round summary producer and retries unscored checks", () => {
    const source = readFileSync(new URL("../../dev/js/app.js", import.meta.url), "utf8");
    const producer = source.slice(source.indexOf("async loadRoundSummaries()"), source.indexOf("async onSearch(query)"));
    assert.match(producer, /verdict: Number\.isFinite\(verdict\?\.score\) \? .* : null/);
    assert.match(producer, /Number\.isFinite\(this\.roundSummaries\.get\(round\.id\)\?\.score\)/);
  });
});
