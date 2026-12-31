import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CourseService } from "../course-service.js?v=20261231-analytics-1";
import { applyCustomCourses } from "../course-custom.js?v=20261231-analytics-1";
import {
  clothingAdvice,
  rainChanceVsAmount,
  scoreGuideText,
  shareCardCopy,
  weatherIconForConditions,
} from "../presentation.js?v=20261231-analytics-1";
import { weatherIdToIcon } from "../utils.js?v=20261231-analytics-1";
import { renderGolfVerdictHero } from "../../dev/js/components/GolfVerdictHero.js?v=20261231-analytics-1";
import { renderHourlyForecast } from "../../dev/js/components/HourlyForecast.js?v=20261231-analytics-1";
import { renderForecastDimensions } from "../../dev/js/components/ForecastDimensions.js?v=20261231-analytics-1";
import { formatWindLine } from "../../dev/js/views/ShotCaddieView.js?v=20261231-analytics-1";
import { renderScoreExplanationBody } from "../../dev/js/components/ScoreExplanation.js?v=20261231-analytics-1";
import { renderSiteFooter, YOUTUBE_URL } from "../../dev/js/components/SiteFooter.js?v=20261231-analytics-1";
import { renderRadarPanel } from "../../dev/js/components/RadarPanel.js?v=20261231-analytics-1";

const gb = JSON.parse(readFileSync(new URL("../../data/courses/gb.json", import.meta.url), "utf8"));
const custom = JSON.parse(readFileSync(new URL("../../data/courses/custom.json", import.meta.url), "utf8"));

function gbService() {
  const merged = applyCustomCourses(gb, custom, { country: "gb" });
  const service = new CourseService({ maxResults: 12, defaultCountry: "gb" });
  service.currentFuse = null;
  service.currentDocs = merged.rows.map((row, idx) => ({
    idx,
    name: row[0] || "",
    lat: Number(row[1]),
    lon: Number(row[2]),
    region: row[3] || "",
    aliases: merged.extras.get(idx) || [],
  }));
  return service;
}

describe("site review labelling", () => {
  it("labels the tee-time score and drops playable wording when nothing is playable", () => {
    const html = renderGolfVerdictHero({
      score: 5,
      verdict: { score: 5, label: "Avoid", factors: [{ key: "rain", impact: -40 }], message: "Heavy rain" },
      weatherIcon: "🌧️",
      anyPlayable: false,
    });
    assert.match(html, /Your tee time/);
    assert.match(html, /no tee time reaches 65 on this day/);
    assert.doesNotMatch(html, /65\+ playable/);
    assert.match(scoreGuideText({ anyPlayable: true }), /65\+ playable/);
  });

  it("hides Personal fit until preferences are set", () => {
    const html = renderForecastDimensions({ weatherScore: 28 });
    assert.doesNotMatch(html, /Personal fit/);
  });

  it("uses a night icon at 21:00 in winter", () => {
    const unix = Math.floor(Date.UTC(2026, 11, 31, 21, 0, 0) / 1000);
    assert.equal(weatherIdToIcon(800, { night: true }), "🌙");
    assert.equal(
      weatherIconForConditions({ weatherId: 800, unixSec: unix, tzOffset: 0, sunset: unix - 3600 }),
      "🌙"
    );
    const html = renderHourlyForecast({
      hourly: [{ dt: unix, temp: 4, feels_like: 1, pop: 0.1, rain_mm: 0, wind_speed: 4, wind_gust: 6, wind_deg: 180, weather: [{ id: 800 }] }],
      tzOffset: 0,
      units: "metric",
      expanded: true,
      sunset: unix - 1800,
    });
    assert.match(html, /3-hourly/);
    assert.match(html, /31 Dec/);
    assert.match(html, /mph/);
    assert.match(html, /data-lucide="moon"/);
    assert.match(html, /Clear night/);
    assert.doesNotMatch(html, /🌙/);
  });

  it("explains rain chance separately from intensity", () => {
    assert.match(
      rainChanceVsAmount({ probability: 100, rainfallMm: 0.6, intensityLabel: "Light rain" }),
      /likely light rain/
    );
    assert.match(
      rainChanceVsAmount({ probability: 55, rainfallMm: 0.1, intensityLabel: "Drizzle" }),
      /55% chance of rain/
    );
  });

  it("deduplicates Why this score bullets", () => {
    const html = renderScoreExplanationBody({
      score: 5,
      factors: [{ text: "Heavy rain — likely unplayable", impact: -40 }],
      verdict: { reasons: ["Heavy rain — likely unplayable"] },
    });
    assert.equal(html.split("Heavy rain — likely unplayable").length - 1, 1);
  });

  it("keeps Shot Caddie explanation aligned with the selected Cross setting", () => {
    const line = formatWindLine(
      { windKnown: true, windCardinal: "N", windMph: 18, windArrow: "↓" },
      { windOnShot: "cross", compassActive: true, relativeArrow: "↑", relativeLabel: "Headwind", shotBearing: 180 }
    );
    assert.match(line, /Crosswind/);
    assert.doesNotMatch(line, /Headwind/);
  });

  it("builds a share card with date, verdict, reason, and local time", () => {
    const copy = shareCardCopy({
      courseName: "Southampton City Golf Course",
      dateKey: "2027-01-01",
      teeTime: "09:30",
      score: 5,
      verdict: "AVOID",
      reason: "Heavy rain — likely unplayable",
      bestWindow: "11:00–12:00",
      bestScore: 28,
    });
    assert.match(copy.dateLabel, /1 Jan 2027/);
    assert.equal(copy.verdict, "AVOID");
    assert.match(copy.reason, /Heavy rain/);
    assert.match(copy.timeNote, /course local time/);
    assert.match(copy.bestWindow, /Best score today 28/);
    assert.equal(copy.scoreCaption, "Your tee time");
  });

  it("lists clothing advice as a findable section source", () => {
    const items = clothingAdvice({ metrics: { totalPrecipMm: 4, avgTemp: 6, effectiveWind: 22 } });
    assert.ok(items.some((item) => /Waterproof/i.test(item)));
    assert.ok(items.some((item) => /layers/i.test(item)));
  });
});

describe("search relevance", () => {
  it("does not return Northampton for Southampton, and still finds Boundary Lakes", () => {
    const service = gbService();
    const southampton = service.search("Southampton");
    assert.equal(
      southampton.some((course) => /northampton/i.test(`${course.name} ${course.city || ""} ${course.state || ""}`)),
      false
    );
    assert.ok(southampton.some((course) => course.name === "Southampton City Golf Course"));
    for (const query of ["Boundary Lakes", "Boundary", "Southampton"]) {
      assert.ok(
        service.search(query).some((course) => course.name === "Boundary Lakes Golf Course"),
        query
      );
    }
  });
});

describe("trust surfaces", () => {
  it("links YouTube and the confirmed Facebook profile", () => {
    assert.equal(YOUTUBE_URL, "https://www.youtube.com/@FairwayWeatherGolf");
    const footer = renderSiteFooter();
    assert.match(footer, /YouTube/);
    assert.match(footer, /href="https:\/\/www\.facebook\.com\/profile\.php\?id=61585883405833"/);
    assert.match(footer, />Facebook</);
    assert.match(footer, /rel="noopener"/);
    assert.doesNotMatch(footer, /TODO: Facebook/);
  });

  it("keeps alert interest on-device and names Brian Dube as operator", () => {
    const privacy = readFileSync(new URL("../../privacy/index.html", import.meta.url), "utf8");
    assert.match(privacy, /stored only\s+in the browser on this device/);
    assert.match(privacy, /It is not sent to FairwayWeather/);
    assert.match(privacy, /No email address\s+is collected/);
    assert.match(privacy, /Clearing site data removes it/);
    assert.match(privacy, /Brian Dube, Swindon, UK/);
    assert.doesNotMatch(privacy, /GodsChild/);
    const terms = readFileSync(new URL("../../terms/index.html", import.meta.url), "utf8");
    assert.match(terms, /Brian Dube, Swindon, UK/);
    const about = readFileSync(new URL("../../about/index.html", import.meta.url), "utf8");
    assert.match(about, /facebook\.com\/profile\.php\?id=61585883405833/);
    assert.match(about, /youtube\.com\/@FairwayWeatherGolf/);
  });

  it("replaces mock radar with a live external radar link", () => {
    const html = renderRadarPanel();
    assert.match(html, /not live/);
    assert.match(html, /metoffice\.gov\.uk/);
    assert.doesNotMatch(html, /mock layers/);
  });
});
