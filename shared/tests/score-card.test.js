import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { wrapText } from "../score-card.js";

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
