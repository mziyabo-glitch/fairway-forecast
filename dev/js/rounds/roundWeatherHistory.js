import { createJsonStore } from "../storage/jsonStore.js?v=20261231-analytics-1";

const store = createJsonStore("fw_dev_round_weather_v1");

function readAll() {
  const raw = store.read();
  return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
}

function knownNumber(value) {
  if (value == null || (typeof value === "string" && !value.trim())) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function snapshotFromKnown(known) {
  if (!known || typeof known !== "object") return null;
  return {
    score: knownNumber(known.score),
    rainProbability: knownNumber(known.rainProbability),
    rainMm: knownNumber(known.rainMm),
    wind: knownNumber(known.wind),
    gust: knownNumber(known.gust),
    tempC: knownNumber(known.tempC),
    rainStartUnix: knownNumber(known.rainStartUnix),
    checkedAt: knownNumber(known.checkedAt),
  };
}

export function getRoundWeatherPair(roundId) {
  if (!roundId) return null;
  const row = readAll()[roundId];
  if (!row || typeof row !== "object") return null;
  return {
    original: snapshotFromKnown(row.original),
    latest: snapshotFromKnown(row.latest),
  };
}

/** Keeps the first original snapshot and replaces latest. Storage errors are ignored. */
export function recordRoundWeather(roundId, latest, { seedOriginal = null } = {}) {
  if (!roundId || !latest) return null;
  const all = readAll();
  const prev = all[roundId] || {};
  const original = snapshotFromKnown(prev.original) || snapshotFromKnown(seedOriginal) || snapshotFromKnown(latest);
  const nextLatest = snapshotFromKnown(latest);
  all[roundId] = { original, latest: nextLatest };
  store.write(all);
  return { original, latest: nextLatest };
}

export function forgetRoundWeather(roundId) {
  if (!roundId) return;
  const all = readAll();
  delete all[roundId];
  store.write(all);
}

export function resetRoundWeatherHistory() {
  store.clear();
}
