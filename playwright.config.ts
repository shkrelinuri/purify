import { defineConfig, devices } from "@playwright/test";

const production = process.env.PLAYWRIGHT_PRODUCTION === "true";

export default defineConfig({
  testDir: "./e2e",
  use: {
    baseURL: "http://127.0.0.1:3000",
  },
  webServer: {
    command: production ? "npm run start" : "npm run dev",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: !production,
  },
  projects: [
    {
      name: "mobile-chromium",
      use: { ...devices["Pixel 7"], timezoneId: "Europe/Berlin" },
    },
  ],
});
