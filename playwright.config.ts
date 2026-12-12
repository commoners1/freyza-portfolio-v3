import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.PORT ?? 3100);
const PREVIEW_PORT = PORT + 1;

/**
 * E2E runs against the production build, plus a
 * preview build with drafts on (SHOW_DRAFTS=1, its own dist dir) so draft
 * articles can be rendered and checked without ever being published.
 */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", testIgnore: /preview\.spec/, use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", testIgnore: /preview\.spec/, use: { ...devices["Pixel 7"] } },
    // Browser matrix, opt-in with BROWSERS=all: Firefox, Safari's engine on desktop and on an iPhone.
    ...(process.env.BROWSERS === "all"
      ? [
          { name: "firefox", testIgnore: /preview\.spec/, use: { ...devices["Desktop Firefox"] } },
          { name: "webkit", testIgnore: /preview\.spec/, use: { ...devices["Desktop Safari"] } },
          { name: "iphone", testIgnore: /preview\.spec/, use: { ...devices["iPhone 15"] } },
        ]
      : []),
    {
      name: "preview",
      testMatch: /preview\.spec/,
      use: { ...devices["Desktop Chrome"], baseURL: `http://localhost:${PREVIEW_PORT}` },
    },
  ],
  webServer: [
    {
      command: `pnpm start --port ${PORT}`,
      url: `http://localhost:${PORT}`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      command: `pnpm build && pnpm start --port ${PREVIEW_PORT}`,
      env: { SHOW_DRAFTS: "1", NEXT_DIST_DIR: ".next-preview" },
      url: `http://localhost:${PREVIEW_PORT}`,
      reuseExistingServer: !process.env.CI,
      timeout: 240_000,
    },
  ],
});
