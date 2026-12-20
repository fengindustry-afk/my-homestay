import { defineConfig, devices } from "@playwright/test";

const PORT = 3300;

// E2E_BASE_URL runs the suite against a server that is already up (no second dev server).
// An empty value counts as unset. Production needs E2E_ALLOW_PROD=1 on purpose.
const externalBase = process.env.E2E_BASE_URL || undefined;
const isProdHost = externalBase ? new URL(externalBase).hostname.toLowerCase().endsWith("indahmorib.com.my") : false;
if (isProdHost && process.env.E2E_ALLOW_PROD !== "1") {
  throw new Error(`E2E_BASE_URL points at production (${externalBase}). Set E2E_ALLOW_PROD=1 to run against it.`);
}

// Runs against a dev server on its own port so it never collides with other apps.
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: externalBase ?? `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: externalBase
    ? undefined
    : {
        command: `npx next dev -p ${PORT} -H localhost`,
        url: `http://localhost:${PORT}/en`,
        reuseExistingServer: true,
        timeout: 180_000,
      },
});
