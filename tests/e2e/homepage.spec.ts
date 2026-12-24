import { expect, test } from "@playwright/test";

// Seams under test (agreed scope): the public homepage in both locales.
// Each test asserts a user-visible behaviour, not markup internals.

test("/en renders the hero headline and main navigation", async ({ page }) => {
  const response = await page.goto("/en");
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
});

// /ms is a duplicate of / (the default locale). It must answer with a permanent redirect.
test("/ms answers 308 permanently to exactly /", async ({ request }) => {
  const res = await request.get("/ms", { maxRedirects: 0 });
  expect(res.status()).toBe(308);
  expect(res.headers()["location"]).toBe("/");
});

test("/ms/family-day answers 308 permanently to exactly /family-day", async ({ request }) => {
  const res = await request.get("/ms/family-day", { maxRedirects: 0 });
  expect(res.status()).toBe(308);
  expect(res.headers()["location"]).toBe("/family-day");
});

test("/ms renders the hero headline and main navigation after the redirect", async ({ page }) => {
  const response = await page.goto("/ms");
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Navigasi utama" })).toBeVisible();
});

// ponytail: allowlist only the analytics hosts that the CSP blocks today.
// Any other console error still fails the test. Decide whether to allow them in next.config.ts.
const KNOWN_ANALYTICS_HOST = /(google-analytics|doubleclick|google\.[a-z.]+\/ads|analytics\.google)/;
const isKnownCspBlock = (msg: string) =>
  msg.includes("Content Security Policy") && KNOWN_ANALYTICS_HOST.test(msg);

test("/en has no unexpected console errors on load", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));

  await page.goto("/en");
  await page.waitForLoadState("networkidle");
  expect(errors.filter((e) => !isKnownCspBlock(e))).toEqual([]);
});

test("/en does not overflow horizontally at the current viewport", async ({ page }) => {
  await page.goto("/en");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
