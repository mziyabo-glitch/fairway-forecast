// Optional Cloudflare Web Analytics public beacon token. Never use an API key.
(() => {
  const token = "820c0504d601427b8141102d6ba83c90";
  if (!/^[a-f0-9]{32}$/i.test(token) || !["www.fairwayweather.com", "fairwayweather.com"].includes(location.hostname)) return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === "1" || document.querySelector("script[data-cf-beacon]")) return;
  const script = document.createElement("script");
  script.src = "https://static.cloudflareinsights.com/beacon.min.js";
  script.defer = true;
  script.dataset.cfBeacon = JSON.stringify({ token, spa: true });
  document.head.appendChild(script);
})();
