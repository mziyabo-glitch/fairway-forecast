import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  playsLike,
  windCheatSheet,
  shotTip,
  PLAYS_LIKE_RULES,
  nearestClub,
  hasSavedBag,
} from "../plays-like.js?v=20270101-caddies-1";
import { SAMPLE_SHOT_CLUBS } from "../shot-clubs.js?v=20270101-caddies-1";
import { buildWindBriefing } from "../wind-briefing.js?v=20270101-caddies-1";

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
});
