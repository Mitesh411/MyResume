const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./tests",
  testMatch: ["accessibility.spec.js", "visual-regression.spec.js"],
  fullyParallel: false,
  workers: 1,
  reporter: [["list"], ["html", { outputFolder: "playwright-report", open: "never" }]],
  expect: {
    timeout: 15_000,
  },
  use: {
    baseURL: "http://127.0.0.1:8123",
    browserName: "chromium",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "python -m http.server 8123 --bind 127.0.0.1",
    url: "http://127.0.0.1:8123",
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
