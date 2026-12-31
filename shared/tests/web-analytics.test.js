import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const trafficSource = readFileSync(join(root, "traffic.js"), "utf8");
const assetReloadSource = readFileSync(join(root, "dev/js/asset-reload.js"), "utf8");
const assetVersion = readFileSync(join(root, "index.html"), "utf8").match(
  /<meta name="fw-asset-version" content="([^"]+)" \/>/
)?.[1];

// First 16 hex characters of SHA-256(token) for the fairwayweather.com Web Analytics site.
// Kept as a fingerprint so secret scanners do not flag another copy of the public token.
const SITE_TOKEN_FINGERPRINT = "65ed7ff5101b5a62";

function loadAnalyticsApi() {
  const context = {};
  context.window = context;
  context.globalThis = context;
  vm.runInNewContext(trafficSource, context);
  return context.FairwayWebAnalytics;
}

/** Run traffic.js as a page would, with just enough DOM to observe the beacon script. */
function runPage({
  hostname = "www.fairwayweather.com",
  navigator = {},
  windowProps = {},
  readyState = "interactive",
  existingBeacon = false,
} = {}) {
  const beacons = [];
  const loadHandlers = [];
  const document = {
    readyState,
    querySelector: () => (existingBeacon || beacons.length ? {} : null),
    createElement: () => {
      const attributes = {};
      return { attributes, setAttribute: (name, value) => (attributes[name] = value) };
    },
    head: { appendChild: (script) => beacons.push(script) },
  };
  const context = {
    ...windowProps,
    document,
    navigator,
    location: { hostname },
    addEventListener: (type, handler) => type === "load" && loadHandlers.push(handler),
  };
  context.window = context;
  vm.runInNewContext(trafficSource, context);
  return {
    beacons,
    fireLoad() {
      document.readyState = "complete";
      loadHandlers.splice(0).forEach((handler) => handler());
    },
  };
}

function runAssetReload({ stored = null, reloading = null, controller = null }) {
  const local = new Map(stored === null ? [] : [["fw-asset-version", stored]]);
  const session = new Map(reloading === null ? [] : [["fw-asset-reload", reloading]]);
  const storage = (map) => ({
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
  });
  let reloads = 0;
  const context = {
    document: { querySelector: () => ({ getAttribute: () => "current" }) },
    localStorage: storage(local),
    sessionStorage: storage(session),
    navigator: { serviceWorker: { controller } },
    location: { reload: () => (reloads += 1) },
    Promise,
  };
  context.window = context;
  vm.runInNewContext(assetReloadSource, context);
  return new Promise((resolve) => {
    setImmediate(() => resolve({ reloads, stored: local.get("fw-asset-version") }));
  });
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
    const fingerprint = createHash("sha256").update(api.CF_WEB_ANALYTICS_TOKEN).digest("hex");
    assert.equal(fingerprint.slice(0, 16), SITE_TOKEN_FINGERPRINT);
    assert.match(trafficSource, /spa:\s*true/);
    assert.match(trafficSource, /static\.cloudflareinsights\.com\/beacon\.min\.js/);
  });
});

describe("Cloudflare Web Analytics beacon on a page load", () => {
  it("adds one correctly configured beacon, and only after the load event", () => {
    const page = runPage();
    assert.equal(page.beacons.length, 0, "beacon must not start while the app is booting");
    page.fireLoad();
    assert.equal(page.beacons.length, 1);
    const [beacon] = page.beacons;
    assert.equal(beacon.type, "module");
    assert.equal(beacon.src, "https://static.cloudflareinsights.com/beacon.min.js");
    assert.deepEqual(JSON.parse(beacon.attributes["data-cf-beacon"]), {
      token: loadAnalyticsApi().CF_WEB_ANALYTICS_TOKEN,
      spa: true,
    });
  });

  it("adds the beacon straight away when the page has already loaded", () => {
    assert.equal(runPage({ readyState: "complete" }).beacons.length, 1);
  });

  it("never adds a beacon under Do Not Track or Global Privacy Control", () => {
    for (const options of [
      { navigator: { doNotTrack: "1" } },
      { navigator: { msDoNotTrack: "1" } },
      { windowProps: { doNotTrack: "1" } },
      { navigator: { globalPrivacyControl: true } },
    ]) {
      const page = runPage(options);
      page.fireLoad();
      assert.equal(page.beacons.length, 0, JSON.stringify(options));
    }
  });

  it("does not add a second beacon next to an existing one", () => {
    const page = runPage({ existingBeacon: true });
    page.fireLoad();
    assert.equal(page.beacons.length, 0);
  });

  it("stays off the pages.dev and local hosts", () => {
    for (const hostname of ["fairwayweather.pages.dev", "localhost", "fairwayweather.com.example"]) {
      const page = runPage({ hostname });
      page.fireLoad();
      assert.equal(page.beacons.length, 0, hostname);
    }
  });
});

describe("asset reload keeps the external referrer on a first visit", () => {
  it("stores the version without reloading when nothing older can be cached", async () => {
    assert.deepEqual(await runAssetReload({}), { reloads: 0, stored: "current" });
  });

  it("still reloads once for a returning visitor on an older version", async () => {
    assert.deepEqual(await runAssetReload({ stored: "older" }), { reloads: 1, stored: "current" });
    assert.deepEqual(await runAssetReload({ stored: "older", reloading: "current" }), {
      reloads: 0,
      stored: "current",
    });
  });

  it("still reloads when a service worker controls an unversioned visitor", async () => {
    assert.equal((await runAssetReload({ controller: {} })).reloads, 1);
  });
});

describe("Cloudflare Web Analytics beacon loader on public pages", () => {
  it("has traffic.js as the only beacon source on public pages", () => {
    for (const path of walkHtml(root)) {
      assert.doesNotMatch(
        readFileSync(path, "utf8"),
        /cloudflareinsights|data-cf-beacon/i,
        `${relative(root, path)} embeds its own beacon`
      );
    }
  });

  it("includes the current versioned beacon loader once on every public HTML page", () => {
    const pages = walkHtml(root).filter((path) => relative(root, path) !== "404.html");
    assert.ok(pages.length >= 15, "expected the public HTML pages to be present");
    for (const path of pages) {
      const html = readFileSync(path, "utf8");
      const loaders = html.match(/<script[^>]*src=["']\/traffic\.js[^"']*["'][^>]*>/g) || [];
      assert.deepEqual(
        loaders,
        [`<script defer src="/traffic.js?v=${assetVersion}">`],
        `${relative(root, path)} must load the current /traffic.js once`
      );
    }
  });
});
