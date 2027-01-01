import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CourseService } from "../course-service.js?v=20270101-affiliate-1";
import { applyCustomCourses } from "../course-custom.js?v=20270101-affiliate-1";

describe("course search fallback", () => {
  it("searches the local dataset when Fuse is unavailable", () => {
    const service = new CourseService({ maxResults: 3, defaultCountry: "gb" });
    service.currentFuse = null;
    service.currentDocs = [
      { idx: 0, name: "Shrivenham Park Golf Club", region: "Swindon", lat: 51.6, lon: -1.7 },
      { idx: 1, name: "The Wiltshire Golf Club", region: "Swindon", lat: 51.5, lon: -1.8 },
      { idx: 2, name: "Oxford Golf Club", region: "Oxford", lat: 51.7, lon: -1.2 },
    ];

    const results = service.search("Shrivenham");
    assert.equal(results.length, 1);
    assert.equal(results[0].name, "Shrivenham Park Golf Club");
  });

  it("matches regions and honours the result limit", () => {
    const service = new CourseService({ maxResults: 1, defaultCountry: "gb" });
    service.currentFuse = null;
    service.currentDocs = [
      { idx: 0, name: "Shrivenham Park Golf Club", region: "Swindon", lat: 51.6, lon: -1.7 },
      { idx: 1, name: "The Wiltshire Golf Club", region: "Swindon", lat: 51.5, lon: -1.8 },
    ];

    assert.equal(service.search("Swindon").length, 1);
  });

  it("finds a course by dataset id and ignores unknown ids", () => {
    const service = new CourseService({ defaultCountry: "gb" });
    service.currentDocs = [
      { idx: 12, name: "Aberfeldy Golf Club", region: "Aberfeldy", lat: 56.62, lon: -3.86 },
    ];
    const found = service.findById("static-12");
    assert.equal(found.name, "Aberfeldy Golf Club");
    assert.equal(found.id, "static-12");
    assert.equal(service.findById("static-999999"), null);
    assert.equal(service.findById(""), null);
  });
});

describe("Boundary Lakes custom override", () => {
  const gb = JSON.parse(readFileSync(new URL("../../data/courses/gb.json", import.meta.url), "utf8"));
  const custom = JSON.parse(readFileSync(new URL("../../data/courses/custom.json", import.meta.url), "utf8"));
  const merged = applyCustomCourses(gb, custom, { country: "gb" });

  function serviceFromMerged() {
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

  it("replaces the former Ageas Bowl record instead of duplicating the venue", () => {
    const ageas = gb.filter((row) => row[0] === "The Ageas Bowl County Golf Club");
    const boundary = merged.rows.filter((row) => row[0] === "Boundary Lakes Golf Course");
    assert.equal(ageas.length, 1);
    assert.equal(boundary.length, 1);
    assert.equal(merged.rows.length, gb.length);
    assert.equal(
      merged.rows.some((row) => row[0] === "The Ageas Bowl County Golf Club"),
      false,
    );
  });

  it("is searchable by Boundary Lakes, Boundary, Southampton, and Ageas Bowl", () => {
    const service = serviceFromMerged();
    for (const query of ["Boundary Lakes", "Boundary", "Southampton", "Ageas Bowl"]) {
      const results = service.search(query);
      const match = results.find((course) => course.name === "Boundary Lakes Golf Course");
      assert.ok(match, `expected ${query} to find Boundary Lakes Golf Course`);
      assert.equal(match.lat, 50.924505);
      assert.equal(match.lon, -1.320438);
    }
  });

  it("does not replace a nearby venue when a custom course has no replaceName", () => {
    const nearby = applyCustomCourses(
      [["Nearby Practice Course", 50.922, -1.32, "Southampton"]],
      [
        {
          country: "gb",
          name: "Boundary Lakes Golf Course",
          lat: 50.924505,
          lon: -1.320438,
          region: "West End, Southampton",
        },
      ],
      { country: "gb" },
    );
    assert.equal(nearby.rows.length, 2);
    assert.equal(nearby.rows[0][0], "Nearby Practice Course");
    assert.equal(nearby.rows[1][0], "Boundary Lakes Golf Course");
  });

  it("retries custom.json after a failed load instead of caching an empty override list", async () => {
    const service = new CourseService({ defaultCountry: "gb", datasetBasePath: "/data/courses" });
    let attempts = 0;
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => {
      attempts += 1;
      if (attempts === 1) return { ok: false, json: async () => [] };
      return {
        ok: true,
        json: async () => [{ country: "gb", name: "Boundary Lakes Golf Course", lat: 50.924505, lon: -1.320438 }],
      };
    };
    try {
      assert.deepEqual(await service.loadCustomCourses(), []);
      const loaded = await service.loadCustomCourses();
      assert.equal(attempts, 2);
      assert.equal(loaded[0].name, "Boundary Lakes Golf Course");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
