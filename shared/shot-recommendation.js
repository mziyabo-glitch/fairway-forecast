/** Shot Caddie forecast reader + plays-like wrapper. Does not touch forecast scoring. */
import { windSpeedMph, tempToCelsius } from "./utils.js?v=20270101-affiliate-1";
import { cardinal } from "./wind-caddie.js?v=20270101-affiliate-1";
import { playsLike, clubChangeLabel, normalizeWindOnShot } from "./plays-like.js?v=20270101-affiliate-1";

const RAIN_LABELS = {
  dry: "Dry",
  drizzle: "Drizzle",
  light: "Light",
  moderate: "Moderate",
  heavy: "Heavy",
};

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

function emptyConditions() {
  return {
    hasWeather: false,
    windKnown: false,
    windMph: null,
    gustMph: null,
    windDeg: null,
    windCardinal: null,
    windArrow: null,
    rainKey: null,
    rainLabel: null,
    tempC: null,
    hourUnix: null,
    hours: [],
  };
}

function pickWindRow(hourly, current, teeTimeUnix) {
  const rows = (hourly || []).filter((row) => row && Number.isFinite(row.dt));
  if (Number.isFinite(teeTimeUnix) && rows.length) {
    const upcoming = rows.filter((row) => row.dt >= teeTimeUnix).sort((a, b) => a.dt - b.dt)[0];
    if (upcoming) return upcoming;
    return rows.slice().sort((a, b) => Math.abs(a.dt - teeTimeUnix) - Math.abs(b.dt - teeTimeUnix))[0];
  }
  if (current && Number.isFinite(current.wind_speed)) return current;
  return rows[0] || (current && typeof current === "object" ? current : null);
}

function rainFromAnalysis(rainAnalysis, teeTimeUnix) {
  const hours = Array.isArray(rainAnalysis?.hours) ? rainAnalysis.hours : [];
  let intensity = null;
  if (hours.length) {
    let hour = hours[0];
    if (Number.isFinite(teeTimeUnix)) {
      hour = hours.find((item) => item.dt === teeTimeUnix) || hours.find((item) => item.dt >= teeTimeUnix) || hours[0];
    }
    intensity = hour?.intensity || null;
  } else if (rainAnalysis?.peakIntensity) {
    intensity = rainAnalysis.peakIntensity;
  }
  const key = intensity?.key;
  if (!RAIN_LABELS[key]) return { rainKey: null, rainLabel: null };
  return { rainKey: key, rainLabel: RAIN_LABELS[key] };
}

/** Keep a saved Shot Caddie hour only while it still belongs to this round. */
export function activeShotHour(setup = {}, { teeTimeUnix = null, dateKey = null, hours = [] } = {}) {
  const hourUnix = Number(setup?.hourUnix);
  if (!Number.isFinite(hourUnix)) return null;
  if (Number.isFinite(setup?.hourTeeTime) && Number.isFinite(teeTimeUnix) && setup.hourTeeTime !== teeTimeUnix) {
    return null;
  }
  if (setup?.hourDateKey && dateKey && setup.hourDateKey !== dateKey) return null;
  if (Number.isFinite(teeTimeUnix) && Math.abs(hourUnix - teeTimeUnix) > 6 * 3600) return null;
  if (Array.isArray(hours) && hours.length && !hours.some((hour) => hour.dt === hourUnix)) return null;
  return hourUnix;
}

function hourChoices(hourly, teeTimeUnix, units, tzOffset = 0) {
  const rows = (hourly || []).filter((row) => row && Number.isFinite(row.dt));
  if (!rows.length) return [];
  const start = Number.isFinite(teeTimeUnix) ? teeTimeUnix : rows[0].dt;
  return rows
    .filter((row) => row.dt >= start - 3 * 3600 && row.dt <= start + 5 * 3600)
    .map((row) => {
      const d = new Date((row.dt + (tzOffset || 0)) * 1000);
      const hh = String(d.getUTCHours()).padStart(2, "0");
      const mm = String(d.getUTCMinutes()).padStart(2, "0");
      const windMph = Number.isFinite(Number(row.wind_speed))
        ? Math.round(windSpeedMph(Number(row.wind_speed), units === "imperial" ? "imperial" : "metric"))
        : null;
      return { dt: row.dt, label: `${hh}:${mm}`, windMph };
    });
}

/** Read wind, rain, and temperature already on the loaded forecast. Never invents a wind number. */
export function shotConditionsFromForecast(source) {
  try {
    if (!source || typeof source !== "object" || source.loaded === false) return emptyConditions();
    const hourly = Array.isArray(source.hourly) ? source.hourly : [];
    const current = source.current && typeof source.current === "object" ? source.current : null;
    const rainAnalysis = source.rainAnalysis && typeof source.rainAnalysis === "object" ? source.rainAnalysis : null;
    if (!hourly.length && !current && !rainAnalysis) return emptyConditions();

    const units = source.units === "imperial" ? "imperial" : "metric";
    const hourUnix = Number.isFinite(source.hourUnix) ? source.hourUnix : source.teeTimeUnix;
    const row = pickWindRow(hourly, current, hourUnix);
    let windMph = null;
    let gustMph = null;
    let windDeg = null;
    let tempC = null;
    if (row && Number.isFinite(Number(row.wind_speed))) {
      const mph = windSpeedMph(Number(row.wind_speed), units);
      if (Number.isFinite(mph) && mph >= 0) windMph = Math.round(mph);
      if (Number.isFinite(Number(row.wind_deg))) windDeg = ((Number(row.wind_deg) % 360) + 360) % 360;
    }
    if (row && Number.isFinite(Number(row.wind_gust))) {
      const gust = windSpeedMph(Number(row.wind_gust), units);
      if (Number.isFinite(gust) && gust >= 0) gustMph = Math.round(gust);
    }
    if (row && Number.isFinite(Number(row.temp))) {
      tempC = tempToCelsius(Number(row.temp), units);
    }
    const windCardinal = Number.isFinite(windDeg) ? cardinal(windDeg) : null;
    const rain = rainFromAnalysis(rainAnalysis, hourUnix);
    return {
      hasWeather: true,
      windKnown: windMph != null,
      windMph,
      gustMph,
      windDeg,
      windCardinal,
      windArrow: windCardinal ? DOWNWIND_ARROW[windCardinal] || null : null,
      rainKey: rain.rainKey,
      rainLabel: rain.rainLabel,
      tempC,
      hourUnix: row?.dt ?? hourUnix ?? null,
      hours: hourChoices(hourly, source.teeTimeUnix, units, source.tzOffset || 0),
    };
  } catch {
    return emptyConditions();
  }
}

export { clubChangeLabel };

/**
 * Map a target distance and simple on-shot conditions to a plays-like number.
 * Missing wind, rain, temperature, or clubs never throws.
 */
export function recommendShot(input) {
  const source = input && typeof input === "object" ? input : {};
  return playsLike({
    ...source,
    windOnShot: normalizeWindOnShot(source.windOnShot),
  });
}
