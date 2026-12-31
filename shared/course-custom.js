/** Manual course additions and overrides merged on top of generated OSM datasets. */

const MATCH_METERS = 750;

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

function normalizeName(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function asStringList(value) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item || "").trim()).filter(Boolean);
}

export function parseCustomCourse(entry) {
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) return null;
  const name = String(entry.name || "").trim();
  const lat = Number(entry.lat);
  const lon = Number(entry.lon);
  const country = String(entry.country || "")
    .trim()
    .toLowerCase();
  if (!name || !country || !Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  return {
    country,
    state: String(entry.state || "")
      .trim()
      .toUpperCase(),
    replaceName: String(entry.replaceName || "").trim(),
    name,
    lat,
    lon,
    region: String(entry.region || "").trim(),
    aliases: asStringList(entry.aliases),
  };
}

function appliesToDataset(course, country, state) {
  if (course.country !== String(country || "").toLowerCase()) return false;
  if (course.country === "us") {
    return Boolean(course.state) && course.state === String(state || "").toUpperCase();
  }
  return true;
}

function findMatchIndex(rows, course) {
  const replaceKey = normalizeName(course.replaceName);
  const nameKey = normalizeName(course.name);

  if (replaceKey) {
    const byReplace = rows.findIndex((row) => normalizeName(row[0]) === replaceKey);
    if (byReplace >= 0) return byReplace;
  }

  const byName = rows.findIndex((row) => normalizeName(row[0]) === nameKey);
  if (byName >= 0) return byName;

  // Proximity is only a fallback for an explicit override whose OSM name has
  // drifted. A new custom course must not replace a different nearby venue.
  if (!replaceKey) return -1;

  let bestIdx = -1;
  let bestDist = MATCH_METERS;
  for (let i = 0; i < rows.length; i++) {
    const dist = haversineMeters(course.lat, course.lon, Number(rows[i][1]), Number(rows[i][2]));
    if (dist <= bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestIdx;
}

/**
 * Merge custom.json entries into a compact OSM dataset.
 * Replaces a matching generated row when the venue is already present,
 * otherwise appends the course. Extra alias metadata is returned separately
 * so generated array files stay unchanged.
 */
export function applyCustomCourses(rows, customEntries, { country, state } = {}) {
  const source = Array.isArray(rows) ? rows.map((row) => (Array.isArray(row) ? row.slice() : row)) : [];
  const extras = new Map();
  const parsed = (Array.isArray(customEntries) ? customEntries : [])
    .map(parseCustomCourse)
    .filter((course) => course && appliesToDataset(course, country, state));

  for (const course of parsed) {
    const nextRow = [course.name, course.lat, course.lon, course.region];
    const matchIdx = findMatchIndex(source, course);
    if (matchIdx >= 0) {
      source[matchIdx] = nextRow;
      extras.set(matchIdx, course.aliases);
    } else {
      source.push(nextRow);
      extras.set(source.length - 1, course.aliases);
    }
  }

  return { rows: source, extras };
}

export function aliasesForIndex(extras, idx) {
  if (!extras || typeof extras.get !== "function") return [];
  return extras.get(idx) || [];
}
