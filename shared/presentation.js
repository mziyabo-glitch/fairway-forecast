/** Presentation helpers. These label scores and weather; they do not change scoring. */

import { fmtTimeCourse, weatherIdToIcon, windSpeedMph } from "./utils.js?v=20270101-affiliate-1";

export const PLAYABLE_SCORE_MIN = 65;

export function isPlayableScore(score) {
  return Number.isFinite(score) && score >= PLAYABLE_SCORE_MIN;
}

export function anyPlayableScore(scores = []) {
  return (scores || []).some((score) => isPlayableScore(score));
}

export function teeScoreCaption() {
  return "Your tee time";
}

export function dayScoreCaption() {
  return "Best score";
}

export function practiceScoreCaption() {
  return "Practice conditions";
}

export function scoreGuideText({ anyPlayable = true } = {}) {
  if (!anyPlayable) {
    return "Higher is better · 50–64 risky · below 50 poor or avoid · no tee time reaches 65 on this day";
  }
  return "Higher is better · 65+ playable · 50–64 risky · below 50 poor or avoid";
}

export function verdictWord(verdict) {
  const raw = verdict?.verdict || verdict?.status?.label || verdict?.label || "";
  return String(raw).toUpperCase();
}

export function isNightAtCourse(unixSec, tzOffset = 0, sunrise = null, sunset = null) {
  if (!Number.isFinite(unixSec)) return false;
  const sameDaylight =
    Number.isFinite(sunrise) &&
    Number.isFinite(sunset) &&
    unixSec >= sunrise - 6 * 3600 &&
    unixSec <= sunset + 8 * 3600;
  if (sameDaylight) {
    return unixSec < sunrise || unixSec >= sunset;
  }
  const hour = new Date((unixSec + (tzOffset || 0)) * 1000).getUTCHours();
  return hour < 7 || hour >= 19;
}

export function weatherIconForConditions({
  weatherId,
  unixSec,
  tzOffset = 0,
  sunrise = null,
  sunset = null,
} = {}) {
  const night = isNightAtCourse(unixSec, tzOffset, sunrise, sunset);
  return weatherIdToIcon(weatherId, { night });
}

const WEATHER_GLYPHS = {
  "☀️": { icon: "sun", label: "Clear" },
  "🌤️": { icon: "cloud-sun", label: "Partly cloudy" },
  "🌙": { icon: "moon", label: "Clear night" },
  "☁️": { icon: "cloud", label: "Cloudy" },
  "⛈️": { icon: "cloud-lightning", label: "Thunderstorms" },
  "🌧️": { icon: "cloud-rain", label: "Rain" },
  "🌨️": { icon: "snowflake", label: "Wintry weather" },
  "🌫️": { icon: "cloud-fog", label: "Fog" },
  "💨": { icon: "wind", label: "Windy" },
  "🌦️": { icon: "cloud-sun-rain", label: "Showers" },
};

export function weatherGlyph(weatherIcon) {
  return WEATHER_GLYPHS[weatherIcon] || WEATHER_GLYPHS["☁️"];
}

export function renderWeatherGlyph(weatherIcon, className = "fw-weather-glyph") {
  const glyph = weatherGlyph(weatherIcon);
  return `<span class="${className}" role="img" aria-label="${glyph.label}"><i data-lucide="${glyph.icon}" aria-hidden="true"></i></span>`;
}

export function iconMatchingVerdict({ weatherIcon, verdict } = {}) {
  const rainImpact = (verdict?.factors || []).some(
    (factor) => factor?.key === "rain" && Number(factor.impact) < -8
  );
  const rainMm = Number(verdict?.metrics?.totalPrecipMm ?? verdict?.totalRain ?? 0);
  const rainy = rainImpact || rainMm >= 0.5 || /rain|wet|shower/i.test(verdict?.message || "");
  if (rainy && (weatherIcon === "☀️" || weatherIcon === "🌤️" || weatherIcon === "🌙")) {
    return "🌧️";
  }
  return weatherIcon || "☁️";
}

export function formatWindSpeed(speed, units = "metric") {
  const mph = windSpeedMph(speed, units);
  if (!Number.isFinite(mph)) return "—";
  return `${Math.round(mph)} mph`;
}

export function formatHourlyDate(unixSec, tzOffset = 0) {
  if (!Number.isFinite(unixSec)) return "";
  const d = new Date((unixSec + (tzOffset || 0)) * 1000);
  return d.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export function formatAbsoluteDate(dateKey) {
  const raw = String(dateKey || "");
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return raw;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function rainChanceVsAmount({ probability = 0, rainfallMm = 0, intensityLabel = "" } = {}) {
  const pop = Math.round(Number(probability) || 0);
  const mm = Number(rainfallMm) || 0;
  const intensity = intensityLabel || (mm >= 5 ? "Heavy rain" : mm >= 2 ? "Moderate rain" : mm >= 0.5 ? "Light rain" : mm >= 0.1 ? "Drizzle" : "Dry");
  if (pop <= 0 && mm < 0.1) return "Dry · little rain expected";
  if (mm < 0.2 && pop >= 50) {
    return `${pop}% chance of rain · if it rains, expect ${intensity.toLowerCase()}`;
  }
  if (pop >= 80 && mm > 0 && mm < 1) {
    return `${pop}% chance · likely ${intensity.toLowerCase()}, not a downpour`;
  }
  return `${pop}% chance · ${intensity}${mm ? ` · ${mm.toFixed(1)} mm` : ""}`;
}

export function clothingAdvice({ metrics = {}, message = "" } = {}) {
  const items = [];
  const rainMm = Number(metrics.totalPrecipMm ?? 0);
  const pop = Number(metrics.maxPrecipProb ?? 0);
  const wind = Number(metrics.effectiveWind ?? metrics.avgWind ?? 0);
  const temp = Number(metrics.avgTemp);
  if (rainMm >= 3 || /waterproof/i.test(message)) items.push("Waterproof jacket and trousers");
  else if (rainMm >= 0.5 || pop >= 50) items.push("A waterproof in the bag");
  if (Number.isFinite(temp) && temp <= 8) items.push("Warm layers you can add or remove");
  else if (Number.isFinite(temp) && temp <= 12) items.push("A mid-layer for the cooler hours");
  if (Number.isFinite(temp) && temp >= 24) items.push("Light layers, a cap, and water");
  if (wind >= 20) items.push("A windproof layer");
  if (!items.length) items.push("Normal golf kit for settled conditions");
  return items;
}

export function shareCardCopy({
  courseName,
  dateKey,
  dateLabel,
  teeTime,
  score,
  verdict,
  reason,
  bestWindow,
  bestScore,
} = {}) {
  const absoluteDate = formatAbsoluteDate(dateKey) || dateLabel || "";
  const word = verdictWord({ verdict, label: verdict });
  const teeScore = Number.isFinite(score) ? score : null;
  const dayBest = Number.isFinite(bestScore) ? bestScore : null;
  const selectedIsBest = teeScore != null && dayBest != null && teeScore === dayBest;
  const windowLine = selectedIsBest
    ? bestWindow
      ? `Best window ${bestWindow}`
      : "This tee time is the best window"
    : dayBest != null
      ? `Best score today ${dayBest}${bestWindow ? ` · ${bestWindow}` : ""}`
      : bestWindow
        ? `Best window ${bestWindow}`
        : "";
  return {
    courseName: courseName || "Golf course",
    dateLabel: absoluteDate,
    teeTime: teeTime || "",
    score: teeScore,
    verdict: word,
    reason: reason || "",
    timeNote: teeTime ? `Tee time ${teeTime} · course local time` : "Course local time",
    bestWindow: windowLine,
    scoreCaption: teeScoreCaption(),
  };
}

export function formatTeeClock(unixSec, tzOffset = 0) {
  return fmtTimeCourse(unixSec, tzOffset);
}
