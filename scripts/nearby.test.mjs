// Run: node --test scripts/nearby.test.mjs  (Node 24 loads the .ts modules directly)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { NEARBY_PLACES, placeMapUrl, nearbyItemListJsonLd } from "../lib/nearby-places.ts";

const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

test("every nearby place has a name, summary, location and drive time", () => {
  for (const p of NEARBY_PLACES) {
    for (const field of ["name", "summary", "location", "distance"]) {
      assert.ok(p[field] && p[field].trim().length > 0, p.name + " is missing " + field);
    }
  }
});

test("every nearby place has a photo; places without one are not listed", () => {
  for (const p of NEARBY_PLACES) assert.ok(p.image, p.name + " has no photo");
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

test("placeMapUrl opens a Google Maps search for the place and its location", () => {
  const url = new URL(placeMapUrl({ name: "Bukit Jugra", location: "Banting, Selangor" }));
  assert.equal(url.origin + url.pathname, "https://www.google.com/maps/search/");
  assert.equal(url.searchParams.get("api"), "1");
  assert.equal(url.searchParams.get("query"), "Bukit Jugra, Banting, Selangor");
});

test("nearbyItemListJsonLd lists every place once, in order, with no rating markup", () => {
  const ld = nearbyItemListJsonLd(NEARBY_PLACES, "https://indahmorib.com.my/nearby");
  assert.equal(ld["@type"], "ItemList");
  assert.equal(ld.numberOfItems, NEARBY_PLACES.length);
  assert.deepEqual(ld.itemListElement.map((i) => i.position), NEARBY_PLACES.map((_, i) => i + 1));
  assert.equal(JSON.stringify(ld).includes("aggregateRating"), false);
  assert.equal(JSON.stringify(ld).includes('"review"'), false);
});
