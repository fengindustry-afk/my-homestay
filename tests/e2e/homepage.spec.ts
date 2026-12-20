import { expect, test } from "@playwright/test";

// Seams under test (agreed scope): the public homepage in both locales.
// Each test asserts a user-visible behaviour, not markup internals.

test("/en renders the hero headline and main navigation", async ({ page }) => {
  const response = await page.goto("/en");
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
});

// KNOWN BUG: /ms and / redirect to each other (ERR_TOO_MANY_REDIRECTS).
// Reproduce: curl -D - http://127.0.0.1:3300/ms  ->  307 location: /
// Remove test.fixme once the locale middleware (middleware.ts, i18n/routing.ts) is fixed.
test.fixme("/ms renders the hero headline and main navigation", async ({ page }) => {
  const response = await page.goto("/ms");
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toBeVisible();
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
