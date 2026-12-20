import { expect, test } from "@playwright/test";

// Seam: the rendered meta description of a room detail page, in each locale.
// Expected strings are literals taken from the room data (room 4: 1 bed, 1 bath; room 3: 9 beds, 4 baths).

test("english room with one bed and one bath says singular units", async ({ page }) => {
  await page.goto("/en/homestay/4");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /1 bed, 1 bathroom/);
});

test("english room with several beds and baths says plural units", async ({ page }) => {
  await page.goto("/en/homestay/3");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /9 beds, 4 bathrooms/);
});

test("malay room copy is unchanged by the english plural rule", async ({ page }) => {
  await page.goto("/homestay/4");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /1 katil, 1 bilik air/);
});
