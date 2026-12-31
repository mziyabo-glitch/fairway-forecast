import { readdirSync, readFileSync, statSync } from "node:fs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";

const root = new URL("../../", import.meta.url);
const html = readFileSync(new URL("index.html", root), "utf8");
const version = html.match(/<meta name="fw-asset-version" content="([^"]+)" \/>/)?.[1];

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (name !== "tests") walk(path, files);
    } else if (name.endsWith(".js")) {
      files.push(path);
    }
  }
  return files;
}

describe("asset version cache busting", () => {
  it("uses one current version on every first-party module import", () => {
    assert.ok(version, "asset version missing");
    const files = [
      ...walk(new URL("dev/js", root).pathname),
      ...walk(new URL("shared", root).pathname),
    ];
    const missing = [];
    const importRe = /(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g;
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      for (const match of text.matchAll(importRe)) {
        const spec = match[1];
        if (!spec.includes(".js")) continue;
        if (!spec.includes(`?v=${version}`)) missing.push(`${file}: ${spec}`);
      }
    }
    assert.deepEqual(missing, []);
  });

  it("versions the shell scripts and course data requests", () => {
    assert.match(html, new RegExp(`app\\.js\\?v=${version}`));
    assert.match(html, new RegExp(`asset-reload\\.js\\?v=${version}`));
    const courseService = readFileSync(new URL("shared/course-service.js", root), "utf8");
    assert.match(courseService, /custom\.json/);
    assert.match(courseService, /fw-asset-version/);
    assert.match(courseService, /\?v=/);
  });
});
