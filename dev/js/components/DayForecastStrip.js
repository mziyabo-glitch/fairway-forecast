import { esc } from "../../../shared/utils.js?v=20270101-affiliate-1";
import { renderWeatherGlyph } from "../../../shared/presentation.js?v=20270101-affiliate-1";

export function renderDayForecastStrip(days, selectedDateKey, dayScores = {}) {
  if (!days?.length) {
    return `<div class="fw-day-strip fw-skeleton-strip" aria-busy="true">${Array.from({ length: 5 }).map(() => `<div class="fw-day-chip fw-skeleton"></div>`).join("")}</div>`;
  }

  return `
    <section class="fw-day-strip-wrap" aria-label="Five-day golf forecast">
      <p class="fw-day-strip-hint">Swipe for more days</p>
      <div class="fw-day-strip" role="tablist" aria-label="Select forecast day">
        ${days
          .map((d) => {
            const ds = dayScores[d.dateKey] || {};
            const score = ds.score ?? "—";
            const statusKey = ds.status?.key ?? "risky";
            const isActive = d.dateKey === selectedDateKey;
            const disabled = !d.hasValidTimes;
            const icon = ds.weatherIcon || "☁️";
            const bestHint = ds.bestWindowLabel || ds.bestTeeTime
              ? `Best ${ds.bestWindowLabel || ds.bestTeeTime}` : "";
            return `
              <button type="button" role="tab" aria-selected="${isActive}"
                class="fw-day-chip ${isActive ? "is-active" : ""} ${disabled ? "is-disabled" : ""}"
                data-date-key="${esc(d.dateKey)}" ${disabled ? "disabled" : ""}
                aria-label="${esc(d.dayLabel)} best score ${score}${disabled ? ". No tee times left" : ""}"
                ${disabled ? `title="No more tee times ${d.dayLabel === "Today" ? "today" : "on this day"}"` : ""}>
                <span class="fw-day-chip-label">${esc(d.dayLabel)}</span>
                ${renderWeatherGlyph(icon, "fw-day-chip-icon")}
                <span class="fw-day-chip-score fw-status-text-${statusKey}">${esc(String(score))}</span>
                <span class="fw-day-chip-caption">Best score</span>
                <span class="fw-day-chip-date">${esc(d.dateLabel)}</span>
                ${bestHint ? `<span class="fw-day-best" title="${esc(bestHint)}">${esc(bestHint)}</span>` : ""}
              </button>`;
          })
          .join("")}
      </div>
    </section>`;
}

export function wireDayForecastStrip(container, onSelect) {
  container?.querySelectorAll(".fw-day-chip:not(.is-disabled)").forEach((chip) => {
    chip.addEventListener("click", () => {
      const key = chip.getAttribute("data-date-key");
      if (key) onSelect(key);
    });
  });
}
