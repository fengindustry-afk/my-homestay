import { expect, test } from "@playwright/test";

// Seam: the <title> a crawler reads. Next adds " | Indah Morib Homestay" (23 chars) to each one,
// and search results show about 60 characters, so the whole title must fit in 60.
const MAX_TITLE = 60;

const ROOMS = [3, 4, 5, 6, 12] as const; // room 13 is the multipurpose hall, see the fixme below
const PAGES = [
  ...ROOMS.flatMap((id) => [`/homestay/${id}`, `/en/homestay/${id}`]),
  "/family-day",
  "/en/family-day",
  "/dewan-majlis-banting",
  "/en/dewan-majlis-banting",
];

for (const path of PAGES) {
  test(`${path} title fits in ${MAX_TITLE} characters`, async ({ page }) => {
    await page.goto(path);
    const title = await page.title();
    expect(title.length, title).toBeLessThanOrEqual(MAX_TITLE);
  });
}

// Open decision: the hall's own name ("Indah Morib Multipurpose Hall", 29 chars) plus the
// 23-char brand suffix leaves no room for a guest count. Fits only if the brand suffix is dropped
// for long titles, which the user has to decide. Track it here until then.
test.fixme("/homestay/13 hall title fits in 60 characters (open: brand-suffix decision)", async ({ page }) => {
  await page.goto("/homestay/13");
  const title = await page.title();
  expect(title.length, title).toBeLessThanOrEqual(MAX_TITLE);
});
