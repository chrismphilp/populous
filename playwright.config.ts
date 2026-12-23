import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:3131";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  use: { baseURL, reducedMotion: "reduce" },
  projects: [
    { name: "desktop", use: devices["Desktop Chrome"] },
    { name: "phone", use: devices["iPhone 13"] },
  ],
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3131",
    url: baseURL,
    reuseExistingServer: true,
  },
});
