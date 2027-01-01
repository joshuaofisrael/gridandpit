import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import path from "node:path";
import legalGate from "../src/_data/legalGate.js";
import dashboard from "../src/_data/dashboard.js";
import { imageFilesReady, isPhotorealRaceImage } from "../lib/article-images.js";
import { validateDashboard } from "../lib/dashboard.js";

test("legal gate defaults hold F1 copied outputs and photoreal race imagery", () => {
  assert.equal(legalGate.f1CopiedOutputs, true);
  assert.equal(legalGate.photorealRaceImagery, true);
  assert.equal(dashboard.held, true);
  assert.deepEqual(dashboard.figures, []);
  assert.equal(validateDashboard(dashboard).ok, true);
});

test("photoreal race keys are listed and withheld while the hold is on", () => {
  const keys = JSON.parse(fs.readFileSync("_legal_hold/photoreal-image-keys.json", "utf8"));
  assert.ok(keys.length > 50);
  const sample = keys[0];
  assert.equal(isPhotorealRaceImage(sample), true);
  assert.equal(imageFilesReady(sample), false);
});

test("archived pre-hold classification posts exist for reversible restore", () => {
  const dir = "_legal_hold/posts";
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".md"));
  assert.ok(files.includes("2026-10-27-f1-standings-after-austin.md"));
  assert.ok(files.includes("2026-11-09-norris-wins-sao-paulo-verstappen-second.md"));
  const live = fs.readFileSync("src/content/posts/2026-10-27-f1-standings-after-austin.md", "utf8");
  assert.match(live, /Content held pending rights review/);
  assert.doesNotMatch(live, /^\| Pos \| Driver \|/m);
});

test("no official F1 logo asset is shipped in site chrome", () => {
  for (const file of ["src/assets/logo.png", "src/assets/favicon.svg", "src/assets/circuit.svg"]) {
    assert.ok(fs.existsSync(file), file);
  }
  const favicon = fs.readFileSync("src/assets/favicon.svg", "utf8");
  assert.doesNotMatch(favicon, /Formula\s*1|formula1|F1 FORMULA/i);
});
