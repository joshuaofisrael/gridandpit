import assert from "node:assert/strict";
import { test } from "node:test";
import decisions from "../src/_data/stewardsDecisions.js";
import {
  archiveFacets,
  decisionSearchText,
  validateDecisions,
} from "../lib/stewards-decisions.js";

test("the archive holds 15 sourced decisions with unique slugs", () => {
  const result = validateDecisions(decisions);
  assert.equal(result.ok, true, result.errors.join("\n"));
  assert.equal(decisions.length, 15);
  assert.equal(new Set(decisions.map((item) => item.slug)).size, 15);
});

test("every decision links an official FIA document and names the required fields", () => {
  for (const decision of decisions) {
    assert.match(decision.officialPdfUrl, /^https:\/\/([^/]+\.)?fia\.com\//);
    assert.match(decision.officialUrl, /^https:\/\/([^/]+\.)?fia\.com\//);
    assert.ok(decision.regulation.length > 10);
    assert.ok(decision.penalty.length > 3);
    assert.ok(decision.appealStatus.length > 3);
    assert.ok(decision.finalOutcome.length > 3);
    assert.ok(decision.explanation.length >= 2);
  }
});

test("search text includes the driver, race and season", () => {
  const canada = decisions.find((item) => item.slug === "2019-canada-vettel-unsafe-rejoin");
  const text = decisionSearchText(canada);
  assert.match(text, /vettel/);
  assert.match(text, /canadian grand prix/);
  assert.match(text, /2019/);
});

test("facets list seasons, races and categories from the archive", () => {
  const facets = archiveFacets(decisions);
  assert.ok(facets.seasons.includes(2026));
  assert.ok(facets.seasons.includes(2019));
  assert.ok(facets.races.includes("Miami Grand Prix"));
  assert.ok(facets.races.includes("Las Vegas Grand Prix"));
  assert.ok(facets.categories.includes("Causing a collision"));
  assert.ok(facets.categories.includes("Track limits"));
});

test("validation fails when a decision loses its FIA PDF", () => {
  const broken = decisions.map((item, index) =>
    index === 0 ? { ...item, officialPdfUrl: "https://example.com/not-fia.pdf" } : item,
  );
  const result = validateDecisions(broken);
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((error) => /FIA PDF/.test(error)));
});
