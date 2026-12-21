import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

// The nearby page: one h1, language, canonical and hreflang, the brand-free title, JSON-LD,
// map links on each card, and every photo actually painted.
const copy = (locale: string) => JSON.parse(readFileSync("messages/" + locale + ".json", "utf8")).Nearby;
const CASES: { path: string; lang: string; h1: string }[] = [
  { path: "/nearby", lang: "ms", h1: copy("ms").h1 },
  { path: "/en/nearby", lang: "en", h1: copy("en").h1 },
];

for (const { path, lang, h1 } of CASES) {
  test(path + " has one h1 from its copy file, the right lang and a brand-free title", async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText(h1);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    const title = await page.title();
    expect(title.length, title).toBeLessThanOrEqual(60);
    expect(title).not.toMatch(/IndahMorib|Indah Morib Homestay$/);
  });

  test(path + " declares a self canonical, reciprocal hreflang and matching og tags", async ({ page }) => {
    await page.goto(path);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonical).toMatch(/^https:\/\//);
    expect(canonical!.endsWith(path)).toBe(true);
    await expect(page.locator('link[rel="alternate"][hreflang="ms"]')).toHaveCount(1);
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", await page.title());
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
  });

  test(path + " ships an ItemList and a breadcrumb as JSON-LD, with no rating markup", async ({ page }) => {
    await page.goto(path);
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const parsed = blocks.map((b) => JSON.parse(b));
    const list = parsed.find((d) => d["@type"] === "ItemList");
    expect(list, "ItemList").toBeTruthy();
    expect(list.numberOfItems).toBe(list.itemListElement.length);
    expect(parsed.some((d) => d["@type"] === "BreadcrumbList")).toBe(true);
    expect(blocks.join("")).not.toMatch(/aggregateRating|"review"/);
  });

  test(path + " links every place's location to a map in a new tab", async ({ page }) => {
    await page.goto(path);
    const location = page.locator('main p a[href^="https://www.google.com/maps/search/"]');
    const n = await location.count();
    expect(n).toBe(await page.locator("main h3").count());
    for (let i = 0; i < n; i++) {
      await expect(location.nth(i)).toHaveAttribute("target", "_blank");
      await expect(location.nth(i)).toHaveAttribute("rel", /noopener/);
    }
  });

  test(path + " paints every photo", async ({ page }) => {
    await page.goto(path);
    const images = page.locator("main img");
    const count = await images.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      await images.nth(i).scrollIntoViewIfNeeded();
      await expect.poll(() => images.nth(i).evaluate((img) => (img as HTMLImageElement).naturalWidth), { timeout: 15000 }).toBeGreaterThan(0);
    }
  });
}
