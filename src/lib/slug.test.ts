import assert from "node:assert/strict";
import { test } from "node:test";
import { slugify, uniqueSlug } from "./slug.ts";

test("slugify makes clean URL slugs", () => {
  assert.equal(slugify("Rain over the Harbour!"), "rain-over-the-harbour");
  assert.equal(slugify("  Café   Étude  "), "cafe-etude");
  assert.equal(slugify("???"), "untitled");
});

test("uniqueSlug never reuses a taken slug", () => {
  assert.equal(uniqueSlug("Fern", []), "fern");
  assert.equal(uniqueSlug("Fern", ["fern"]), "fern-2");
  assert.equal(uniqueSlug("Fern", ["fern", "fern-2"]), "fern-3");
});
