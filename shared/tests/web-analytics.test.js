import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const trafficSource = readFileSync(join(root, "traffic.js"), "utf8");

function loadAnalyticsApi() {
  const context = {};
  context.window = context;
  context.globalThis = context;
  vm.runInNewContext(trafficSource, context);
  return context.FairwayWebAnalytics;
}

function walkHtml(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const stat = statSync(path);
    if (stat.isDirectory()) {
      if (name === "dev" || name === "archive" || name === "node_modules" || name === ".git") continue;
      walkHtml(path, files);
    } else if (name.endsWith(".html")) {
      files.push(path);
    }
  }
  return files;
}

describe("Cloudflare Web Analytics privacy decision", () => {
  const api = loadAnalyticsApi();

  it("loads for a normal visitor with DNT and GPC off", () => {
    assert.equal(
      api.shouldLoadWebAnalytics({
        hostname: "www.fairwayweather.com",
        navigator: { doNotTrack: "0", globalPrivacyControl: false },
        window: { doNotTrack: "0" },
      }),
      true
    );
  });

  it("does not load when navigator.doNotTrack is 1", () => {
    assert.equal(api.privacyBlocksAnalytics({ doNotTrack: "1" }, {}), true);
    assert.equal(
      api.shouldLoadWebAnalytics({
        hostname: "www.fairwayweather.com",
        navigator: { doNotTrack: "1" },
        window: {},
      }),
      false
    );
  });

  it("does not load when window.doNotTrack or navigator.msDoNotTrack is 1", () => {
    assert.equal(api.privacyBlocksAnalytics({}, { doNotTrack: "1" }), true);
    assert.equal(api.privacyBlocksAnalytics({ msDoNotTrack: "1" }, {}), true);
  });

  it("does not load when Global Privacy Control is true", () => {
    assert.equal(api.privacyBlocksAnalytics({ globalPrivacyControl: true }, {}), true);
    assert.equal(
      api.shouldLoadWebAnalytics({
        hostname: "fairwayweather.com",
        navigator: { globalPrivacyControl: true },
        window: {},
      }),
      false
    );
  });

  it("treats unspecified, null, and undefined DNT/GPC values as off", () => {
    for (const value of ["unspecified", null, undefined]) {
      assert.equal(
        api.privacyBlocksAnalytics(
          { doNotTrack: value, msDoNotTrack: value, globalPrivacyControl: value },
          { doNotTrack: value }
        ),
        false,
        `expected ${String(value)} not to block analytics`
      );
      assert.equal(
        api.shouldLoadWebAnalytics({
          hostname: "www.fairwayweather.com",
          navigator: { doNotTrack: value, globalPrivacyControl: value },
          window: { doNotTrack: value },
        }),
        true,
        `expected ${String(value)} to allow analytics`
      );
    }
  });

  it("uses the fairwayweather.com site token, not the Pages token", () => {
    assert.match(api.CF_WEB_ANALYTICS_TOKEN, /^[a-f0-9]{32}$/);
    assert.notEqual(api.CF_WEB_ANALYTICS_TOKEN, "[[CF_WEB_ANALYTICS_TOKEN]]");
    assert.match(trafficSource, /fairwayweather\.com Web Analytics site/);
    assert.match(trafficSource, /spa:\s*true/);
    assert.match(trafficSource, /static\.cloudflareinsights\.com\/beacon\.min\.js/);
  });
});

describe("Cloudflare Web Analytics beacon loader on public pages", () => {
  it("includes the beacon loader on every public HTML page", () => {
    const pages = walkHtml(root).filter((path) => relative(root, path) !== "404.html");
    assert.ok(pages.length >= 15, "expected the public HTML pages to be present");
    for (const path of pages) {
      const html = readFileSync(path, "utf8");
      assert.match(
        html,
        /<script[^>]*src=["']\/traffic\.js["'][^>]*>/,
        `${relative(root, path)} is missing /traffic.js`
      );
    }
  });
});
