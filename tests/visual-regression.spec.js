const { test, expect } = require("@playwright/test");

test.use({ reducedMotion: "reduce" });

async function preparePage(page, theme) {
  await page.route("**/assets/vendor/typed.js/typed.min.js", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: 'window.Typed=function(selector){document.querySelector(selector).textContent="MITESH DANDADE";};',
    })
  );
  await page.route(
    "https://github.com/Mitesh411/MyResume/actions/workflows/*/badge.svg**",
    (route) =>
      route.fulfill({
        contentType: "image/svg+xml",
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="145" height="20" viewBox="0 0 145 20"><rect width="82" height="20" fill="#555"/><rect x="82" width="63" height="20" fill="#4c1"/><text x="41" y="14" fill="#fff" font-family="Arial,sans-serif" font-size="11" text-anchor="middle">quality gates</text><text x="113" y="14" fill="#fff" font-family="Arial,sans-serif" font-size="11" text-anchor="middle">passing</text></svg>',
      })
  );
  await page.addInitScript((value) => localStorage.setItem("md-theme", value), theme);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".typed")).toHaveText("MITESH DANDADE", { timeout: 10_000 });
  await page.addStyleTag({
    content: "*,:before,:after{animation-duration:0s!important;transition-duration:0s!important}",
  });
}

for (const theme of ["light", "dark"]) {
  for (const width of [375, 768, 1440]) {
    test(`${theme} theme at ${width}px`, async ({ page }) => {
      await preparePage(page, theme);
      await page.setViewportSize({ width, height: 900 });
      await expect(page).toHaveScreenshot(`page-${width}-${theme}.png`, {
        animations: "disabled",
        caret: "hide",
        maxDiffPixelRatio: 0.005,
      });
      await page.evaluate(() => {
        const top = document.querySelector("#testing").getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top - 80, behavior: "instant" });
      });
      await expect(page).toHaveScreenshot(`testing-${width}-${theme}.png`, {
        animations: "disabled",
        caret: "hide",
        maxDiffPixelRatio: 0.005,
      });
    });
  }
}

test("print layout", async ({ page }) => {
  await preparePage(page, "light");
  await page.emulateMedia({ media: "print" });
  await expect(page).toHaveScreenshot("page-print.png", {
    fullPage: true,
    animations: "disabled",
    caret: "hide",
    maxDiffPixelRatio: 0.005,
  });
});
