import { buildCourseShare } from "./course-share.js";
import { esc, fmtTimeCourse } from "./utils.js";

export function weatherLine(metrics = {}) {
  const { avgTemp, avgWind, maxPrecipProb } = metrics || {};
  return [
    Number.isFinite(avgTemp) && avgTemp + "°C",
    Number.isFinite(avgWind) && "Wind " + avgWind + " mph",
    Number.isFinite(maxPrecipProb) && "Peak rain chance " + maxPrecipProb + "%",
  ].filter(Boolean).join(" · ");
}

export function whatsappLink(state) {
  const { course, verdict, holes, selectedTeeTime, tzOffset = 0 } = state;
  if (!course?.id || !Number.isFinite(verdict?.score) || state.weatherLoading || state.stale ||
      !Number.isFinite(selectedTeeTime) || selectedTeeTime <= Date.now()/1000) return "";
  const { url } = buildCourseShare({ ...course, country: course.datasetCountry || course.country, state: course.datasetState });
  if (!url) return "";
  const date = new Date((selectedTeeTime + tzOffset)*1000).toLocaleDateString("en-GB",
    { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  const text = ["⛳ " + course.name, date + " · " + fmtTimeCourse(selectedTeeTime, tzOffset) + " local · " + holes + " holes",
    verdict.label + " · " + verdict.score + "/100", weatherLine(verdict.metrics), verdict.message,
    "Check the latest course forecast", url].filter(Boolean).join("\n");
  return "https://wa.me/?text=" + encodeURIComponent(text);
}

export function weekSummary(days, scores) {
  const rows = (days || []).filter(d => d.hasValidTimes && scores?.[d.dateKey]?.bestTeeTime &&
    Number.isFinite(scores[d.dateKey].bestScore)).slice(0,7);
  if (!rows.length) return "";
  return `<details class="fw-region-filters"><summary>Compare this week’s tee times</summary>
    <p class="fw-muted">Best forecast window each day, in course time</p>
    ${rows.map(day => {
      const s = scores[day.dateKey];
      return `<p>${esc(day.dateLabel)} · ${esc(s.bestTeeTime)} · <strong>${s.bestScore}/100</strong> · ${esc(s.status?.label)}</p>`;
    }).join("")}</details>`;
}

// Only compare the same local day. A rollover to tomorrow is not a weather change.
export function favouriteNotice(key, summary, date, storage, now = Date.now()) {
  if (!date || !Number.isFinite(summary?.score) || !summary.bestTeeTime) return "";
  try {
    const id = "fw-fav-watch-v1:" + key;
    const prev = JSON.parse(storage.getItem(id) || "null");
    let message = "";
    if (prev?.date === date && now >= prev.at && now - prev.at < 86400000) {
      const delta = summary.score - prev.score;
      if (Math.abs(delta) >= 10) message = "Best 18-hole score " + (delta > 0 ? "up " : "down ") +
        Math.abs(delta) + " points for " + date + ".";
      else if (prev.score === summary.score && now - prev.changed < 3600000) return String(prev.message || "");
    }
    storage.setItem(id, JSON.stringify({ date, score:summary.score, at:now, changed:now, message }));
    return message;
  } catch { return ""; }
}
