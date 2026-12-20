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

// Open decision for the user: the hall's own name ("Indah Morib Multipurpose Hall", 29 chars) plus
// the 23-char brand suffix leaves 8 characters. A short qualifier still fits (for example
// "Indah Morib Multipurpose Hall: Dewan", 59 chars with the suffix), but the guest count and the
// place do not. Showing them needs either a shorter room name or dropping the brand suffix.
for (const path of ["/homestay/13", "/en/homestay/13"]) {
  test.fixme(`${path} hall title fits in ${MAX_TITLE} characters (open: hall naming decision)`, async ({ page }) => {
    await page.goto(path);
    const title = await page.title();
    expect(title.length, title).toBeLessThanOrEqual(MAX_TITLE);
  });
}
