import { expect, test } from "@playwright/test";

// Seams under test: what a crawler reads from the rendered HTML, robots.txt and sitemap.xml.
// Expected values are literals written here, never recomputed from lib/seo.ts.

const SITE = "https://indahmorib.com.my";

const PAGES = [
  {
    path: "/",
    lang: "ms",
    canonical: SITE,
    ogDescription: "Kompleks homestay di Morib, Selangor untuk percutian keluarga, perhimpunan dan majlis. Kolam peribadi dan muat sehingga 120 tetamu.",
  },
  {
    path: "/en",
    lang: "en",
    canonical: `${SITE}/en`,
    ogDescription: "Homestay compound in Morib, Selangor, for family retreats, gatherings, and celebrations. Private pools and up to 120 guests.",
  },
] as const;

for (const { path, lang, canonical, ogDescription } of PAGES) {
  test(`${path} declares lang="${lang}" and has exactly one h1`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.locator("h1")).toHaveCount(1);
  });

  test(`${path} has the exact self-canonical and reciprocal hreflang`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
    await expect(page.locator('link[rel="alternate"][hreflang="ms"]')).toHaveAttribute("href", SITE);
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute("href", `${SITE}/en`);
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute("href", SITE);
  });

  test(`${path} has the exact og:title, og:description and a summary_large_image twitter card`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", "Indah Morib Homestay");
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", ogDescription);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
  });

  test(`${path} gives every image an alt attribute`, async ({ page }) => {
    await page.goto(path);
    // Guard against a vacuous pass on a page with no images at all.
    expect(await page.locator("img").count()).toBeGreaterThan(0);
    expect(await page.locator("img:not([alt])").count()).toBe(0);
  });
}

test("robots.txt allows the whole site for every bot, blocks /api/ and /finest-touch/, and names the sitemap", async ({ request }) => {
  const res = await request.get("/robots.txt");
  expect(res.status()).toBe(200);
  const body = await res.text();
  expect(body).toMatch(/^Allow: \/$/m);
  expect(body).not.toMatch(/^Disallow: \/$/m);
  expect(body).toMatch(/^Disallow: \/api\/$/m);
  expect(body).toMatch(/^Disallow: \/finest-touch\/$/m);
  expect(body).toContain(`Sitemap: ${SITE}/sitemap.xml`);
});

test("sitemap.xml lists both locales for the static pages and every room", async ({ request }) => {
  const res = await request.get("/sitemap.xml");
  expect(res.status()).toBe(200);
  const xml = await res.text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  for (const url of [
    SITE,
    `${SITE}/en`,
    `${SITE}/family-day`,
    `${SITE}/en/family-day`,
    `${SITE}/dewan-majlis-banting`,
    `${SITE}/en/dewan-majlis-banting`,
  ]) {
    expect(locs, `sitemap should list ${url}`).toContain(url);
  }

  // Zero rooms would pass vacuously. sitemap.ts falls back to static routes on a DB error,
  // so require at least one room, then check both directions.
  const roomsMs = locs.filter((u) => /^https:\/\/indahmorib\.com\.my\/homestay\/\d+$/.test(u));
  const roomsEn = locs.filter((u) => /^https:\/\/indahmorib\.com\.my\/en\/homestay\/\d+$/.test(u));
  expect(roomsMs.length, "sitemap should list at least one room").toBeGreaterThan(0);
  expect(roomsEn.length).toBe(roomsMs.length);
  for (const ms of roomsMs) expect(locs).toContain(ms.replace("/homestay/", "/en/homestay/"));
  for (const en of roomsEn) expect(locs).toContain(en.replace("/en/homestay/", "/homestay/"));
});
