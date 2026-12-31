import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { renderMoreMenu } from "../../dev/js/components/MoreMenu.js?v=20261231-cache-fix-1";
import {
  FACEBOOK_URL,
  INSTAGRAM_URL,
  YOUTUBE_URL,
  renderSiteFooter,
} from "../../dev/js/components/SiteFooter.js?v=20261231-cache-fix-1";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");

const INSTAGRAM = "https://www.instagram.com/fairwayweather.golf";
const YOUTUBE = "https://www.youtube.com/@FairwayWeatherGolf";
const FACEBOOK = "https://www.facebook.com/profile.php?id=61585883405833";
const WRONG_FACEBOOK_ID = ["61592207", "599567"].join("");
const WRONG_YOUTUBE_HANDLE = ["FairwayWeather", "golf"].join("-");

const SHELLS_WITH_FOOTER_LINKS = [
  "index.html",
  "courses/index.html",
  "forecast/index.html",
  "rounds/index.html",
  "caddie/index.html",
];

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".git") continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, files);
    else files.push(path);
  }
  return files;
}

function assertExactSocialHrefs(html, label) {
  assert.match(html, new RegExp(`href="${INSTAGRAM}"`), `${label} Instagram`);
  assert.match(html, new RegExp(`href="${YOUTUBE}"`), `${label} YouTube`);
  assert.match(html, new RegExp(`href="${FACEBOOK.replace("?", "\\?")}"`), `${label} Facebook`);
  assert.doesNotMatch(html, /instagram\.com\/fairwayweather\.golf\//, `${label} Instagram trailing slash`);
}

describe("social URLs", () => {
  it("defines the three public profile URLs exactly", () => {
    assert.equal(INSTAGRAM_URL, INSTAGRAM);
    assert.equal(YOUTUBE_URL, YOUTUBE);
    assert.equal(FACEBOOK_URL, FACEBOOK);
  });

  it("renders those exact URLs in the site footer", () => {
    assertExactSocialHrefs(renderSiteFooter(), "footer");
  });

  it("renders those exact URLs in the More menu", () => {
    const app = read("dev/js/app.js");
    assert.match(app, /href: INSTAGRAM_URL/);
    assert.match(app, /href: YOUTUBE_URL/);
    assert.match(app, /href: FACEBOOK_URL/);
    const html = renderMoreMenu([
      { href: INSTAGRAM_URL, label: "Instagram", external: true, rel: "noopener" },
      { href: YOUTUBE_URL, label: "YouTube", external: true, rel: "noopener" },
      { href: FACEBOOK_URL, label: "Facebook", external: true, rel: "noopener" },
    ]);
    assertExactSocialHrefs(html, "More menu");
  });

  it("uses those exact URLs on the About page and static footer shells", () => {
    assertExactSocialHrefs(read("about/index.html"), "About");
    for (const rel of SHELLS_WITH_FOOTER_LINKS) {
      assertExactSocialHrefs(read(rel), rel);
    }
  });

  it("does not contain the wrong Facebook id or YouTube handle anywhere in the repo", () => {
    const hits = [];
    for (const file of walk(new URL(".", root).pathname)) {
      const text = readFileSync(file, "utf8");
      if (text.includes(WRONG_FACEBOOK_ID) || text.includes(WRONG_YOUTUBE_HANDLE)) {
        hits.push(file);
      }
    }
    assert.deepEqual(hits, []);
  });
});
