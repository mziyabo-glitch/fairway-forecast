import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { scoreCardHeader, scoreCardLayout, wrapText } from "../score-card.js?v=20261231-analytics-2";

describe("score card text wrap", () => {
  const measure = (value) => value.length * 10;

  it("wraps a long course name onto more than one line", () => {
    const lines = wrapText(
      "Royal Wimbledon Golf Club Championship Course",
      180,
      measure
    );
    assert.ok(lines.length > 1);
    for (const line of lines) assert.ok(measure(line) <= 180);
  });

  it("breaks a single oversized word instead of overflowing", () => {
    const lines = wrapText("SupercalifragilisticexpialidociousGolfClub", 80, measure);
    assert.ok(lines.length > 1);
    for (const line of lines) assert.ok(measure(line) <= 80);
  });
});

describe("score card layout", () => {
  it("keeps a four-line square name clear of the score and footer", () => {
    const layout = scoreCardLayout("post", 4);
    assert.ok(layout.scoreY - layout.scoreAscent >= layout.textBottom + 16);
    assert.ok(layout.bestY > layout.scoreY);
    assert.ok(layout.bestY < layout.footerY - 40);
    assert.ok(layout.footerY + layout.footerDescent <= layout.cardBottom);
  });

  it("keeps the square course name clear of the Playability Score subtitle", () => {
    const header = scoreCardHeader("post");
    const layout = scoreCardLayout("post", 2);
    const subtitleBottom = header.subtitleY + 6;
    const nameTop = layout.nameStart - 50;
    assert.ok(nameTop >= subtitleBottom + 12, `name top ${nameTop} overlaps subtitle bottom ${subtitleBottom}`);
    assert.ok(layout.nameStep >= 64, "wrapped 64px name lines need a full line of space");
  });
});
