import { getAvailableDates, calculateDayScore, getWindowData, computeGolfVerdict } from "./shared/forecast-engine.js";
import { fetchWeather, normalizeWeather, getWeatherMeta } from "./shared/weather-service.js";
import { esc } from "./shared/utils.js";
import { weatherLine } from "./shared/round-brief.js";

const panel = document.getElementById("outlook");
async function load() {
  panel.textContent = "Checking tee times…";
  const raw = await fetchWeather(window.APP_CONFIG.WORKER_BASE_URL, Number(panel.dataset.lat), Number(panel.dataset.lon));
  if (getWeatherMeta(raw).stale) throw Error("Stale forecast");
  const norm = normalizeWeather(raw);
  const rows = [];
  for (const day of getAvailableDates(norm, 4).filter(d => d.hasValidTimes).slice(0,7)) {
    const best = calculateDayScore(norm, day.date);
    if (!best.bestTeeTimeUnix || !Number.isFinite(best.score)) continue;
    const data = getWindowData(norm.hourly, best.bestTeeTimeUnix, 4);
    const verdict = computeGolfVerdict(data, norm.hourly, best.bestTeeTimeUnix, 4, "metric", "gb", norm.timezoneOffset);
    rows.push(`<article><strong>${esc(day.dateLabel)} · ${esc(best.bestTeeTime)} <span>${esc(verdict.label)} · ${best.score}/100</span></strong>
      <p>${esc(weatherLine(verdict.metrics))}</p><p>${esc(verdict.message)}</p></article>`);
  }
  panel.innerHTML = rows.join("") || "No complete four-hour windows available. Try nine holes in the tee planner.";
}
load().catch(() => { panel.textContent = "Forecast unavailable. Please try again later."; });
