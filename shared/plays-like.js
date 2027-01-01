/**
 * Plays-like estimates for Shot Caddie and Wind Caddie.
 * These are documented rules of thumb, not a measured ball-flight model.
 * Does not touch Playability Score or forecast scoring.
 */
import { toYards } from "./club-bag.js?v=20270101-affiliate-1";

/** All assumptions live here so both caddies stay in agreement. */
export const PLAYS_LIKE_RULES = Object.freeze({
  /** Headwind hurts more than a tailwind helps. */
  HEADWIND_PCT_PER_MPH: 0.01,
  TAILWIND_PCT_PER_MPH: 0.005,
  MAX_WIND_PCT: 0.35,
  /** Mid-iron baseline: about 1 yd per 10°F / 2 yds per 5°C below this. */
  TEMP_BASELINE_C: 20,
  TEMP_YARDS_PER_5C_AT_150: 2,
  MID_IRON_YARDS: 150,
  /** Wet air and a wet ball: small extra carry, scaled from a 150 yd iron. */
  RAIN_YARDS_AT_150: Object.freeze({
    dry: 0,
    drizzle: 1,
    light: 2,
    moderate: 4,
    heavy: 6,
  }),
  /** Ball flies farther when the air is thinner. Only used when elevation is known. */
  ALTITUDE_PCT_PER_METRE: 0.0001,
  ALTITUDE_BASELINE_M: 0,
  /** Aim offset for a full crosswind, scaled from a 150 yd iron. */
  CROSS_AIM_YARDS_PER_MPH_AT_150: 0.4,
  GUST_SPREAD_MPH: 8,
  GUST_RATIO: 1.45,
  STRONG_WIND_MPH: 18,
  PUTTING_WIND_MPH: 15,
});

export const WIND_ON_SHOT = Object.freeze(["into", "helping", "ltr", "rtl", "head", "tail", "cross"]);

const RAIN_KEYS = new Set(["dry", "drizzle", "light", "moderate", "heavy"]);

export function normalizeWindOnShot(value) {
  if (value === "head" || value === "into") return "into";
  if (value === "tail" || value === "helping") return "helping";
  if (value === "ltr" || value === "rtl") return value;
  if (value === "cross") return "cross";
  return "into";
}

export function windOnShotFromRelative(relative) {
  if (!relative || !Number.isFinite(relative.headMph)) return null;
  const absHead = Math.abs(relative.headMph);
  const absCross = Math.abs(relative.crossFromRightMph ?? relative.crossMagnitudeMph ?? 0);
  if (absHead < 1 && absCross < 1) return "cross";
  if (absCross > absHead * 1.15) {
    return (relative.crossFromRightMph ?? 0) >= 0 ? "rtl" : "ltr";
  }
  if (relative.headMph >= 1) return "into";
  if (relative.headMph <= -1) return "helping";
  return absCross >= 1 ? ((relative.crossFromRightMph ?? 0) >= 0 ? "rtl" : "ltr") : "cross";
}

function clamp(n, lo, hi) {
  return Math.max(lo, Math.min(hi, n));
}

function finiteOrNull(value) {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function rainYards(targetYards, rainKey) {
  if (!RAIN_KEYS.has(rainKey) || rainKey === "dry") return 0;
  const at150 = PLAYS_LIKE_RULES.RAIN_YARDS_AT_150[rainKey] || 0;
  return at150 * (targetYards / PLAYS_LIKE_RULES.MID_IRON_YARDS);
}

function tempYards(targetYards, tempC) {
  if (!Number.isFinite(tempC)) return 0;
  const deltaC = PLAYS_LIKE_RULES.TEMP_BASELINE_C - tempC;
  return (deltaC / 5) * PLAYS_LIKE_RULES.TEMP_YARDS_PER_5C_AT_150 * (targetYards / PLAYS_LIKE_RULES.MID_IRON_YARDS);
}

function altitudeYards(targetYards, elevationM) {
  if (!Number.isFinite(elevationM)) return 0;
  const above = elevationM - PLAYS_LIKE_RULES.ALTITUDE_BASELINE_M;
  // Higher air is thinner, so the same carry plays shorter.
  return -targetYards * PLAYS_LIKE_RULES.ALTITUDE_PCT_PER_METRE * above;
}

function windComponents({ windOnShot, windMph, headMph, crossMph }) {
  const speed = Number(windMph);
  const known = Number.isFinite(speed) && speed >= 0;
  if (Number.isFinite(headMph) || Number.isFinite(crossMph)) {
    return {
      known: true,
      headMph: Number.isFinite(headMph) ? headMph : 0,
      crossMph: Number.isFinite(crossMph) ? crossMph : 0,
    };
  }
  if (!known) return { known: false, headMph: 0, crossMph: 0 };
  const kind = normalizeWindOnShot(windOnShot);
  if (kind === "into") return { known: true, headMph: speed, crossMph: 0 };
  if (kind === "helping") return { known: true, headMph: -speed, crossMph: 0 };
  if (kind === "ltr") return { known: true, headMph: 0, crossMph: -speed };
  if (kind === "rtl") return { known: true, headMph: 0, crossMph: speed };
  return { known: true, headMph: 0, crossMph: speed };
}

function windYards(targetYards, headMph) {
  if (!Number.isFinite(headMph) || headMph === 0) return 0;
  const pct =
    headMph > 0
      ? PLAYS_LIKE_RULES.HEADWIND_PCT_PER_MPH * headMph
      : PLAYS_LIKE_RULES.TAILWIND_PCT_PER_MPH * headMph;
  const capped = clamp(pct, -PLAYS_LIKE_RULES.MAX_WIND_PCT, PLAYS_LIKE_RULES.MAX_WIND_PCT);
  return targetYards * capped;
}

export function aimOffsetYards(targetYards, crossMph) {
  if (!Number.isFinite(targetYards) || !Number.isFinite(crossMph) || Math.abs(crossMph) < 1) {
    return { yards: 0, side: null };
  }
  const yards = Math.round(
    Math.abs(crossMph) *
      PLAYS_LIKE_RULES.CROSS_AIM_YARDS_PER_MPH_AT_150 *
      (targetYards / PLAYS_LIKE_RULES.MID_IRON_YARDS)
  );
  if (yards < 1) return { yards: 0, side: null };
  // Wind from the right (positive cross) drifts the ball left, so aim right.
  return { yards, side: crossMph > 0 ? "right" : "left" };
}

export function savedClubs(clubs) {
  if (!Array.isArray(clubs)) return [];
  return clubs
    .filter((club) => club && club.id !== "putter" && Number.isFinite(Number(club.carryYards)) && Number(club.carryYards) > 0)
    .map((club) => ({
      id: String(club.id),
      name: String(club.name || club.id),
      carryYards: Math.round(Number(club.carryYards)),
    }));
}

export function hasSavedBag(clubs) {
  return savedClubs(clubs).length > 0;
}

export function nearestClub(clubs, yards) {
  const list = savedClubs(clubs);
  if (!list.length || !Number.isFinite(yards)) return null;
  return list.slice().sort((a, b) => {
    const gap = Math.abs(a.carryYards - yards) - Math.abs(b.carryYards - yards);
    if (gap !== 0) return gap;
    return b.carryYards - a.carryYards;
  })[0];
}

function clubSteps(clubs, calm, selected) {
  if (!calm || !selected) return 0;
  const ordered = savedClubs(clubs).slice().sort((a, b) => a.carryYards - b.carryYards);
  const from = ordered.findIndex((club) => club.id === calm.id);
  const to = ordered.findIndex((club) => club.id === selected.id);
  if (from < 0 || to < 0) return 0;
  return to - from;
}

export function clubChangeLabel(steps) {
  const n = Number(steps) || 0;
  if (n > 0) return `Club up ${n}`;
  if (n < 0) return `Club down ${Math.abs(n)}`;
  return "Normal club";
}

function factorsUsed({ windKnown, tempC, rainKey, elevationM }) {
  const factors = [];
  if (windKnown) factors.push("wind");
  if (Number.isFinite(tempC)) factors.push("temperature");
  if (RAIN_KEYS.has(rainKey)) factors.push("rain");
  if (Number.isFinite(elevationM)) factors.push("altitude");
  return factors;
}

/**
 * One-shot plays-like number. Missing weather never throws.
 * Clubs are suggested only when the golfer has saved carry distances.
 */
export function playsLike(input) {
  try {
    const source = input && typeof input === "object" ? input : {};
    const units = source.units === "m" ? "m" : "yd";
    const targetYards = toYards(source.target, units);
    const clubs = savedClubs(source.clubs);
    const bagSaved = clubs.length > 0;
    if (targetYards == null) {
      return emptyResult({ units, bagSaved, state: "need_target" });
    }

    const wind = windComponents({
      windOnShot: source.windOnShot,
      windMph: source.windMph,
      headMph: source.headMph,
      crossMph: source.crossMph,
    });
    const rainKey = RAIN_KEYS.has(source.rain) ? source.rain : null;
    const tempC = finiteOrNull(source.tempC);
    const elevationM = finiteOrNull(source.elevationM);

    const windAdj = wind.known ? windYards(targetYards, wind.headMph) : 0;
    const tempAdj = tempYards(targetYards, tempC);
    const rainAdj = rainYards(targetYards, rainKey);
    const altAdj = altitudeYards(targetYards, elevationM);
    const playsLikeYards = Math.max(1, Math.round(targetYards + windAdj + tempAdj + rainAdj + altAdj));
    const club = bagSaved ? nearestClub(clubs, playsLikeYards) : null;
    const calmClub = bagSaved ? nearestClub(clubs, targetYards) : null;
    const steps = clubSteps(clubs, calmClub, club);
    const aim = aimOffsetYards(targetYards, wind.crossMph);

    return {
      ok: true,
      state: bagSaved ? "ready" : "need_clubs",
      units,
      targetYards: Math.round(targetYards),
      playsLikeYards,
      club,
      calmClub,
      clubSteps: steps,
      clubLabel: bagSaved ? clubChangeLabel(steps) : "Add your bag",
      bagSaved,
      usedWind: wind.known && Math.round(windAdj) !== 0,
      windYards: Math.round(windAdj),
      tempYards: Math.round(tempAdj),
      rainYards: Math.round(rainAdj),
      altitudeYards: Math.round(altAdj),
      groundYards: 0,
      headMph: wind.known ? Math.round(wind.headMph * 10) / 10 : null,
      crossMph: wind.known ? Math.round(wind.crossMph * 10) / 10 : null,
      windOnShot: normalizeWindOnShot(source.windOnShot),
      rainKey,
      tempC,
      elevationM,
      aimYards: aim.yards,
      aimSide: aim.side,
      factors: factorsUsed({ windKnown: wind.known, tempC, rainKey, elevationM }),
      estimate: true,
    };
  } catch {
    return emptyResult({ units: "yd", bagSaved: false, state: "need_target" });
  }
}

function emptyResult({ units, bagSaved, state }) {
  return {
    ok: false,
    state,
    units,
    targetYards: null,
    playsLikeYards: null,
    club: null,
    calmClub: null,
    clubSteps: 0,
    clubLabel: bagSaved ? "Normal club" : "Add your bag",
    bagSaved,
    usedWind: false,
    windYards: 0,
    tempYards: 0,
    rainYards: 0,
    altitudeYards: 0,
    groundYards: 0,
    headMph: null,
    crossMph: null,
    windOnShot: "into",
    rainKey: null,
    tempC: null,
    elevationM: null,
    aimYards: 0,
    aimSide: null,
    factors: [],
    estimate: true,
  };
}

export function clubForPlaysLike(clubs, playsLikeYards) {
  return nearestClub(clubs, playsLikeYards);
}

/** Today's into / down / cross cheat sheet for a mid-iron, using the same rules. */
export function windCheatSheet({ windMph, tempC = null, rain = null, elevationM = null, clubs = [] } = {}) {
  const speed = Number(windMph);
  if (!Number.isFinite(speed) || speed < 0) return null;
  const base = { target: PLAYS_LIKE_RULES.MID_IRON_YARDS, units: "yd", windMph: speed, tempC, rain, elevationM, clubs };
  const into = playsLike({ ...base, windOnShot: "into" });
  const down = playsLike({ ...base, windOnShot: "helping" });
  const cross = playsLike({ ...base, windOnShot: "ltr" });
  return {
    targetYards: PLAYS_LIKE_RULES.MID_IRON_YARDS,
    windMph: Math.round(speed),
    into: into.playsLikeYards,
    down: down.playsLikeYards,
    cross: cross.playsLikeYards,
    intoClub: into.club,
    downClub: down.club,
    crossClub: cross.club,
    factors: into.factors,
  };
}

export function isGusty(speedMph, gustMph) {
  if (!Number.isFinite(speedMph) || !Number.isFinite(gustMph)) return false;
  if (gustMph - speedMph >= PLAYS_LIKE_RULES.GUST_SPREAD_MPH) return true;
  return speedMph >= 6 && gustMph / speedMph >= PLAYS_LIKE_RULES.GUST_RATIO;
}

export function displayDistance(yards, units = "yd") {
  if (!Number.isFinite(yards)) return "—";
  if (units === "m") return String(Math.round(yards / 1.0936132983377078));
  return String(Math.round(yards));
}

export function shotTip(result, units = "yd") {
  if (!result || result.playsLikeYards == null) return "";
  const bits = [];
  if (result.aimYards >= 1 && result.aimSide) {
    const unit = units === "m" ? "m" : "yds";
    bits.push(`Aim ${displayDistance(result.aimYards, units)} ${unit} ${result.aimSide}, let it drift.`);
  }
  const head = result.headMph;
  if (Number.isFinite(head) && head >= 8) {
    bits.push("Take one more and swing smooth, keep it low.");
  } else if (Number.isFinite(head) && head <= -8) {
    bits.push("Helping wind — one less, don't chase it.");
  } else if (result.tempYards >= 3) {
    bits.push("Cold air. Take the extra club and make a smooth swing.");
  } else if (result.rainYards >= 3) {
    bits.push("Wet ball. Take enough club and don't get quick.");
  } else if (result.playsLikeYards - result.targetYards >= 8) {
    bits.push("It's playing longer. Take enough club.");
  } else if (result.targetYards - result.playsLikeYards >= 8) {
    bits.push("It's playing shorter. Flight it and let it run.");
  } else {
    bits.push("Stock swing. Trust the number.");
  }
  return bits.join(" ");
}
