import { esc } from "../../../shared/utils.js?v=20270101-affiliate-1";
import { buildWindBriefing } from "../../../shared/wind-briefing.js?v=20270101-affiliate-1";
import { displayDistance } from "../../../shared/plays-like.js?v=20270101-affiliate-1";

function unitWord(units) {
  return units === "m" ? "m" : "yd";
}

function compassMarkup(briefing) {
  const deg = Number.isFinite(briefing.windDeg) ? briefing.windDeg : 0;
  const known = Number.isFinite(briefing.windDeg);
  return `
    <div class="fw-wind-compass" role="img" aria-label="${known ? `Wind from ${esc(briefing.windCardinal || "")}` : "Wind direction unavailable"}">
      <svg viewBox="0 0 160 160" aria-hidden="true">
        <circle cx="80" cy="80" r="70" class="fw-wind-compass-ring" />
        <text x="80" y="22" text-anchor="middle" class="fw-wind-compass-n">N</text>
        <text x="80" y="148" text-anchor="middle" class="fw-wind-compass-n">S</text>
        <text x="18" y="84" text-anchor="middle" class="fw-wind-compass-n">W</text>
        <text x="142" y="84" text-anchor="middle" class="fw-wind-compass-n">E</text>
        ${
          known
            ? `<g transform="rotate(${deg} 80 80)">
                <line x1="80" y1="28" x2="80" y2="78" class="fw-wind-compass-arrow" />
                <polygon points="80,22 73,36 87,36" class="fw-wind-compass-head" />
              </g>`
            : ""
        }
        <circle cx="80" cy="80" r="6" class="fw-wind-compass-hub" />
      </svg>
      <p class="fw-wind-compass-read">
        ${
          Number.isFinite(briefing.speedMph)
            ? `${esc(String(briefing.speedMph))} mph${briefing.windCardinal ? ` from ${esc(briefing.windCardinal)}` : ""}${
                Number.isFinite(briefing.gustMph) ? ` · gusts ${esc(String(briefing.gustMph))}` : ""
              }`
            : "Wind not in this forecast"
        }
      </p>
    </div>`;
}

function timelineMarkup(hours) {
  if (!hours.length) return `<p class="fw-shot-note">No hourly wind for this round window.</p>`;
  const peak = Math.max(1, ...hours.map((hour) => hour.gustMph ?? hour.windMph ?? 0));
  return `
    <ol class="fw-wind-timeline">
      ${hours
        .map((hour) => {
          const speed = hour.windMph ?? 0;
          const gust = hour.gustMph ?? speed;
          const h = Math.max(8, Math.round((gust / peak) * 72));
          const rot = Number.isFinite(hour.windDeg) ? hour.windDeg : 0;
          return `<li>
            <span class="fw-wind-time">${esc(hour.timeLabel)}</span>
            <span class="fw-wind-bar" style="height:${h}px" title="${esc(String(speed))} mph"></span>
            <span class="fw-wind-speed">${hour.windMph != null ? esc(String(hour.windMph)) : "—"}</span>
            <span class="fw-wind-gust">${hour.gustMph != null ? `G${esc(String(hour.gustMph))}` : ""}</span>
            <span class="fw-wind-dir" style="transform:rotate(${rot}deg)" aria-hidden="true">↑</span>
            <span class="fw-wind-card">${esc(hour.windCardinal || "—")}</span>
          </li>`;
        })
        .join("")}
    </ol>`;
}

function cheatMarkup(cheat, units = "yd") {
  if (!cheat) return "";
  const club = (item) => (item ? ` · ${esc(item.name)}` : "");
  const unit = unitWord(units);
  const shown = (yards) => `${displayDistance(yards, units)} ${unit}`;
  return `
    <section class="fw-wind-cheat" aria-label="Club adjustment cheat sheet">
      <h2>Today's ${esc(shown(cheat.targetYards))} iron</h2>
      <p class="fw-shot-note">Same plays-like rules as Shot Caddie. Into, downwind, and cross at ${esc(String(cheat.windMph))} mph.</p>
      <ul>
        <li><span>Into</span> <strong>plays like ${esc(shown(cheat.into))}${club(cheat.intoClub)}</strong></li>
        <li><span>Downwind</span> <strong>plays like ${esc(shown(cheat.down))}${club(cheat.downClub)}</strong></li>
        <li><span>Cross</span> <strong>plays like ${esc(shown(cheat.cross))}${club(cheat.crossClub)}</strong></li>
      </ul>
    </section>`;
}

export function renderWindCaddieView(state) {
  const {
    hasWeather = false,
    loading = false,
    briefing = null,
    units = "yd",
    sponsoredHtml = "",
  } = state || {};

  if (!hasWeather) {
    return `
      <div class="fw-view fw-view-wind">
        <button type="button" class="fw-shot-back" id="fwWindBack">Caddies</button>
        <h1 class="fw-shot-title">Wind Caddie</h1>
        <p class="fw-shot-sub">How the wind plays your round</p>
        <p class="fw-shot-empty">${loading ? "Loading the course forecast…" : "Open a course forecast first. The round briefing uses that forecast."}</p>
        ${loading ? "" : `<button type="button" class="fw-btn fw-btn-primary" id="fwWindGoForecast">Forecast</button>`}
      </div>`;
  }

  const data = briefing || buildWindBriefing({});
  return `
    <div class="fw-view fw-view-wind">
      <button type="button" class="fw-shot-back" id="fwWindBack">Caddies</button>
      <header class="fw-caddie-head">
        <span class="fw-caddie-icon fw-caddie-icon--wind" aria-hidden="true"></span>
        <div>
          <h1 class="fw-shot-title">Wind Caddie</h1>
          <p class="fw-shot-sub">How the wind plays your round</p>
        </div>
      </header>
      <article class="fw-wind-brief">
        ${compassMarkup(data)}
        <p class="fw-wind-trend">${esc(data.trend || "")}</p>
        ${timelineMarkup(data.hours || [])}
        <section class="fw-wind-strategy">
          <h2>Before you tee off</h2>
          <ul>
            ${(data.strategy || []).map((line) => `<li>${esc(line)}</li>`).join("")}
          </ul>
        </section>
        ${cheatMarkup(data.cheat, units)}
        <p class="fw-shot-note">Estimates only. Included: ${(data.factors || []).join(", ") || "wind when the forecast has it"}.</p>
      </article>
      ${sponsoredHtml}
      <button type="button" class="fw-btn fw-btn-primary" id="fwPlanShotFromWind">Plan a shot</button>
    </div>`;
}

export function wireWindCaddieView(container, handlers = {}) {
  container?.querySelector("#fwWindBack")?.addEventListener("click", () => handlers.onBack?.());
  container?.querySelector("#fwWindGoForecast")?.addEventListener("click", () => handlers.onForecast?.());
  container?.querySelector("#fwPlanShotFromWind")?.addEventListener("click", () => handlers.onPlanShot?.());
}

export function windBriefingFromApp(input) {
  return buildWindBriefing(input);
}
