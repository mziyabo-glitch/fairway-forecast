import { esc } from "../../../shared/utils.js?v=20270101-caddies-1";
import { displayCarry } from "../../../shared/shot-clubs.js?v=20270101-caddies-1";
import { recommendShot } from "../../../shared/shot-recommendation.js?v=20270101-caddies-1";
import { shotTip } from "../../../shared/plays-like.js?v=20270101-caddies-1";
import { cardinal } from "../../../shared/wind-caddie.js?v=20270101-caddies-1";
import { renderShotWindDialMarkup } from "../shot-wind-dial.js?v=20270101-caddies-1";

const WIND_OPTIONS = [
  ["into", "Into"],
  ["helping", "Helping"],
  ["ltr", "Left to right"],
  ["rtl", "Right to left"],
];

function unitWord(units) {
  return units === "m" ? "m" : "yds";
}

function segments(name, groupLabel, options, selected) {
  return `
    <div class="fw-shot-seg" role="group" aria-label="${esc(groupLabel)}">
      ${options
        .map(
          ([value, label]) => `
        <button type="button" class="fw-shot-seg-btn ${value === selected ? "is-active" : ""}" data-shot-${name}="${esc(value)}" aria-pressed="${value === selected ? "true" : "false"}">
          ${esc(label)}
        </button>`
        )
        .join("")}
    </div>`;
}

function displayDistance(yards, units) {
  if (!Number.isFinite(yards)) return "—";
  if (units === "m") return String(Math.round(yards / 1.0936132983377078));
  return String(Math.round(yards));
}

function signedYards(value, units) {
  if (!Number.isFinite(value) || value === 0) return "0";
  const shown = units === "m" ? Math.round(value / 1.0936132983377078) : Math.round(value);
  return `${shown > 0 ? "+" : ""}${shown}`;
}

export function renderShotResult(rec, units = "yd") {
  if (!rec || rec.playsLikeYards == null) {
    return `<p class="fw-shot-waiting">Enter the yardage to the target</p>`;
  }
  const unit = unitWord(units);
  const clubBlock = rec.club
    ? `<p class="fw-shot-club">${esc(rec.club.name)}</p>
       <p class="fw-shot-change">${esc(rec.clubLabel)}</p>`
    : `<p class="fw-shot-club-prompt">Add your bag to get a club.</p>`;
  const aim =
    rec.aimYards >= 1 && rec.aimSide
      ? `<div class="fw-shot-aim" aria-hidden="true">
           <span class="fw-shot-aim-arrow ${rec.aimSide === "left" ? "is-left" : "is-right"}"></span>
           <span>Aim ${esc(String(rec.aimYards))} ${esc(unit)} ${esc(rec.aimSide)}</span>
         </div>`
      : `<div class="fw-shot-aim"><span class="fw-shot-aim-arrow is-straight"></span><span>Hold the flag</span></div>`;
  const factors = (rec.factors || []).join(", ") || "yardage only";
  return `
    <p class="fw-shot-kicker">Plays like</p>
    <p class="fw-shot-plays-big">${esc(displayDistance(rec.playsLikeYards, units))} <span>${esc(unit)}</span></p>
    <p class="fw-shot-from">${esc(displayDistance(rec.targetYards, units))} ${esc(unit)} on the card</p>
    ${clubBlock}
    ${aim}
    <ul class="fw-shot-breakdown">
      <li><span>Wind</span> <strong>${esc(signedYards(rec.windYards, units))} ${esc(unit)}</strong></li>
      <li><span>Temperature</span> <strong>${esc(signedYards(rec.tempYards, units))} ${esc(unit)}</strong></li>
      <li><span>Rain</span> <strong>${esc(signedYards(rec.rainYards, units))} ${esc(unit)}</strong></li>
      ${
        rec.factors?.includes("altitude")
          ? `<li><span>Altitude</span> <strong>${esc(signedYards(rec.altitudeYards, units))} ${esc(unit)}</strong></li>`
          : ""
      }
    </ul>
    <p class="fw-shot-tip">${esc(shotTip(rec))}</p>
    <p class="fw-shot-note">Estimate from ${esc(factors)}. Rules of thumb, not a launch monitor.</p>`;
}

export function formatAimLine(compass = {}) {
  const { locked = false, shotBearing = null, heading = null, listening = false, available = true } = compass;
  if (locked && shotBearing != null) {
    return `Aiming ${shotBearing}° ${cardinal(shotBearing)}`;
  }
  if (listening && heading != null) {
    const h = Math.round(heading);
    return `Heading ${h}° ${cardinal(h)}`;
  }
  if (available === false) return "Compass unavailable";
  return "Point your phone at the target, then tap below.";
}

export function formatWindLine(conditions, compass = {}) {
  if (!conditions.windKnown) return "Unavailable";
  const {
    relativeArrow = null,
    relativeLabel = null,
    compassActive = false,
    shotBearing = null,
  } = compass;
  const base = `${conditions.windCardinal ? `${conditions.windCardinal} ` : ""}${conditions.windMph} mph forecast`;
  const selected = compass.windOnShot;
  const selectedLabel =
    selected === "into" || selected === "head"
      ? "Headwind"
      : selected === "helping" || selected === "tail"
        ? "Tailwind"
        : selected === "ltr" || selected === "rtl" || selected === "cross"
          ? "Crosswind"
          : "";
  const compassAgrees =
    !relativeLabel ||
    !selectedLabel ||
    String(relativeLabel).toLowerCase().includes(selectedLabel.toLowerCase().replace("wind", "").trim()) ||
    (selectedLabel === "Crosswind" && /cross/i.test(relativeLabel));
  const explanation = selectedLabel
    ? compassActive && compassAgrees && relativeLabel
      ? relativeLabel
      : selectedLabel
    : compassActive
      ? relativeLabel
      : "";
  if (compassActive && relativeArrow) {
    const aim =
      shotBearing != null ? ` · ${relativeArrow} at ${shotBearing}° ${cardinal(shotBearing)}` : ` · ${relativeArrow} on your shot`;
    return `${base}${aim}${explanation ? ` · ${explanation}` : ""}`;
  }
  const abs = conditions.windArrow ? `${conditions.windArrow} ${base}` : base;
  return explanation ? `${abs} · ${explanation}` : abs;
}

export function renderShotCaddieView(state) {
  const {
    panel = "shot",
    hasWeather = false,
    loading = false,
    conditions = {},
    target = "",
    units = "yd",
    windOnShot = "into",
    clubs = [],
    compass = {},
    elevationM = null,
    hourUnix = null,
  } = state || {};

  if (panel === "clubs") {
    return `
      <div class="fw-view fw-view-shot">
        <button type="button" class="fw-shot-back" id="fwShotBack">Shot Caddie</button>
        <h1 class="fw-shot-title">My Clubs</h1>
        <p class="fw-shot-sub">What to hit for this shot</p>
        <p class="fw-shot-note">One carry each. Saved on this device only.</p>
        <div class="fw-shot-unit-toggle" role="group" aria-label="Distance units">
          <button type="button" class="fw-shot-unit-btn ${units !== "m" ? "is-active" : ""}" data-shot-units="yd">yds</button>
          <button type="button" class="fw-shot-unit-btn ${units === "m" ? "is-active" : ""}" data-shot-units="m">m</button>
        </div>
        <ul class="fw-shot-club-list">
          ${clubs
            .map((club) => {
              const shown = displayCarry(club.carryYards, units);
              return `
              <li class="fw-shot-club-row">
                <label for="fwClub-${esc(club.id)}">${esc(club.name)}</label>
                <input id="fwClub-${esc(club.id)}" data-club-id="${esc(club.id)}" type="number" inputmode="decimal" min="1" max="450" step="1" value="${shown == null ? "" : esc(String(shown))}" />
              </li>`;
            })
            .join("")}
        </ul>
      </div>`;
  }

  if (!hasWeather) {
    return `
      <div class="fw-view fw-view-shot">
        <button type="button" class="fw-shot-back" id="fwShotBack">Caddies</button>
        <h1 class="fw-shot-title">Shot Caddie</h1>
        <p class="fw-shot-sub">What to hit for this shot</p>
        <p class="fw-shot-empty">${loading ? "Loading the course forecast…" : "Open a course forecast first. Wind, rain, and temperature come from that forecast."}</p>
        ${loading ? "" : `<button type="button" class="fw-btn fw-btn-primary fw-shot-plan" id="fwShotGoForecast">Forecast</button>`}
      </div>`;
  }

  const aimLine = formatAimLine(compass);
  const windText = formatWindLine(conditions, { ...compass, windOnShot });
  const compassStatus = compass.status ? esc(compass.status) : "";
  const pointLabel = compass.locked ? "Re-aim" : "Point at target";
  const showPointControl = conditions.windKnown;
  const compassControls = showPointControl
    ? `<details class="fw-shot-compass-details">
        <summary>Hole bearing (optional)</summary>
        <p class="fw-shot-aim-line" id="fwShotAimLine">${esc(aimLine)}</p>
        ${renderShotWindDialMarkup({ windKnown: conditions.windKnown })}
        <button type="button" class="fw-shot-point-btn" id="fwShotPointAtTarget" aria-pressed="${compass.locked ? "true" : "false"}">${esc(pointLabel)}</button>
        ${
          compass.available === false
            ? `<p class="fw-shot-note">Compass sensor unavailable — pick Into, Helping, or a cross below.</p>`
            : ""
        }
        <p class="fw-shot-compass-status" id="fwShotCompassStatus">${compassStatus}</p>
      </details>
      <p class="fw-shot-yardage-hint">Enter the yardage from your rangefinder or marker.</p>`
    : "";
  const rainText = conditions.rainLabel || "—";
  const tempText = Number.isFinite(conditions.tempC) ? `${Math.round(conditions.tempC)}°C` : "—";
  const hours = Array.isArray(conditions.hours) ? conditions.hours : [];
  const selectedHour = hourUnix || conditions.hourUnix;
  const rec = recommendShot({
    target,
    units,
    windOnShot,
    windMph: conditions.windKnown ? conditions.windMph : null,
    rain: conditions.rainKey,
    tempC: conditions.tempC,
    elevationM,
    clubs,
    headMph: compass.headMph,
    crossMph: compass.crossMph,
  });

  return `
    <div class="fw-view fw-view-shot">
      <button type="button" class="fw-shot-back" id="fwShotBack">Caddies</button>
      <header class="fw-caddie-head">
        <span class="fw-caddie-icon fw-caddie-icon--shot" aria-hidden="true"></span>
        <div>
          <h1 class="fw-shot-title">Shot Caddie</h1>
          <p class="fw-shot-sub">What to hit for this shot</p>
        </div>
      </header>
      <article class="fw-yardage-card">
        <p class="fw-shot-distance-label">Yardage to the target</p>
        <div class="fw-shot-distance">
          <label class="fw-sr-only" for="fwShotDistance">Target distance</label>
          <input id="fwShotDistance" type="number" inputmode="numeric" min="1" max="450" step="1" placeholder="150" value="${esc(target)}" autocomplete="off" />
          <span class="fw-shot-unit" id="fwShotUnitLabel">${esc(unitWord(units))}</span>
        </div>
        <div class="fw-shot-unit-toggle fw-shot-unit-toggle--tiny" role="group" aria-label="Distance units">
          <button type="button" class="fw-shot-unit-btn ${units !== "m" ? "is-active" : ""}" data-shot-units="yd">yds</button>
          <button type="button" class="fw-shot-unit-btn ${units === "m" ? "is-active" : ""}" data-shot-units="m">m</button>
        </div>
        ${
          hours.length
            ? `<label class="fw-shot-hour-label" for="fwShotHour">Hour</label>
               <select id="fwShotHour" class="fw-shot-hour">${hours
                 .map(
                   (hour) =>
                     `<option value="${esc(String(hour.dt))}" ${hour.dt === selectedHour ? "selected" : ""}>${esc(hour.label)}${hour.windMph != null ? ` · ${hour.windMph} mph` : ""}</option>`
                 )
                 .join("")}</select>`
            : ""
        }
        <p class="fw-shot-cond"><span>Wind</span> <strong id="fwShotWindLine">${esc(windText)}</strong></p>
        ${conditions.windKnown ? segments("wind", "Wind on the shot", WIND_OPTIONS, windOnShot === "head" ? "into" : windOnShot === "tail" ? "helping" : windOnShot === "cross" ? "ltr" : windOnShot) : `<p class="fw-shot-note">No wind speed in this forecast.</p>`}
        ${compass.manualWind && compass.compassActive ? `<p class="fw-shot-note">Wind on shot set by hand — tap Re-aim to follow the compass again.</p>` : ""}
        <p class="fw-shot-cond"><span>Temp</span> <strong>${esc(tempText)}</strong></p>
        <p class="fw-shot-cond"><span>Rain</span> <strong>${esc(rainText)}</strong></p>
        ${conditions.rainLabel ? `<p class="fw-shot-note">Rain is for the course and hour, not hole-by-hole.</p>` : ""}
        <div id="fwShotResult" class="fw-shot-result">${renderShotResult(rec, units)}</div>
        ${compassControls}
      </article>
      <button type="button" class="fw-shot-clubs-link" id="fwMyClubs">My Clubs</button>
      <button type="button" class="fw-shot-clubs-link" id="fwOpenWindFromShot">How the wind plays your round</button>
    </div>`;
}

export function wireShotCaddieView(container, handlers = {}) {
  container?.querySelector("#fwShotGoForecast")?.addEventListener("click", () => handlers.onForecast?.());
  container?.querySelector("#fwShotBack")?.addEventListener("click", () => handlers.onBack?.());
  container?.querySelector("#fwMyClubs")?.addEventListener("click", () => handlers.onClubs?.());
  container?.querySelector("#fwOpenWindFromShot")?.addEventListener("click", () => handlers.onWindCaddie?.());

  const distance = container?.querySelector("#fwShotDistance");
  distance?.addEventListener("input", () => handlers.onDistance?.(distance.value));

  container?.querySelector("#fwShotHour")?.addEventListener("change", (event) => {
    handlers.onHour?.(Number(event.target.value));
  });
  container?.querySelectorAll("[data-shot-units]").forEach((btn) => {
    btn.addEventListener("click", () => handlers.onUnits?.(btn.getAttribute("data-shot-units")));
  });
  container?.querySelectorAll("[data-shot-wind]").forEach((btn) => {
    btn.addEventListener("click", () => handlers.onWind?.(btn.getAttribute("data-shot-wind")));
  });
  container?.querySelector("#fwShotPointAtTarget")?.addEventListener("click", () => handlers.onPointAtTarget?.());
  container?.querySelectorAll("[data-club-id]").forEach((input) => {
    input.addEventListener("change", () => handlers.onClubCarry?.(input.getAttribute("data-club-id"), input.value));
  });
}
