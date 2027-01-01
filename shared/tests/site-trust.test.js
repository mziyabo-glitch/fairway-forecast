import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderMoreMenu } from "../../dev/js/components/MoreMenu.js?v=20270101-affiliate-1";
import { CONTACT_EMAIL, CONTACT_MAILTO, INSTAGRAM_URL, YOUTUBE_URL, renderSiteFooter } from "../../dev/js/components/SiteFooter.js?v=20270101-affiliate-1";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");

describe("Instagram trust link", () => {
  it("points at the public Instagram profile", () => {
    assert.equal(INSTAGRAM_URL, "https://www.instagram.com/fairwayweather.golf");
  });

  it("renders the footer Instagram link with a new tab and noopener", () => {
    const html = renderSiteFooter();
    assert.match(html, /Follow @fairwayweather\.golf on Instagram/);
    assert.match(html, /href="https:\/\/www\.instagram\.com\/fairwayweather\.golf"/);
    assert.equal(YOUTUBE_URL, "https://www.youtube.com/@FairwayWeatherGolf");
    assert.match(html, /href="https:\/\/www\.youtube\.com\/@FairwayWeatherGolf"/);
    assert.match(html, /href="https:\/\/www\.facebook\.com\/profile\.php\?id=61585883405833"/);
    assert.match(html, />Facebook</);
    assert.match(html, /target="_blank"/);
    assert.match(html, /rel="noopener"/);
  });

  it("renders More menu links as anchors", () => {
    const html = renderMoreMenu([
      {
        href: INSTAGRAM_URL,
        label: "Follow @fairwayweather.golf on Instagram",
        hint: "Opens Instagram in a new tab",
        external: true,
        rel: "noopener",
      },
    ]);
    assert.match(html, /<a class="fw-more-item"/);
    assert.match(html, /rel="noopener"/);
    assert.doesNotMatch(html, /data-more-tab/);
  });

  it("keeps the Instagram link in the production app shell and More menu", () => {
    assert.match(read("dev/js/components/AppShell.js"), /renderSiteFooter/);
    assert.match(read("dev/js/app.js"), /fairwayweather\.golf/);
  });
});

describe("Contact us link", () => {
  it("uses the live hello@ address", () => {
    assert.equal(CONTACT_EMAIL, "hello@fairwayweather.com");
    assert.equal(CONTACT_MAILTO, "mailto:hello@fairwayweather.com");
  });

  it("shows Contact us in the footer", () => {
    const html = renderSiteFooter();
    assert.match(html, />Contact us</);
    assert.match(html, /href="mailto:hello@fairwayweather.com"/);
  });

  it("adds Contact us to the More menu", () => {
    assert.match(read("dev/js/app.js"), /Contact us/);
    assert.match(read("dev/js/app.js"), /mailto:hello@fairwayweather.com|CONTACT_MAILTO/);
  });
});

describe("About page", () => {
  it("explains the product, score copy, sources, and operator", () => {
    const html = read("about/index.html");
    assert.match(html, /Brian Dube, Swindon, UK/);
    assert.doesNotMatch(html, /GodsChild/);
    assert.match(html, /hello@fairwayweather.com/);
    assert.match(html, /rain, wind, and temperature during your round/);
    assert.match(html, /90\+ Excellent/);
    assert.match(html, /openweather/);
    assert.match(html, /Open-Meteo/);
    assert.match(html, /OpenStreetMap/);
    assert.match(html, /Cloudflare Web\s+Analytics/);
  });

  it("links About from the footer and More menu", () => {
    assert.match(renderSiteFooter(), /href="\/about\/"/);
    assert.match(read("dev/js/app.js"), /\/about\//);
  });
});

describe("Privacy and terms", () => {
  it("covers device storage, location, weather services, and paid links", () => {
    const html = read("privacy/index.html");
    assert.match(html, /local storage/);
    assert.match(html, /Favourites, recent courses/);
    assert.match(html, /Courses near me/);
    assert.match(html, /OpenWeather/);
    assert.match(html, /Open-Meteo/);
    assert.match(html, /paid link or\s+sponsored/);
    assert.match(html, /UK GDPR/);
    assert.match(html, /hello@fairwayweather.com/);
    assert.doesNotMatch(html, /Golf Society Hub/);
    assert.doesNotMatch(html, /support@fairwayweather.com/);
  });

  it("adds a terms page and links both from the footer and More menu", () => {
    const terms = read("terms/index.html");
    assert.match(terms, /Terms of use/);
    assert.match(terms, /Playability Score/);
    const footer = renderSiteFooter();
    assert.match(footer, /href="\/privacy\/"/);
    assert.match(footer, /href="\/terms\/"/);
    assert.match(read("dev/js/app.js"), /\/privacy\//);
    assert.match(read("dev/js/app.js"), /\/terms\//);
  });
});

describe("link previews", () => {
  it("uses a 1200x630 share image on the homepage and main shells", () => {
    for (const path of ["index.html", "forecast/index.html", "about/index.html", "privacy/index.html", "terms/index.html"]) {
      const html = read(path);
      assert.match(html, /icons\/og-image\.png/);
      assert.match(html, /og:image:width" content="1200"/);
      assert.match(html, /og:image:height" content="630"/);
      assert.match(html, /twitter:card" content="summary_large_image"/);
      assert.match(html, /apple-touch-icon/);
    }
  });
});




