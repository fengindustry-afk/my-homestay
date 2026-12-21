import { expect, test } from "@playwright/test";

// Seam: the <title> a crawler reads. Inner pages send absolute titles with no brand suffix,
// so the title itself must fit in 60 characters (search results show about 60).
const MAX_TITLE = 60;

const ROOMS = [3, 4, 5, 6, 12, 13] as const;
const PAGES = [
  ...ROOMS.flatMap((id) => [`/homestay/${id}`, `/en/homestay/${id}`]),
  "/family-day",
  "/en/family-day",
  "/dewan-majlis-banting",
  "/en/dewan-majlis-banting",
  "/nearby",
  "/en/nearby",
];

for (const path of PAGES) {
  test(`${path} title fits in ${MAX_TITLE} characters`, async ({ page }) => {
    await page.goto(path);
    const title = await page.title();
    expect(title.length, title).toBeLessThanOrEqual(MAX_TITLE);
  });
}

// The pool name stays out of titles, so they stay short. It is still in the description.
test("/en/homestay/5 title does not name the pool", async ({ page }) => {
  await page.goto("/en/homestay/5");
  await expect(page).toHaveTitle(/^Homestay 2: Bungalow Unit, 4 Guests$/);
});

test("/homestay/5 title does not name the pool in Malay", async ({ page }) => {
  await page.goto("/homestay/5");
  await expect(page).toHaveTitle(/^Homestay 2: Bungalow Unit, 4 Orang$/);
});

// The homepages keep their own brand in <title>.
for (const path of ["/", "/en"]) {
  test(`${path} title names the brand`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveTitle(/Indah Morib Homestay/);
  });
}

// One brand rule for inner pages: rooms, the hall and the landing pages carry no
// "| Indah Morib Homestay" suffix, so the titles are consistent and none is cut off.
const BRAND_SUFFIX = "| Indah Morib Homestay";
for (const path of PAGES) {
  test(`${path} title has no brand suffix`, async ({ page }) => {
    await page.goto(path);
    expect(await page.title()).not.toContain(BRAND_SUFFIX);
  });
}

// Open Graph title matches <title> on inner pages, so shared links and tabs agree.
// The brand is named once per page: og:site_name carries it in OG.
for (const path of PAGES) {
  test(`${path} og:title matches <title>`, async ({ page }) => {
    await page.goto(path);
    const title = await page.title();
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", title);
  });
}
