import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { recommendShot, shotConditionsFromForecast } from "../shot-recommendation.js?v=20270101-affiliate-1";
import { SAMPLE_SHOT_CLUBS } from "../shot-clubs.js?v=20270101-affiliate-1";
import { noteShotCaddieOpened, trackShotCaddieEvent, ShotCaddieEvents, SHOT_COUNT_KEY } from "../shot-caddie-analytics.js?v=20270101-affiliate-1";

const read = (path) => readFileSync(new URL("../../" + path, import.meta.url), "utf8");
const mockStore = () => {
  const data = new Map();
  return { getItem: (key) => (data.has(key) ? data.get(key) : null), setItem: (key, value) => data.set(key, value) };
};

describe("Shot Caddie recommendation", () => {
  it("165 yards into a 12 mph wind plays longer and clubs up when a bag is saved", () => {
    const calm = recommendShot({
      target: 165,
      units: "yd",
      windOnShot: "cross",
      windMph: 12,
      rain: "dry",
      tempC: 20,
      clubs: SAMPLE_SHOT_CLUBS,
    });
    const shot = recommendShot({
      target: 165,
      units: "yd",
      windOnShot: "into",
      windMph: 12,
      rain: "dry",
      tempC: 20,
      clubs: SAMPLE_SHOT_CLUBS,
    });
    assert.equal(calm.club.name, "6 Iron");
    assert.ok(shot.playsLikeYards > 165);
    assert.ok(shot.club.carryYards > calm.club.carryYards);
    assert.match(shot.clubLabel, /^Club up /);
  });

  it("tailwind shortens the playing distance", () => {
    const shot = recommendShot({
      target: 165,
      units: "yd",
      windOnShot: "helping",
      windMph: 12,
      rain: "dry",
      tempC: 20,
      clubs: SAMPLE_SHOT_CLUBS,
    });
    assert.ok(shot.playsLikeYards < 165);
    const stronger = recommendShot({
      target: 165,
      units: "yd",
      windOnShot: "helping",
      windMph: 30,
      rain: "dry",
      tempC: 20,
      clubs: SAMPLE_SHOT_CLUBS,
    });
    assert.ok(stronger.club.carryYards < shot.calmClub.carryYards);
    assert.match(stronger.clubLabel, /^Club down /);
  });

  it("treats crosswind as no distance change and light rain as a small add", () => {
    const cross = recommendShot({ target: 165, windOnShot: "cross", windMph: 12, rain: "dry", tempC: 20 });
    const light = recommendShot({ target: 165, windOnShot: "cross", windMph: 12, rain: "light", tempC: 20 });
    assert.equal(cross.playsLikeYards, 165);
    assert.equal(cross.club, null);
    assert.ok(light.playsLikeYards > cross.playsLikeYards);
  });

  it("does not throw when weather is missing", () => {
    assert.doesNotThrow(() => recommendShot());
    assert.doesNotThrow(() => recommendShot(null));
    assert.doesNotThrow(() => shotConditionsFromForecast());
    assert.doesNotThrow(() => shotConditionsFromForecast(null));
    const shot = recommendShot({ target: 165, windOnShot: "into", windMph: null, rain: null });
    assert.equal(shot.ok, true);
    assert.equal(shot.usedWind, false);
    assert.equal(shot.playsLikeYards, 165);
    assert.equal(shotConditionsFromForecast(null).hasWeather, false);
    assert.equal(shotConditionsFromForecast({}).windMph, null);
  });

  it("reads real forecast wind, temperature, and an already computed rain label", () => {
    const conditions = shotConditionsFromForecast({
      loaded: true,
      units: "metric",
      teeTimeUnix: 1_700_000_000,
      hourly: [{ dt: 1_700_000_000, wind_speed: 5.36, wind_deg: 225, rain_mm: 1, temp: 6 }],
      rainAnalysis: {
        hours: [{ dt: 1_700_000_000, intensity: { key: "light", label: "Light rain" } }],
      },
    });
    assert.equal(conditions.hasWeather, true);
    assert.equal(conditions.windKnown, true);
    assert.equal(conditions.windMph, 12);
    assert.equal(conditions.windCardinal, "SW");
    assert.equal(conditions.rainLabel, "Light");
    assert.equal(conditions.tempC, 6);
    assert.equal(conditions.windMph === 0, false);
  });
});

describe("Shot Caddie analytics", () => {
  it("counts opens locally and marks a later open as repeat use", () => {
    const store = mockStore();
    const events = [];
    const track = (event) => events.push(event);
    noteShotCaddieOpened({ track, store });
    assert.deepEqual(events, [ShotCaddieEvents.OPENED]);
    noteShotCaddieOpened({ track, store });
    assert.deepEqual(events, [ShotCaddieEvents.OPENED, ShotCaddieEvents.OPENED, ShotCaddieEvents.REPEAT_USE]);
    const counts = JSON.parse(store.getItem(SHOT_COUNT_KEY));
    assert.equal(counts.shot_caddie_opened, 2);
    assert.equal(counts.shot_caddie_repeat_use, 1);
    assert.doesNotThrow(() => trackShotCaddieEvent(ShotCaddieEvents.DISTANCE_ENTERED, {}, { track, store }));
    assert.doesNotThrow(() => trackShotCaddieEvent(ShotCaddieEvents.RECOMMENDATION_GENERATED, {}, { track, store, also() { throw new Error("dev wrapper down"); } }));
  });
});

describe("Shot Caddie aim UI", () => {
  it("renders point-at-target, wind dial, and rangefinder hint when weather is loaded", () => {
    const view = read("dev/js/views/ShotCaddieView.js");
    const dial = read("dev/js/shot-wind-dial.js");
    assert.doesNotMatch(view, /What are you hitting/);
    assert.match(view, /fwShotPointAtTarget/);
    assert.match(view, /Point at target/);
    assert.match(view, /fw-shot-yardage-hint/);
    assert.match(view, /renderShotWindDialMarkup/);
    assert.match(view, /What to hit for this shot/);
    assert.match(view, /Plays like/);
    assert.doesNotMatch(view, /hourly timeline/i);
    assert.match(dial, /fw-shot-wind-dial-tag--aim/);
    assert.match(dial, />You</);
    assert.match(dial, />Wind</);
  });
});

describe("Shot Caddie is in the primary shell", () => {
  it("offers free Caddies in navigation and below the verdict", () => {
    const shell = read("dev/js/components/AppShell.js");
    const forecast = read("dev/js/views/ForecastView.js");
    const router = read("dev/js/router.js");
    const app = read("dev/js/app.js");
    assert.match(shell, /label: "Caddies"/);
    assert.doesNotMatch(shell, /lock-keyhole|premium coming soon/i);
    for (const file of ["dev/js/app.js", "dev/js/wind-caddie-app.js"]) {
      assert.doesNotMatch(read(file), /renderCaddiesGate|wireOwnerLogin|restoreOwnerSession/);
    }
    assert.match(forecast, /Explore Caddies<\/button>/);
    assert.match(forecast, /id="fwPlanShot"/);
    assert.match(router, /"caddie"/);
    assert.doesNotMatch(forecast, /Wind Caddie/);
    assert.match(app, /What to hit for this shot/);
    assert.match(app, /How the wind plays your round/);
  });
});
