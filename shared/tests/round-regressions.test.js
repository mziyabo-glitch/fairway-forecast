import test from "node:test";
import assert from "node:assert/strict";
import { computeGolfVerdict, getWindowData, getValidTeeTimesForDate } from "../forecast-engine.js?v=20261231-analytics-1";
import { roundClock, applyRoundEdit } from "../../dev/js/rounds/editRound.js?v=20261231-analytics-1";
import { renderRoundsView } from "../../dev/js/views/RoundsView.js?v=20261231-analytics-1";
import { PersistenceService } from "../persistence.js?v=20261231-analytics-1";

const tee = Date.UTC(2035, 6, 15, 8) / 1000;
const point = hour => ({ dt: tee + hour * 3600, temp: 16, wind_speed: 1, pop: 0, rain_mm: 0 });
const score = (rows, hours) => computeGolfVerdict(getWindowData(rows, tee, hours), rows, tee, hours).score;

test("a final sample or a gap cannot support an entire round", () => {
  for (const rows of [[point(0)], [0,1,3,4].map(point), [0,1,2].map(point)]) {
    assert.equal(score(rows, 4), null);
    assert.equal(computeGolfVerdict(rows, rows, tee, 4).score, null);
  }
  const norm = { hourly: [point(0)], daily: [{ dt: tee, sunrise: tee - 1800, sunset: tee + 18000 }] };
  assert.deepEqual(getValidTeeTimesForDate(new Date(2035,6,15), norm, 4), []);
  assert.equal(score([0,1,2,3].map(point), 4), 100);
  assert.equal(score([0,1].map(point), 2), 100);
});

test("partial three-hour blocks cover off-hour tees without counting rain outside play", () => {
  const rows = [0,3,6].map(h => ({ ...point(h), rain_mm: 3 }));
  const slice = getWindowData(rows, tee + 1800, 4);
  assert.equal(slice.reduce((sum, row) => sum + row.rain_mm, 0), 4);
  assert.ok(Number.isFinite(computeGolfVerdict(slice, rows, tee + 1800, 4).score));
  assert.equal(getWindowData(rows, tee + 6 * 3600, 4).length, 0);
});

test("saved course time survives storage, editing, daylight changes and midnight", () => {
  const storage = new Map();
  globalThis.localStorage = { getItem: k => storage.get(k), setItem: (k,v) => storage.set(k,v) };
  const db = new PersistenceService();
  const saved = db.saveRound({ course: { id: "gb1", name: "Links", lat: 51, lon: 0 }, date: "2035-07-15", teeTime: tee, holes: 18, timezoneOffset: 3600, timeZone: "Europe/London" });
  const round = db.getRound(saved.id);
  const html = renderRoundsView({ upcoming: [round], editingId: round.id, showExtended: true });
  assert.match(html, /· 09:00 ·/);
  assert.match(html, /name="tee" value="09:00"/);
  assert.equal(applyRoundEdit(round, { tee: "09:00" }).teeTime, tee);
  assert.equal(applyRoundEdit(round, { date: "2035-12-15", tee: "09:00" }).teeTime, Date.UTC(2035,11,15,9)/1000);
  const east = { ...round, timeZone: null, timezoneOffset: 36000 };
  const next = applyRoundEdit(east, { tee: "07:30" });
  assert.equal(next.teeTime, Date.UTC(2035,6,14,21,30)/1000);
  assert.equal(roundClock({ ...east, ...next }), "07:30");
});

test("course switches ignore late weather and Home refreshes favourites after expiry", async t => {
  globalThis.window = {};
  globalThis.document = { addEventListener() {} };
  const { FairwayApp } = await import("../../dev/js/app.js?v=20261231-analytics-1");
  const app = Object.create(FairwayApp.prototype);
  const a = { id: "a", lat: 51, lon: 2 };
  const b = { id: "b", lat: 52, lon: 2 };
  Object.assign(app, { apiBase: "https://example.test", units: "metric", weatherRequestId: 0,
    selectedCourse: a, render() {}, initForecastState() {}, ensureDaylight() {}, ensureGround() {},
    persistence: { getFavourites: () => [b] }, courseService: { getCountry: () => "gb" }, favouriteSummaries: new Map() });
  const pending = [];
  t.mock.method(globalThis, "fetch", () => new Promise(resolve => pending.push(resolve)));
  const reply = temp => Response.json({ city: { timezone: 0 }, list: Array.from({ length: 40 }, (_, i) => ({
    dt: Math.floor(Date.now()/3600000)*3600 + i*3600, main: { temp }, wind: { speed: 1 }, pop: 0,
  })) });
  const first = app.loadWeather();
  app.selectedCourse = b;
  const second = app.loadWeather();
  pending[1](reply(18));
  await second;
  pending[0](reply(2));
  await first;
  assert.equal(app.norm.current.temp, 18);
  await app.loadFavouriteSummaries();
  assert.equal(app.favouriteSummaries.size, 1);
  assert.equal(pending.length, 2);
  const now = Date.now();
  t.mock.method(Date, "now", () => now + 181000);
  const refresh = app.loadFavouriteSummaries();
  assert.equal(pending.length, 3);
  pending[2](reply(2));
  await refresh;
  assert.ok([...app.favouriteSummaries.values()][0].score < 100);
});
