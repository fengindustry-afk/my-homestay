// Run: node --test scripts/nearby.test.mjs  (Node 24 loads the .ts modules directly)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { NEARBY_PLACES } from "../lib/nearby-places.ts";

const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

test("every nearby place has a name, summary, location and drive time", () => {
  for (const p of NEARBY_PLACES) {
    for (const field of ["name", "summary", "location", "distance"]) {
      assert.ok(p[field] && p[field].trim().length > 0, p.name + " is missing " + field);
    }
  }
});

test("the list covers both places to eat and places to go", () => {
  assert.ok(NEARBY_PLACES.some((p) => p.kind === "eat"));
  assert.ok(NEARBY_PLACES.some((p) => p.kind === "fun"));
});

test("unconfirmed venue Morib Station Seafood is not listed", () => {
  assert.equal(NEARBY_PLACES.some((p) => /Morib Station/i.test(p.name)), false);
});

test("every image host is allowed by next/image remotePatterns", () => {
  const config = read("../next.config.ts");
  for (const p of NEARBY_PLACES.filter((x) => x.image)) {
    const host = new URL(p.image).hostname;
    assert.ok(config.includes('hostname: "' + host + '"'), host + " is not in next.config remotePatterns");
  }
});

test("the nearby page is listed in the sitemap for both languages", () => {
  assert.ok(read("../app/sitemap.ts").includes('both("/nearby"'));
});

test("the nearby page has its own Nearby copy in both message files", () => {
  for (const f of ["../messages/en.json", "../messages/ms.json"]) {
    const json = JSON.parse(read(f));
    assert.ok(json.Nearby && json.Nearby.title && json.Nearby.h1 && json.Nearby.draft, f + " has no Nearby namespace");
  }
});
