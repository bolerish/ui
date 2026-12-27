import { test, expect } from "@playwright/test";

test("NavigationMenu content links follow the density setting", async ({ page }) => {
  await page.goto("/?fixture=documentation&example=navigation-menu");
  const heights: Record<string, number> = {};
  for (const density of ["0.875", "1", "1.125"]) {
    await page.evaluate(
      (value) => document.documentElement.style.setProperty("--bolerish-density", value),
      density,
    );
    // Hovering also opens the menu, so a click can race it. The keyboard opens it once.
    await page.getByRole("button", { name: "Product", exact: true }).press("Enter");
    const link = page.getByRole("link", { name: "Design tokens", exact: true });
    await expect(link).toBeVisible();
    heights[density] = await link.evaluate((node) => (node as HTMLElement).offsetHeight);
    await page.keyboard.press("Escape");
    await expect(link).toBeHidden();
  }
  expect(heights["0.875"]).toBeLessThan(heights["1"]);
  expect(heights["1"]).toBeLessThan(heights["1.125"]);
  expect(heights["1.125"] - heights["0.875"]).toBeGreaterThan(5);
});
