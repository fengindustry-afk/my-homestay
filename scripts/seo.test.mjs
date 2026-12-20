// Run: node --test scripts/seo.test.mjs  (Node 24 loads the .ts modules directly)
import { test } from "node:test";
import assert from "node:assert/strict";
import { BUSINESS, SITE_URL, waLink } from "../lib/site.ts";
import { faqJsonLd, isHall, llmsBody, localeAlternates, lodgingJsonLd, pageTitle, roomDescription, roomJsonLd, roomTitle, toJsonLd, websiteJsonLd } from "../lib/seo.ts";

// Fixtures copied from rooms.json (the DB snapshot), images shortened.
const h3 = { id: 6, title: "Homestay 3", type: "Holiday Home", price: 1500, beds: 5, baths: 4, guests: 10,
    amenities: "Wifi, Smart Tv, Aircond, Swimming Pool (Muslimah Friendly), Kid Swimming Pool, Barbecue Pit, Soccer Field, Snooker & Pool Table, Indoor Parking",
    image: "https://x.supabase.co/h3.png" };
const h4 = { id: 4, title: "Homestay 4", type: "Studio Unit ", price: 160, beds: 1, baths: 1, guests: 3,
    amenities: "Wifi, Aircond, Indoor Parking, Smart Tv", image: "https://x.supabase.co/h4.jpg" };
const h5 = { id: 3, title: "Homestay 5", type: "Family Room", price: 1500, beds: 9, baths: 4, guests: 10,
    amenities: null, image: "https://x.supabase.co/h5.jpg" };
const hall = { id: 13, title: "Indah Morib Multipurpose Hall", type: "Event Hall", price: 800, beds: 10, baths: 4, guests: 100,
    amenities: "Cafe Table Set, Speaker, Screen & Projector, Aircond, Meeting Room, 2 Outdoor Restroom, 2 Indoor Retroom, Prayer Room",
    image: "https://x.supabase.co/hall.png" };
const noPool = { id: 99, title: "Homestay 9", type: "Bungalow Unit", price: 300, beds: 2, baths: 2, guests: 4,
    amenities: "Snooker & Pool Table, No Pool" };
const ALL = [h3, h4, h5, hall, noPool];

test("SITE_URL is the production origin without a trailing slash", () => {
    assert.equal(SITE_URL, "https://indahmorib.com.my");
});

test("business name is spelled one way", () => {
    assert.equal(BUSINESS.name, "Indah Morib Homestay");
});

test("waLink builds a wa.me link with the message URL-encoded", () => {
    assert.equal(
        waLink("Hi, saya nak tanya (dari website)"),
        "https://wa.me/601157572001?text=Hi%2C%20saya%20nak%20tanya%20(dari%20website)",
    );
});

test("unit title names type, capacity and swimming pool", () => {
    assert.equal(roomTitle(h3), "Homestay 3: Holiday Home, 10 Orang dengan Kolam Renang");
});

test("unit title trims the type", () => {
    assert.equal(roomTitle(h4), "Homestay 4: Studio Unit, 3 Orang");
});

test("unit title without a type keeps the room name as the head", () => {
    assert.equal(roomTitle({ ...h5, type: "  " }), "Homestay 5, 10 Orang");
});

test("hall title names the dewan and its capacity", () => {
    assert.equal(roomTitle(hall), "Indah Morib Multipurpose Hall: Dewan Majlis, 100 Orang");
});

test("isHall is true only for the event hall", () => {
    assert.equal(isHall(hall), true);
    assert.equal(isHall(h3), false);
});

test("a pool table or 'No Pool' never counts as a swimming pool", () => {
    assert.equal(roomTitle(noPool), "Homestay 9: Bungalow Unit, 4 Orang");
    assert.doesNotMatch(roomDescription(noPool), /kolam/i);
    const names = roomJsonLd(noPool, [], SITE_URL)[0].amenityFeature.map((f) => f.name);
    assert.ok(!names.includes("No Pool"));
    assert.ok(names.includes("Snooker & Pool Table"));
});

test("unit description mentions the muslimah pool and formats the price", () => {
    const d = roomDescription(h3);
    assert.match(d, /kolam renang mesra muslimah/);
    assert.ok(d.includes("RM1,500"), d);
});

test("description without a type starts with 'Homestay'", () => {
    assert.match(roomDescription({ ...h5, type: null }), /^Homestay di Morib, Banting/);
});

test("every description is one line, at most 155 chars, with no em dash or missing values", () => {
    for (const r of ALL) {
        const d = roomDescription(r);
        assert.ok(d.length <= 155, `${r.title}: ${d.length} chars`);
        assert.doesNotMatch(d, /\n|—|undefined|null/, d);
    }
});

test("an over-long description is cut at a word boundary", () => {
    const d = roomDescription({ ...h3, type: "Holiday Home ".repeat(12).trim() });
    assert.ok(d.length <= 155, `${d.length} chars`);
    const last = d.split(" ").pop();
    assert.ok(["Holiday", "Home"].includes(last), `cut mid-word: "${last}"`);
});

test("hall JSON-LD is an EventVenue inside the lodging, with breadcrumbs", () => {
    const [place, crumbs] = roomJsonLd(hall, [], SITE_URL);
    assert.equal(place["@type"], "EventVenue");
    assert.equal(place["@id"], `${SITE_URL}/homestay/13#place`);
    assert.equal(place.containedInPlace["@id"], `${SITE_URL}/#lodging`);
    assert.equal(place.maximumAttendeeCapacity, 100);
    assert.equal(crumbs["@type"], "BreadcrumbList");
    assert.equal(crumbs.itemListElement[0].name, BUSINESS.name);
    assert.equal(crumbs.itemListElement.at(-1).item, `${SITE_URL}/homestay/13`);
});

test("unit JSON-LD is an Accommodation with occupancy and at most 6 images, cover first", () => {
    const photos = Array.from({ length: 10 }, (_, i) => `https://x.supabase.co/p${i}.jpg`);
    const [place] = roomJsonLd(h3, photos, SITE_URL);
    assert.equal(place["@type"], "Accommodation");
    assert.deepEqual(place.occupancy, { "@type": "QuantitativeValue", maxValue: 10 });
    assert.equal(place.image.length, 6);
    assert.equal(place.image[0], h3.image);
});

test("JSON-LD omits amenityFeature when the room lists none", () => {
    assert.equal(roomJsonLd(h5, [], SITE_URL)[0].amenityFeature, undefined);
});

test("JSON-LD never carries review or rating markup", () => {
    for (const r of ALL) assert.doesNotMatch(JSON.stringify(roomJsonLd(r, [], SITE_URL)), /aggregateRating|"review"/);
});

test("toJsonLd escapes < so admin text cannot close the script tag", () => {
    const value = { a: "</script><script>alert(1)</script>" };
    const s = toJsonLd(value);
    assert.ok(!s.includes("</script>"), s);
    assert.deepEqual(JSON.parse(s), value);
});

test("lodging JSON-LD takes name, address, phones, times and price range from BUSINESS", () => {
    const ld = lodgingJsonLd(BUSINESS, SITE_URL, "desc");
    assert.equal(ld["@type"], "LodgingBusiness");
    assert.equal(ld["@id"], `${SITE_URL}/#lodging`);
    assert.equal(ld.name, BUSINESS.name);
    assert.deepEqual(ld.telephone, BUSINESS.phones);
    assert.equal(ld.address.streetAddress, BUSINESS.address.street);
    assert.equal(ld.address.postalCode, "42700");
    assert.equal(ld.checkinTime, "15:00");
    assert.equal(ld.checkoutTime, "12:00");
    assert.equal(ld.priceRange, BUSINESS.priceRange);
    assert.deepEqual(ld.sameAs, BUSINESS.sameAs);
    assert.equal(ld.image[0], `${SITE_URL}/images/hero-pool.jpg`);
});

test("lodging JSON-LD lists the compound's amenities as true features", () => {
    const names = lodgingJsonLd(BUSINESS, SITE_URL, "d").amenityFeature.map((f) => f.value === true && f.name);
    for (const a of ["Swimming pool", "Muslimah-friendly covered pool", "Children's pool", "Prayer room", "Event hall"]) {
        assert.ok(names.includes(a), `missing ${a}`);
    }
});

test("lodging JSON-LD leaves out geo and hasMap until each is known", () => {
    const unknown = lodgingJsonLd({ ...BUSINESS, geo: null, mapsUrl: null }, SITE_URL, "d");
    assert.equal(unknown.geo, undefined);
    assert.equal(unknown.hasMap, undefined);
    const known = lodgingJsonLd({ ...BUSINESS, geo: { lat: 2.8, lng: 101.5 }, mapsUrl: "https://maps.app.goo.gl/x" }, SITE_URL, "d");
    assert.deepEqual(known.geo, { "@type": "GeoCoordinates", latitude: 2.8, longitude: 101.5 });
    assert.equal(known.hasMap, "https://maps.app.goo.gl/x");
});

test("lodging JSON-LD never carries review or rating markup", () => {
    assert.doesNotMatch(JSON.stringify(lodgingJsonLd(BUSINESS, SITE_URL, "d")), /aggregateRating|"review"/);
});

test("website JSON-LD names the site and points at the lodging entity", () => {
    const ld = websiteJsonLd(BUSINESS.name, SITE_URL);
    assert.equal(ld["@type"], "WebSite");
    assert.equal(ld.name, "Indah Morib Homestay");
    assert.equal(ld.url, SITE_URL);
    assert.equal(ld.publisher["@id"], lodgingJsonLd(BUSINESS, SITE_URL, "d")["@id"]);
});

test("locale alternates: BM at the bare path, English under /en, x-default to BM", () => {
    assert.deepEqual(localeAlternates("/", "ms"), { canonical: "/", languages: { ms: "/", en: "/en", "x-default": "/" } });
    assert.equal(localeAlternates("/", "en").canonical, "/en");
    const room = localeAlternates("/homestay/12", "en");
    assert.equal(room.canonical, "/en/homestay/12");
    assert.deepEqual(room.languages, { ms: "/homestay/12", en: "/en/homestay/12", "x-default": "/homestay/12" });
});

test("llms.txt body lists business facts and every room with its URL", () => {
    const body = llmsBody(BUSINESS, SITE_URL, [h3, hall]);
    assert.match(body, /^# Indah Morib Homestay\n/);
    assert.ok(body.includes(`Website: ${SITE_URL}\n`));
    assert.ok(body.includes("## Rooms and spaces\n"));
    assert.ok(body.includes(`${roomTitle(h3)} - ${roomDescription(h3)} - ${SITE_URL}/homestay/6\n`));
    assert.ok(body.includes(`${roomTitle(hall)} - ${roomDescription(hall)} - ${SITE_URL}/homestay/13\n`));
    assert.ok(body.endsWith("\n"));
    assert.doesNotMatch(body, /Room list unavailable/);
});

test("llms.txt body says so when the room list is empty", () => {
    const body = llmsBody(BUSINESS, SITE_URL, []);
    assert.ok(body.includes(`Room list unavailable. See ${SITE_URL}\n`));
});

test("FAQPage JSON-LD wraps each question and answer", () => {
    const ld = faqJsonLd([{ q: "Q1?", a: "A1." }, { q: "Q2?", a: "A2." }]);
    assert.equal(ld["@type"], "FAQPage");
    assert.equal(ld.mainEntity.length, 2);
    assert.deepEqual(ld.mainEntity[0], { "@type": "Question", name: "Q1?", acceptedAnswer: { "@type": "Answer", text: "A1." } });
});

// Every message key exists in both languages, with the same {placeholders}.
test("ms.json and en.json have the same keys and placeholders", async () => {
    const { readFile } = await import("node:fs/promises");
    const load = async (l) => JSON.parse(await readFile(new URL(`../messages/${l}.json`, import.meta.url), "utf8"));
    const flat = (o, p = "") => Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? flat(v, `${p}${k}.`) : [[`${p}${k}`, v]]));
    const ms = new Map(flat(await load("ms"))), en = new Map(flat(await load("en")));
    assert.deepEqual([...ms.keys()].sort(), [...en.keys()].sort());
    // Argument names only: "{count, plural, ...}" and "{count}" both give "count".
    const vars = (s) => [...new Set([...String(s).matchAll(/\{(\w+)[,}]/g)].map((m) => m[1]))].sort();
    for (const [k, v] of ms) {
        assert.ok(String(v).trim() || k.endsWith("homePath"), `empty ms ${k}`);
        assert.deepEqual(vars(v), vars(en.get(k)), `placeholders differ at ${k}`);
    }
    for (const k of ["checkin", "pool", "poolRules", "guests", "hall", "book", "deposit", "amenities", "location", "beach", "pets"]) {
        assert.ok(ms.get(`Faq.${k}.q`) && ms.get(`Faq.${k}.a`), `Faq.${k} missing`);
    }
});

test("English room copy under /en has no Malay words", () => {
    const en = roomTitle(h5, "en");
    assert.equal(en, "Homestay 5: Family Room, 10 Guests");
    assert.equal(roomTitle(h3, "en"), "Homestay 3: Holiday Home, 10 Guests with Swimming Pool");
    assert.equal(roomTitle(hall, "en"), "Indah Morib Multipurpose Hall: Event Hall, 100 Guests");
    for (const r of ALL) {
        const text = `${roomTitle(r, "en")} ${roomDescription(r, "en")}`;
        assert.doesNotMatch(text, /\b(untuk|orang|katil|bilik|kolam|Tempah|Dari|semalam|Dewan|di Morib)\b/);
    }
    assert.match(roomDescription(h3, "en"), /^Holiday Home in Morib, Banting for 10 guests: 5 beds, 4 bathrooms, Muslimah-friendly swimming pool\. From RM1,500 a night\./);
});

test("Malay is still the default for room copy", () => {
    assert.equal(roomTitle(h5), roomTitle(h5, "ms"));
    assert.equal(roomDescription(h3), roomDescription(h3, "ms"));
    assert.match(roomDescription(h3), /Tempah terus atau WhatsApp kami\.$/);
});

test("pageTitle keeps the brand suffix only when the whole title fits in 60 characters", () => {
    const fits = "x".repeat(37); // 37 + 23 = 60
    const long = "x".repeat(38); // 38 + 23 = 61
    assert.equal(pageTitle(fits), fits);
    assert.deepEqual(pageTitle(long), { absolute: long });
});
