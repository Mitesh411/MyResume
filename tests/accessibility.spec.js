const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

test.use({ reducedMotion: "reduce" });

for (const theme of ["light", "dark"]) {
  test(`has no WCAG 2.2 AA violations on desktop in ${theme} theme`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem("md-theme", value), theme);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);

    // Reveal interactive regions so axe checks their contrast and ARIA semantics too.
    await page.locator("#tool-cloud .tool").first().click();
    await page.locator('#contact-form button[type="submit"]').click();

    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });

  test(`has no WCAG 2.2 AA violations on mobile with open drawer and visible focus ring in ${theme} theme`, async ({
    page,
  }) => {
    await page.addInitScript((value) => localStorage.setItem("md-theme", value), theme);
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);

    // Tab to the mobile menu toggle and verify a visible keyboard focus ring (WCAG 2.4.7).
    const toggle = page.locator(".mobile-nav-toggle");
    for (let i = 0; i < 6; i += 1) {
      await page.keyboard.press("Tab");
      if (await toggle.evaluate((el) => el === document.activeElement)) break;
    }
    await expect(toggle).toBeFocused();
    const focusStyle = await toggle.evaluate((el) => {
      const style = getComputedStyle(el);
      return { outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth };
    });
    expect(focusStyle.outlineStyle).not.toBe("none");
    expect(focusStyle.outlineWidth).not.toBe("0px");

    await toggle.click();
    await expect(page.locator("body")).toHaveClass(/mobile-nav-active/);

    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });

  test(`has no WCAG 2.2 AA violations on 404.html in ${theme} theme`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem("md-theme", value), theme);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/404.html");
    await page.evaluate(() => document.fonts.ready);

    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });
}
