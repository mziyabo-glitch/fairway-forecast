import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { renderCourseHeader } from "../../dev/js/components/CourseHeader.js?v=20261231-analytics-2";

describe("mobile course header", () => {
  it("gives Share, Change, and More accessible names", () => {
    const html = renderCourseHeader(
      { id: "static-1", name: "Royal Wimbledon Golf Club Championship Course", location: "London" },
      { onChange: true, showMore: true }
    );
    assert.match(html, /aria-label="Share Royal Wimbledon Golf Club Championship Course"/);
    assert.match(html, /aria-label="Change course"/);
    assert.match(html, /Change course/);
    assert.match(html, /aria-label="More"/);
    assert.match(html, /Royal Wimbledon Golf Club Championship Course/);
  });
});
