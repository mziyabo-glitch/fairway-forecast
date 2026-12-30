// Cloudflare Web Analytics loader for fairwayweather.com.
// Token is the public site token for the fairwayweather.com Web Analytics site
// (Cloudflare dashboard > Web Analytics > fairwayweather.com). Never use an API key.
(function (root) {
  const CF_WEB_ANALYTICS_TOKEN = "ff6b1058ad0a4e808cf1853bbb80d0f6";
  const PRODUCTION_HOSTS = ["www.fairwayweather.com", "fairwayweather.com"];
  const BEACON_SRC = "https://static.cloudflareinsights.com/beacon.min.js";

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
    if (doc && typeof doc.querySelector === "function" && doc.querySelector("script[data-cf-beacon]")) {
      return false;
    }
    return Boolean(CF_WEB_ANALYTICS_TOKEN) && CF_WEB_ANALYTICS_TOKEN !== "[[CF_WEB_ANALYTICS_TOKEN]]";
  }

  function loadWebAnalytics(doc, env = {}) {
    if (!doc || !shouldLoadWebAnalytics({ ...env, document: doc })) return false;
    const script = doc.createElement("script");
    script.type = "module";
    script.src = BEACON_SRC;
    script.defer = true;
    script.async = true;
    script.setAttribute(
      "data-cf-beacon",
      JSON.stringify({ token: CF_WEB_ANALYTICS_TOKEN, spa: true })
    );
    const parent = doc.head || doc.documentElement;
    parent.appendChild(script);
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
  };

  if (typeof document !== "undefined" && typeof location !== "undefined") {
    loadWebAnalytics(document, {
      hostname: location.hostname,
      navigator: typeof navigator !== "undefined" ? navigator : undefined,
      window: root,
    });
  }
})(typeof window !== "undefined" ? window : globalThis);
