/**
 * Round-level Wind Caddie briefing. Uses forecast hours already loaded.
 * Never invents hole-by-hole data or a course bearing.
 */
import { windSpeedMph, tempToCelsius, fmtTimeCourse, rainIntensityCategory } from "./utils.js?v=20270101-affiliate-1";
import { cardinal } from "./wind-caddie.js?v=20270101-affiliate-1";
import { isGusty, windCheatSheet, PLAYS_LIKE_RULES } from "./plays-like.js?v=20270101-affiliate-1";

const DOWNWIND_ARROW = {
  N: "↓",
  NE: "↙",
  E: "←",
  SE: "↖",
  S: "↑",
  SW: "↗",
  W: "→",
  NW: "↘",
};

function mph(value, units) {
  if (!Number.isFinite(Number(value))) return null;
  const converted = windSpeedMph(Number(value), units);
  return Number.isFinite(converted) ? Math.round(converted) : null;
}

function rainKeyFromHour(hour) {
  const mm = Number(hour?.rain_mm);
  if (!Number.isFinite(mm) || mm <= 0) {
    const pop = Number(hour?.pop);
    if (Number.isFinite(pop) && pop >= 0.7) return "light";
    return "dry";
  }
  const cat = rainIntensityCategory(mm);
  return cat?.key || "dry";
}

/** Nearest forecast slot to the tee time. Ties prefer the earlier slot. */
export function nearestForecastHour(rows, teeTimeUnix) {
  const list = (rows || []).filter((row) => row && Number.isFinite(row.dt));
  if (!list.length) return null;
  if (!Number.isFinite(teeTimeUnix)) return list[0];
  return list.slice().sort((a, b) => {
    const gap = Math.abs(a.dt - teeTimeUnix) - Math.abs(b.dt - teeTimeUnix);
    if (gap !== 0) return gap;
    return a.dt - b.dt;
  })[0];
}

export function roundWindHours({ hourly = [], teeTimeUnix = null, windowHours = 4, units = "metric", tzOffset = 0 } = {}) {
  const rows = (hourly || []).filter((row) => row && Number.isFinite(row.dt));
  if (!rows.length) return [];
  const start = Number.isFinite(teeTimeUnix) ? teeTimeUnix : rows[0].dt;
  const spanHours = Math.max(4, Math.min(5, Number(windowHours) || 4));
  const end = start + spanHours * 3600;
  // OpenWeather hours are 3-hourly, so keep the slots that bracket the round.
  const inRound = rows.filter((row) => row.dt >= start - 3 * 3600 && row.dt <= end + 3 * 3600);
  const source = inRound.length ? inRound : rows.filter((row) => row.dt >= start).slice(0, 4);
  return source.map((row) => {
    const speed = mph(row.wind_speed, units);
    const gust = mph(row.wind_gust, units);
    const deg = Number.isFinite(Number(row.wind_deg)) ? ((Number(row.wind_deg) % 360) + 360) % 360 : null;
    const card = deg != null ? cardinal(deg) : null;
    return {
      dt: row.dt,
      timeLabel: fmtTimeCourse(row.dt, tzOffset),
      windMph: speed,
      gustMph: gust,
      windDeg: deg,
      windCardinal: card,
      windArrow: card ? DOWNWIND_ARROW[card] || null : null,
      tempC: tempToCelsius(row.temp, units),
      rainKey: rainKeyFromHour(row),
    };
  });
}

function trendLine(hours, teeHour = null) {
  const known = hours.filter((hour) => Number.isFinite(hour.windMph));
  if (known.length < 2) {
    const only = teeHour && Number.isFinite(teeHour.windMph) ? teeHour : known[0];
    if (only) return `Wind around ${only.windMph} mph from ${only.windCardinal || "the forecast direction"}.`;
    return "Wind speed is not in this forecast.";
  }
  const first = teeHour && Number.isFinite(teeHour.windMph) ? teeHour : known[0];
  const last = known[known.length - 1];
  const peak = known.slice().sort((a, b) => (b.gustMph ?? b.windMph) - (a.gustMph ?? a.windMph))[0];
  const rise = (last.windMph ?? 0) - (first.windMph ?? 0);
  const peakGust = peak.gustMph ?? peak.windMph;
  if (rise >= 4) {
    return `Calmer at the tee (${first.windMph} mph), freshening to ${peakGust} mph${peak.gustMph != null ? " gusts" : ""} by ${peak.timeLabel}.`;
  }
  if (rise <= -4) {
    return `Breezier at the tee (${first.windMph} mph), easing toward ${last.windMph} mph by ${last.timeLabel}.`;
  }
  return `Holds around ${first.windMph}–${Math.max(...known.map((h) => h.windMph))} mph from ${first.windCardinal || "the forecast"} through ${last.timeLabel}.`;
}

function quieterWindow({ hours, bestTeeUnix, bestWindowLabel, selectedTeeUnix, tzOffset }) {
  if (!hours.length) return null;
  const selected = nearestForecastHour(hours, selectedTeeUnix) || hours[0];
  if (Number.isFinite(bestTeeUnix) && bestTeeUnix !== selectedTeeUnix) {
    const bestHour = hours.find((hour) => Math.abs(hour.dt - bestTeeUnix) <= 5400) || null;
    const selectedWind = selected?.windMph;
    const bestWind = bestHour?.windMph;
    const label = bestWindowLabel || fmtTimeCourse(bestTeeUnix, tzOffset);
    if (Number.isFinite(selectedWind) && Number.isFinite(bestWind) && bestWind + 2 <= selectedWind) {
      return `Best window ${label} is also quieter (${bestWind} mph vs ${selectedWind} mph at your tee).`;
    }
    return `Best window on today's score is ${label}. That's the playability window, not a wind-only pick.`;
  }
  const quiet = hours
    .filter((hour) => Number.isFinite(hour.windMph))
    .slice()
    .sort((a, b) => a.windMph - b.windMph)[0];
  if (quiet && selected && quiet.dt !== selected.dt && quiet.windMph + 3 <= selected.windMph) {
    return `If you can move, ${quiet.timeLabel} is the quieter hour (${quiet.windMph} mph).`;
  }
  return "This tee time is already in the calmer part of the round window.";
}

export function buildWindBriefing({
  hourly = [],
  current = null,
  teeTimeUnix = null,
  windowHours = 4,
  units = "metric",
  tzOffset = 0,
  bestTeeUnix = null,
  bestWindowLabel = "",
  clubs = [],
  elevationM = null,
} = {}) {
  const hours = roundWindHours({ hourly, teeTimeUnix, windowHours, units, tzOffset });
  const tee = nearestForecastHour(hours, teeTimeUnix) || hours[0] || null;
  const currentSpeed = current ? mph(current.wind_speed, units) : null;
  const currentGust = current ? mph(current.wind_gust, units) : null;
  const currentDeg = current && Number.isFinite(Number(current.wind_deg)) ? ((Number(current.wind_deg) % 360) + 360) % 360 : null;
  const speed = tee?.windMph ?? currentSpeed;
  const gust = tee?.gustMph ?? currentGust;
  const deg = tee?.windDeg ?? currentDeg;
  const card = deg != null ? cardinal(deg) : tee?.windCardinal || null;
  const tempC = tee?.tempC ?? (current ? tempToCelsius(current.temp, units) : null);
  const rainKey = tee?.rainKey || "dry";
  const gusty = isGusty(speed, gust);
  const peakGust = hours.reduce((max, hour) => {
    const g = hour.gustMph ?? hour.windMph;
    return Number.isFinite(g) ? Math.max(max, g) : max;
  }, gust ?? 0);

  const strategy = [];
  if (gusty) strategy.push("Gusty: club for the gust, not the average.");
  else if (Number.isFinite(speed) && speed >= PLAYS_LIKE_RULES.STRONG_WIND_MPH) {
    strategy.push("Steady breeze. Pick a flight and commit.");
  } else if (Number.isFinite(speed) && speed < 8) {
    strategy.push("Light wind. Trust your stock yardages.");
  } else if (Number.isFinite(speed)) {
    strategy.push("Playable wind. Watch the flags more than the trees.");
  }
  if (card) {
    strategy.push(`Wind is from the ${card}. No hole bearings on this course, so read each tee from the compass.`);
  }
  if (Number.isFinite(speed) && speed >= 12) {
    strategy.push("Into the wind, take more club and keep it in front of you. Downwind, flight it — don't help it.");
  }
  if (Number.isFinite(peakGust) && peakGust >= PLAYS_LIKE_RULES.PUTTING_WIND_MPH) {
    strategy.push("On the greens, widen your stance so a gust doesn't move you.");
  }
  const windowNote = quieterWindow({
    hours,
    bestTeeUnix,
    bestWindowLabel,
    selectedTeeUnix: teeTimeUnix,
    tzOffset,
  });
  if (windowNote) strategy.push(windowNote);

  const cheat = Number.isFinite(speed)
    ? windCheatSheet({ windMph: gusty && Number.isFinite(gust) ? gust : speed, tempC, rain: rainKey, elevationM, clubs })
    : null;

  return {
    hours,
    tee,
    speedMph: speed,
    gustMph: gust,
    windDeg: deg,
    windCardinal: card,
    windArrow: card ? DOWNWIND_ARROW[card] || null : null,
    tempC,
    rainKey,
    gusty,
    trend: trendLine(hours, tee),
    strategy,
    cheat,
    factors: cheat?.factors || [],
    hasCourseBearing: false,
  };
}
