const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;

for (const theme of ["light", "dark"]) {
  test(`has no WCAG 2.2 AA violations in ${theme} theme`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem("md-theme", value), theme);
    await page.goto("/");

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();

    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });
}
