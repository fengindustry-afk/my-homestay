import { expect, test } from "@playwright/test";

// The nearby page: one h1, the brand-free inner title, and every photo actually painted.
for (const path of ["/nearby", "/en/nearby"]) {
  test(path + " renders its heading and an inner title without the brand suffix", async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("h1")).toHaveCount(1);
    const title = await page.title();
    expect(title.length, title).toBeLessThanOrEqual(60);
    expect(title).not.toContain("IndahMorib");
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
