import { expect, test } from "@playwright/test";

test("grows by one column when the value gains a digit", async ({ page }) => {
  await page.goto("/?fixture=documentation&example=rolling-number&motion=system");
  const columns = () =>
    page.getByTestId("documentation-example").locator('[aria-hidden="true"] > span').count();
  const before = await columns();
  for (let i = 0; i < 80; i++) await page.getByRole("button", { name: "Add 120" }).click();
  await expect.poll(columns).toBeGreaterThan(before);
});

test("does not roll digits for reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?fixture=documentation&example=rolling-number&motion=system");
  const strip = page
    .getByTestId("documentation-example")
    .locator('[aria-hidden="true"] > span > span')
    .first();
  await expect(strip).toHaveCSS("transition-duration", "1e-05s");
});
