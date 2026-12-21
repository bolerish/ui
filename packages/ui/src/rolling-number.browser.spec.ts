import { expect, test } from "@playwright/test";

async function firstDigitOffset(page: import("@playwright/test").Page) {
  return page.getByTestId("documentation-example").evaluate((root) => {
    const strip = root.querySelector('[aria-hidden="true"] > span > span') as HTMLElement;
    return new DOMMatrixReadOnly(getComputedStyle(strip).transform).f;
  });
}

test("rolls digits to the new value and ends on the exact number", async ({ page }) => {
  await page.goto("/?fixture=documentation&example=rolling-number&motion=system");
  const root = page.getByTestId("documentation-example");
  await expect(root).toContainText("$1,280.00");
  await page.getByRole("button", { name: "Add 120" }).click();
  await expect(root).toContainText("$1,400.00");
  await expect.poll(() => firstDigitOffset(page)).toBeLessThan(0);
});

test("grows by one column when the value gains a digit", async ({ page }) => {
  await page.goto("/?fixture=documentation&example=rolling-number&motion=system");
  const columns = () =>
    page.getByTestId("documentation-example").locator('[aria-hidden="true"] > span').count();
  const before = await columns();
  for (let i = 0; i < 80; i++) await page.getByRole("button", { name: "Add 120" }).click();
  await expect.poll(columns).toBeGreaterThan(before);
});

test("changes at once for reduced motion and still shows the exact value", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?fixture=documentation&example=rolling-number&motion=system");
  const strip = page
    .getByTestId("documentation-example")
    .locator('[aria-hidden="true"] > span > span')
    .first();
  await expect(strip).toHaveCSS("transition-duration", "1e-05s");
  await page.getByRole("button", { name: "Add 120" }).click();
  await expect(page.getByTestId("documentation-example")).toContainText("$1,400.00");
});
