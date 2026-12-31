// Cloudflare Web Analytics loader for fairwayweather.com.
// Token is the public site token for the fairwayweather.com Web Analytics site
// (Cloudflare dashboard > Web Analytics > fairwayweather.com). Never use an API key.
//
// This file is the only beacon source for the custom domain. Keep that site on
// "Enable with JS Snippet installation". Even then, the zone may still inject a
// beacon that sets data-cf-beacon.version; that makes beacon.min.js POST to the
// page's own /cdn-cgi/rum, which GitHub Pages does not serve (404). We strip any
// injected beacon and force send.to cloudflareinsights.com so visits are recorded.
// Do not use the pages.dev site token on www: that host is rejected for that site.
(function (root) {
  const CF_WEB_ANALYTICS_TOKEN = "ff6b1058ad0a4e808cf1853bbb80d0f6";
  const PRODUCTION_HOSTS = ["www.fairwayweather.com", "fairwayweather.com"];
  const BEACON_SRC = "https://static.cloudflareinsights.com/beacon.min.js";
  const RUM_ENDPOINT = "https://cloudflareinsights.com/cdn-cgi/rum";
  const ANY_BEACON_SELECTOR =
    'script[data-cf-beacon], script[src*="static.cloudflareinsights.com/beacon"]';

  function dntEnabled(nav, win) {
    const values = [
      nav && nav.doNotTrack,
      win && win.doNotTrack,
      nav && nav.msDoNotTrack,
    ];
    return values.some((value) => value === "1");
  }

  function gpcEnabled(nav) {
    return Boolean(nav && nav.globalPrivacyControl === true);
  }

  function privacyBlocksAnalytics(nav, win) {
    return dntEnabled(nav, win) || gpcEnabled(nav);
  }

  function isProductionHost(hostname) {
    return PRODUCTION_HOSTS.includes(String(hostname || ""));
  }

  function beaconConfig() {
    return {
      token: CF_WEB_ANALYTICS_TOKEN,
      spa: true,
      send: { to: RUM_ENDPOINT },
    };
  }

  // Classic defer scripts run before module scripts, so this can remove the
  // zone-injected module beacon before it initialises.
  function removeInjectedBeacons(doc, win = root) {
    if (!doc || typeof doc.querySelectorAll !== "function") return 0;
    const found = [...doc.querySelectorAll(ANY_BEACON_SELECTOR)];
    for (const script of found) {
      script.remove();
    }
    try {
      if (win && win.__cfBeacon) delete win.__cfBeacon;
    } catch {
      /* ignore */
    }
    return found.length;
  }

  function shouldLoadWebAnalytics(env = {}) {
    const nav = env.navigator;
    const win = env.window;
    const hostname = env.hostname;
    if (!isProductionHost(hostname)) return false;
    if (privacyBlocksAnalytics(nav, win)) return false;
    return Boolean(CF_WEB_ANALYTICS_TOKEN) && CF_WEB_ANALYTICS_TOKEN !== "[[CF_WEB_ANALYTICS_TOKEN]]";
  }

  function loadWebAnalytics(doc, env = {}) {
    if (!doc || !shouldLoadWebAnalytics({ ...env, document: doc })) return false;
    removeInjectedBeacons(doc, env.window || root);
    const script = doc.createElement("script");
    script.type = "module";
    script.src = BEACON_SRC;
    script.setAttribute("data-cf-beacon", JSON.stringify(beaconConfig()));
    const parent = doc.head || doc.documentElement;
    parent.appendChild(script);
    return true;
  }

  // The app rewrites its URL while booting (/?utm_source=x -> /, /forecast/ -> /forecast).
  // A beacon that is already running reports that as an in-app navigation referred by our
  // own site, and never sends the real page load with its external referrer. Starting it
  // after the load event keeps the first report accurate; later tab changes still count.
  function scheduleWebAnalytics(doc, win, env = {}) {
    if (!doc || !shouldLoadWebAnalytics({ ...env, document: doc })) {
      if (doc && privacyBlocksAnalytics(env.navigator, win)) {
        removeInjectedBeacons(doc, win);
      }
      return false;
    }
    removeInjectedBeacons(doc, win);
    if (doc.readyState === "complete") return loadWebAnalytics(doc, env);
    win.addEventListener("load", () => loadWebAnalytics(doc, env), { once: true });
    return true;
  }

  root.FairwayWebAnalytics = {
    CF_WEB_ANALYTICS_TOKEN,
    PRODUCTION_HOSTS,
    BEACON_SRC,
    RUM_ENDPOINT,
    ANY_BEACON_SELECTOR,
    dntEnabled,
    gpcEnabled,
    privacyBlocksAnalytics,
    isProductionHost,
    beaconConfig,
    removeInjectedBeacons,
    shouldLoadWebAnalytics,
    loadWebAnalytics,
    scheduleWebAnalytics,
  };

  if (typeof document !== "undefined" && typeof location !== "undefined") {
    scheduleWebAnalytics(document, root, {
      hostname: location.hostname,
      navigator: typeof navigator !== "undefined" ? navigator : undefined,
      window: root,
    });
  }
})(typeof window !== "undefined" ? window : globalThis);
