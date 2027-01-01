import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  playsLike,
  windCheatSheet,
  shotTip,
  PLAYS_LIKE_RULES,
  nearestClub,
  hasSavedBag,
} from "../plays-like.js?v=20270101-affiliate-1";
import { SAMPLE_SHOT_CLUBS } from "../shot-clubs.js?v=20270101-affiliate-1";
import { buildWindBriefing, nearestForecastHour, roundWindHours } from "../wind-briefing.js?v=20270101-affiliate-1";
import { activeShotHour, shotConditionsFromForecast } from "../shot-recommendation.js?v=20270101-affiliate-1";
import { renderShotCaddieView, renderShotResult } from "../../dev/js/views/ShotCaddieView.js?v=20270101-affiliate-1";
import { renderWindCaddieView } from "../../dev/js/views/WindCaddieView.js?v=20270101-affiliate-1";
import { displayDistance } from "../plays-like.js?v=20270101-affiliate-1";

describe("plays-like rules of thumb", () => {
  it("makes 150 yds into 15 mph play longer, and a tailwind helps less than a headwind hurts", () => {
    const calm = playsLike({ target: 150, windOnShot: "into", windMph: 0, tempC: 20, rain: "dry" });
    const into = playsLike({ target: 150, windOnShot: "into", windMph: 15, tempC: 20, rain: "dry" });
    const down = playsLike({ target: 150, windOnShot: "helping", windMph: 15, tempC: 20, rain: "dry" });
    assert.equal(calm.playsLikeYards, 150);
    assert.equal(into.playsLikeYards, 173);
    assert.equal(down.playsLikeYards, 139);
    assert.ok(into.playsLikeYards - 150 > 150 - down.playsLikeYards);
    assert.equal(PLAYS_LIKE_RULES.HEADWIND_PCT_PER_MPH, 0.01);
    assert.equal(PLAYS_LIKE_RULES.TAILWIND_PCT_PER_MPH, 0.005);
  });

  it("adds about 2 yds per 5C below 20C on a 150 yd iron", () => {
    const cold = playsLike({ target: 150, windOnShot: "cross", windMph: 0, tempC: 6, rain: "dry" });
    assert.equal(cold.tempYards, 6);
    assert.equal(cold.playsLikeYards, 156);
  });

  it("combines the example: 150 yds into 15 mph at 6C", () => {
    const shot = playsLike({
      target: 150,
      windOnShot: "into",
      windMph: 15,
      tempC: 6,
      rain: "dry",
      clubs: SAMPLE_SHOT_CLUBS,
    });
    assert.equal(shot.windYards, 23);
    assert.equal(shot.tempYards, 6);
    assert.equal(shot.playsLikeYards, 178);
    assert.equal(shot.club.name, "5 Iron");
    assert.match(shotTip(shot), /one more|extra club|longer/i);
  });

  it("does not invent a club until the golfer saves a bag", () => {
    const bare = playsLike({ target: 150, windOnShot: "into", windMph: 10, clubs: [] });
    assert.equal(bare.club, null);
    assert.equal(bare.state, "need_clubs");
    assert.equal(hasSavedBag([]), false);
    assert.equal(nearestClub(SAMPLE_SHOT_CLUBS, 162).name, "6 Iron");
  });

  it("aims off a crosswind and keeps cheat-sheet numbers aligned", () => {
    const cross = playsLike({ target: 150, windOnShot: "rtl", windMph: 15, tempC: 20, rain: "dry" });
    assert.equal(cross.playsLikeYards, 150);
    assert.equal(cross.aimSide, "right");
    assert.ok(cross.aimYards >= 5);
    const sheet = windCheatSheet({ windMph: 15, tempC: 20, rain: "dry" });
    assert.equal(sheet.into, 173);
    assert.equal(sheet.down, 139);
    assert.equal(sheet.cross, 150);
  });

  it("uses altitude only when elevation is present", () => {
    const sea = playsLike({ target: 150, windMph: 0, tempC: 20, rain: "dry" });
    const high = playsLike({ target: 150, windMph: 0, tempC: 20, rain: "dry", elevationM: 1500 });
    assert.equal(sea.factors.includes("altitude"), false);
    const missing = playsLike({ target: 150, windMph: 0, tempC: 20, rain: "dry", elevationM: null });
    assert.equal(missing.factors.includes("altitude"), false);
    assert.equal(missing.altitudeYards, 0);
    assert.ok(high.playsLikeYards < sea.playsLikeYards);
    assert.ok(high.factors.includes("altitude"));
  });
});

describe("Wind Caddie round briefing", () => {
  it("builds a timeline and never invents hole bearings", () => {
    const briefing = buildWindBriefing({
      units: "metric",
      teeTimeUnix: 1_700_000_000,
      windowHours: 4,
      hourly: [
        { dt: 1_700_000_000, wind_speed: 3, wind_gust: 4, wind_deg: 270, temp: 8 },
        { dt: 1_700_003_600, wind_speed: 5, wind_gust: 9, wind_deg: 280, temp: 8 },
        { dt: 1_700_007_200, wind_speed: 8, wind_gust: 12, wind_deg: 290, temp: 7 },
      ],
    });
    assert.ok(briefing.hours.length >= 2);
    assert.equal(briefing.hasCourseBearing, false);
    assert.match(briefing.strategy.join(" "), /compass|Gusty|club/i);
    assert.doesNotMatch(briefing.strategy.join(" "), /hole \d|14th/i);
    assert.ok(briefing.cheat.into > 150);
  });

  it("uses the forecast slot nearest the tee time, not a slot three hours earlier", () => {
    const tee = 1_700_010_800; // 09:00 if 06:00 is 1_700_000_000? use explicit offsets
    const six = 1_700_000_000;
    const nine = six + 3 * 3600;
    const noon = six + 6 * 3600;
    const hourly = [
      { dt: six, wind_speed: 2, wind_gust: 3, wind_deg: 180, temp: 4 },
      { dt: nine, wind_speed: 8, wind_gust: 11, wind_deg: 270, temp: 9 },
      { dt: noon, wind_speed: 6, wind_gust: 8, wind_deg: 300, temp: 10 },
    ];
    const hours = roundWindHours({ hourly, teeTimeUnix: nine, windowHours: 4, units: "metric" });
    assert.equal(hours[0].dt, six);
    assert.equal(nearestForecastHour(hours, nine).dt, nine);
    const briefing = buildWindBriefing({ hourly, teeTimeUnix: nine, windowHours: 4, units: "metric" });
    assert.equal(briefing.tee.dt, nine);
    assert.equal(briefing.speedMph, 18);
    assert.equal(briefing.windCardinal, "W");
    assert.equal(briefing.tempC, 9);
    assert.notEqual(briefing.speedMph, hours[0].windMph);
  });
});

describe("saved Shot Caddie hour", () => {
  const hours = [{ dt: 1000 }, { dt: 2000 }, { dt: 3000 }];

  it("keeps a saved hour only for the same tee time, date, and forecast window", () => {
    const setup = { hourUnix: 2000, hourTeeTime: 1500, hourDateKey: "2027-01-01" };
    assert.equal(activeShotHour(setup, { teeTimeUnix: 1500, dateKey: "2027-01-01", hours }), 2000);
    assert.equal(activeShotHour(setup, { teeTimeUnix: 1800, dateKey: "2027-01-01", hours }), null);
    assert.equal(activeShotHour(setup, { teeTimeUnix: 1500, dateKey: "2027-01-02", hours }), null);
    assert.equal(activeShotHour(setup, { teeTimeUnix: 1500, dateKey: "2027-01-01", hours: [{ dt: 9000 }] }), null);
  });
});

describe("Shot Caddie hour select and units", () => {
  it("marks the forecast hour used for the calculation when the tee time is between slots", () => {
    const conditions = shotConditionsFromForecast({
      loaded: true,
      units: "metric",
      teeTimeUnix: 1_700_001_800, // 09:30 if 09:00 is 1_700_000_000
      hourly: [
        { dt: 1_700_000_000, wind_speed: 4, wind_deg: 270, temp: 6 },
        { dt: 1_700_010_800, wind_speed: 7, wind_deg: 280, temp: 7 },
      ],
    });
    assert.equal(conditions.hourUnix, 1_700_010_800);
    const html = renderShotCaddieView({
      hasWeather: true,
      conditions,
      target: "150",
      hourUnix: 1_700_001_800,
    });
    assert.match(html, new RegExp(`value="${conditions.hourUnix}" selected`));
    assert.doesNotMatch(html, /value="1700000000" selected/);
  });

  it("converts aim offset and cheat-sheet distances when units are metres", () => {
    const html = renderShotResult(
      {
        playsLikeYards: 178,
        targetYards: 164,
        aimYards: 11,
        aimSide: "right",
        windYards: 20,
        tempYards: 4,
        rainYards: 0,
        factors: ["wind"],
        headMph: 0,
        club: null,
      },
      "m"
    );
    assert.match(html, /Aim 10 m right/);
    assert.doesNotMatch(html, /Aim 11 m/);
    assert.match(html, /163/);
    const wind = renderWindCaddieView({
      hasWeather: true,
      units: "m",
      briefing: {
        hours: [],
        strategy: [],
        factors: ["wind"],
        cheat: { targetYards: 150, windMph: 15, into: 173, down: 139, cross: 150 },
      },
    });
    assert.match(wind, /137 m iron/);
    assert.match(wind, /plays like 158 m/);
    assert.doesNotMatch(wind, /150 yd/);
    assert.equal(displayDistance(11, "m"), "10");
  });
});
