import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import { isHeldImage, isPhotorealRaceImage, imageFilesReady } from "../lib/article-images.js";
import legalGate from "../src/_data/legalGate.js";
import dashboard from "../src/_data/dashboard.js";
import { validateDashboard } from "../lib/dashboard.js";

test("owner policy defaults keep public facts and labeled AI imagery available", () => {
  assert.equal(legalGate.f1CopiedOutputs, false);
  assert.equal(legalGate.photorealRaceImagery, false);
  assert.equal(dashboard.held, false);
  assert.ok(dashboard.figures.length > 0);
  assert.equal(validateDashboard(dashboard).ok, true);
});

test("restored standings article keeps a Grid and Pit factual table with source credit", () => {
  const live = fs.readFileSync("src/content/posts/2026-10-27-f1-standings-after-austin.md", "utf8");
  assert.doesNotMatch(live, /legal-hold-notice/);
  assert.match(live, /\| Place \| Driver \| Constructor \| Points \|/);
  assert.match(live, /Source credit:/);
});

test("photoreal keys are labeled, not blanket-held, unless listed as misleading", () => {
  const keys = JSON.parse(fs.readFileSync("_legal_hold/photoreal-image-keys.json", "utf8"));
  assert.ok(keys.length > 50);
  const sample = keys[0];
  assert.equal(isPhotorealRaceImage(sample), true);
  assert.equal(isHeldImage(sample), false);
  // Files exist in repo; ready depends on disk presence.
  if (fs.existsSync(`src/assets/images/${sample}.webp`) && fs.existsSync(`src/assets/images/${sample}.avif`)) {
    assert.equal(imageFilesReady(sample), true);
  }
  assert.deepEqual(legalGate.misleadingIdentifiableDriverImages, []);
});

test("corrections page offers a takedown contact anchor", () => {
  const page = fs.readFileSync("src/corrections.njk", "utf8");
  assert.match(page, /id="takedown"/);
  assert.match(page, /takedown requests/i);
  assert.match(page, /review disputed content promptly/i);
});

test("no official F1 logo asset is shipped in site chrome", () => {
  for (const file of ["src/assets/logo.png", "src/assets/favicon.svg", "src/assets/circuit.svg"]) {
    assert.ok(fs.existsSync(file), file);
  }
  const favicon = fs.readFileSync("src/assets/favicon.svg", "utf8");
  assert.doesNotMatch(favicon, /Formula\s*1|formula1|F1 FORMULA/i);
});
