import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderHomeView } from "../../dev/js/views/HomeView.js?v=20261231-analytics-2";

const homepage = readFileSync(new URL("../../index.html", import.meta.url), "utf8");

describe("homepage how it works", () => {
  it("shows three steps and a sample score card for first-time visitors", () => {
    const html = renderHomeView({ course: null, coursesHtml: "<div id='search'></div>", hasFavourite: false });
    assert.match(html, /How it works/);
    assert.match(html, /Pick a course/);
    assert.match(html, /Pick a tee time/);
    assert.match(html, /Get your score/);
    assert.match(html, /Sample score card/);
    assert.match(html, /not a live forecast/);
  });

  it("shortens the section when a favourite course is already saved", () => {
    const html = renderHomeView({ course: null, coursesHtml: "", hasFavourite: true });
    assert.match(html, /is-short/);
    assert.doesNotMatch(html, /Sample score card/);
  });

  it("puts both homepage variants in the first HTML response", () => {
    assert.match(homepage, /data-home-boot/);
    assert.match(homepage, /How it works/);
    assert.match(homepage, /Sample score card/);
    assert.match(homepage, /fw-how-it-works is-short/);
    assert.match(homepage, /fw-boot-course/);
  });
});
