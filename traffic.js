// Cloudflare Web Analytics loader for fairwayweather.com.
// Token is the public site token for the fairwayweather.com Web Analytics site
// (Cloudflare dashboard > Web Analytics > fairwayweather.com). Never use an API key.
//
// This file is the only beacon source for the custom domain. That site must stay on
// "Enable with JS Snippet installation": automatic setup injects the beacon at the edge
// for every visitor, which would ignore the DNT/GPC promise on /privacy/.
(function (root) {
  const CF_WEB_ANALYTICS_TOKEN = "ff6b1058ad0a4e808cf1853bbb80d0f6";
  const PRODUCTION_HOSTS = ["www.fairwayweather.com", "fairwayweather.com"];
  const BEACON_SRC = "https://static.cloudflareinsights.com/beacon.min.js";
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

  function shouldLoadWebAnalytics(env = {}) {
    const nav = env.navigator;
    const win = env.window;
    const hostname = env.hostname;
    const doc = env.document;
    if (!isProductionHost(hostname)) return false;
    if (privacyBlocksAnalytics(nav, win)) return false;
    if (doc && typeof doc.querySelector === "function" && doc.querySelector(ANY_BEACON_SELECTOR)) {
      return false;
    }
    return Boolean(CF_WEB_ANALYTICS_TOKEN) && CF_WEB_ANALYTICS_TOKEN !== "[[CF_WEB_ANALYTICS_TOKEN]]";
  }

  function loadWebAnalytics(doc, env = {}) {
    if (!doc || !shouldLoadWebAnalytics({ ...env, document: doc })) return false;
    const script = doc.createElement("script");
    script.type = "module";
    script.src = BEACON_SRC;
    script.setAttribute(
      "data-cf-beacon",
      JSON.stringify({ token: CF_WEB_ANALYTICS_TOKEN, spa: true })
    );
    const parent = doc.head || doc.documentElement;
    parent.appendChild(script);
    return true;
  }

  // The app rewrites its URL while booting (/?utm_source=x -> /, /forecast/ -> /forecast).
  // A beacon that is already running reports that as an in-app navigation referred by our
  // own site, and never sends the real page load with its external referrer. Starting it
  // after the load event keeps the first report accurate; later tab changes still count.
  function scheduleWebAnalytics(doc, win, env = {}) {
    if (!doc || !shouldLoadWebAnalytics({ ...env, document: doc })) return false;
    if (doc.readyState === "complete") return loadWebAnalytics(doc, env);
    win.addEventListener("load", () => loadWebAnalytics(doc, env), { once: true });
    return true;
  }

  root.FairwayWebAnalytics = {
    CF_WEB_ANALYTICS_TOKEN,
    PRODUCTION_HOSTS,
    dntEnabled,
    gpcEnabled,
    privacyBlocksAnalytics,
    isProductionHost,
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
