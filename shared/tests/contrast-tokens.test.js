import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const tokens = readFileSync(new URL("../../dev/css/tokens.css", import.meta.url), "utf8");

function lin(c) {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

function lum(hex) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrast(a, b) {
  const L1 = lum(a);
  const L2 = lum(b);
  const lighter = Math.max(L1, L2);
  const darker = Math.min(L1, L2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe("Augusta Clubhouse contrast tokens", () => {
  it("keeps the exact palette values", () => {
    assert.match(tokens, /--clubhouse: #0B2E24/);
    assert.match(tokens, /--fairway: #1E5B47/);
    assert.match(tokens, /--brass: #C6A15B/);
    assert.match(tokens, /--cream: #F4EFE6/);
  });

  it("meets WCAG AA for body, captions, and verdict text on cream", () => {
    const cream = "#F4EFE6";
    const pairs = [
      ["#071A14", cream],
      ["#2C463E", cream],
      ["#355048", cream],
      ["#0B2E24", cream],
      ["#1E5B47", cream],
      ["#4F5E16", cream],
      ["#7A4E00", cream],
      ["#8A4B12", cream],
      ["#8E2F28", cream],
      ["#F4EFE6", "#0B2E24"],
      ["#D9CBB0", "#0B2E24"],
      ["#C6A15B", "#0B2E24"],
    ];
    for (const [fg, bg] of pairs) {
      assert.ok(contrast(fg, bg) >= 4.5, `${fg} on ${bg} is ${contrast(fg, bg).toFixed(2)}`);
    }
  });

  it("does not use brass as a body-text colour on cream", () => {
    assert.ok(contrast("#C6A15B", "#F4EFE6") < 4.5);
    assert.match(tokens, /--accent-premium: var\(--fairway\)/);
  });
});
