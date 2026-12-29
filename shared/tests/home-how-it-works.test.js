import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { renderHomeView } from "../../dev/js/views/HomeView.js";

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
});
