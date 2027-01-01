import { esc, fmtTimeCourse, weatherIdToIcon, windDegToCardinal, roundNum, tempUnit } from "../../../shared/utils.js?v=20270101-affiliate-1";
import {
  formatHourlyDate,
  formatWindSpeed,
  isNightAtCourse,
  rainChanceVsAmount,
  renderWeatherGlyph,
} from "../../../shared/presentation.js?v=20270101-affiliate-1";
import { rainIntensityCategory } from "../../../shared/utils.js?v=20270101-affiliate-1";

export function renderHourlyForecast({
  hourly = [],
  tzOffset = 0,
  units = "metric",
  expanded = false,
  sunrise = null,
  sunset = null,
} = {}) {
  const tu = tempUnit(units);
  const rows = (hourly || []).slice(0, 16).map((h) => {
    const night = isNightAtCourse(h.dt, tzOffset, sunrise, sunset);
    const icon = weatherIdToIcon(h?.weather?.[0]?.id, { night });
    const pop = Math.round((h.pop || 0) * 100);
    const rainMm = Number.isFinite(h.rain_mm) ? h.rain_mm : 0;
    const rain = Number.isFinite(h.rain_mm) ? `${roundNum(h.rain_mm, 1)} mm` : "0 mm";
    const intensity = rainIntensityCategory(rainMm / 3);
    const wind = formatWindSpeed(h.wind_speed, units);
    const gust = Number.isFinite(h.wind_gust) ? formatWindSpeed(h.wind_gust, units) : "—";
    const dir = windDegToCardinal(h.wind_deg);
    const temp = Number.isFinite(h.temp) ? Math.round(h.temp) : "—";
    const feels = Number.isFinite(h.feels_like) ? Math.round(h.feels_like) : "—";
    const time = fmtTimeCourse(h.dt, tzOffset);
    const date = formatHourlyDate(h.dt, tzOffset);
    const rainExplain = rainChanceVsAmount({
      probability: pop,
      rainfallMm: rainMm,
      intensityLabel: intensity.label,
    });
    return `
      <li class="fw-hourly-row">
        <div class="fw-hourly-primary">
          <time class="fw-hourly-time">${esc(time)}</time>
          <span class="fw-hourly-date">${esc(date)}</span>
          ${renderWeatherGlyph(icon, "fw-hourly-icon")}
          <span class="fw-hourly-temp">${esc(String(temp))}${esc(tu)}</span>
          <span class="fw-hourly-feels">feels ${esc(String(feels))}${esc(tu)}</span>
        </div>
        <div class="fw-hourly-secondary">
          <span>${esc(rainExplain)}</span>
          <span>${esc(rain)} in this 3-hour slot</span>
          <span>Wind ${esc(wind)} ${esc(dir)}</span>
          <span>Gusts ${esc(gust)}</span>
        </div>
      </li>`;
  });

  if (!rows.length) return "";

  return `
    <details class="fw-hourly" id="fwHourlyWeather" ${expanded ? "open" : ""}>
      <summary class="fw-hourly-summary" aria-expanded="${expanded ? "true" : "false"}">More weather details · 3-hourly</summary>
      <p class="fw-hourly-note">These rows are 3-hourly forecast slots, not hourly. Rain % is the chance of rain. The intensity word describes how heavy rain would be if it falls.</p>
      <ol class="fw-hourly-list">${rows.join("")}</ol>
    </details>`;
}

export function wireHourlyForecast(container, onExpand) {
  const details = container?.querySelector("#fwHourlyWeather");
  if (!details) return;
  const summary = details.querySelector("summary");
  const sync = () => summary?.setAttribute("aria-expanded", details.open ? "true" : "false");
  sync();
  details.addEventListener("toggle", () => {
    sync();
    if (details.open) onExpand?.();
  });
}
