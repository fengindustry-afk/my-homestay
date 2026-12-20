import { expect, test } from "@playwright/test";

// Seams under test: what a crawler reads from the rendered HTML, robots.txt and sitemap.xml.
// Expected values are written out here, not recomputed from lib/seo.ts.

const PAGES = [
  { path: "/", lang: "ms" },
  { path: "/en", lang: "en" },
] as const;

for (const { path, lang } of PAGES) {
  test(`${path} declares lang="${lang}" and has exactly one h1`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.locator("h1")).toHaveCount(1);
  });

  test(`${path} has a self-canonical and reciprocal hreflang for ms, en and x-default`, async ({ page }) => {
    await page.goto(path);
    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveAttribute("href", new RegExp(`${path === "/" ? "indahmorib\\.com\\.my/?$" : `${path}$`}`));
    await expect(page.locator('link[rel="alternate"][hreflang="ms"]')).toHaveAttribute("href", "https://indahmorib.com.my");
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute("href", "https://indahmorib.com.my/en");
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute("href", "https://indahmorib.com.my");
  });

  test(`${path} has og:title, og:description and a twitter card`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
    await expect(page.locator('meta[property="og:description"]')).toHaveCount(1);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveCount(1);
  });

  test(`${path} gives every image an alt attribute`, async ({ page }) => {
    await page.goto(path);
    const missing = await page.locator("img:not([alt])").count();
    expect(missing).toBe(0);
  });
}

test("robots.txt allows the site, blocks /api/ and /finest-touch/, and names the sitemap", async ({ request }) => {
  const res = await request.get("/robots.txt");
  expect(res.status()).toBe(200);
  const body = await res.text();
  expect(body).toContain("Allow: /");
  expect(body).toContain("Disallow: /api/");
  expect(body).toContain("Disallow: /finest-touch/");
  expect(body).toContain("Sitemap: https://indahmorib.com.my/sitemap.xml");
});

test("sitemap.xml lists both locales for the static pages and for each room", async ({ request }) => {
  const res = await request.get("/sitemap.xml");
  expect(res.status()).toBe(200);
  const xml = await res.text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  for (const url of [
    "https://indahmorib.com.my",
    "https://indahmorib.com.my/en",
    "https://indahmorib.com.my/family-day",
    "https://indahmorib.com.my/en/family-day",
    "https://indahmorib.com.my/dewan-majlis-banting",
    "https://indahmorib.com.my/en/dewan-majlis-banting",
  ]) {
    expect(locs, `sitemap should list ${url}`).toContain(url);
  }
  // Every room listed in the sitemap must have both language versions.
  const roomMs = locs.filter((u) => /indahmorib\.com\.my\/homestay\/\d+$/.test(u));
  for (const ms of roomMs) {
    expect(locs).toContain(ms.replace("/homestay/", "/en/homestay/"));
  }
});
