import { expect, test } from "@playwright/test";

const pressed = 0.97;

async function scaleOf(locator: import("@playwright/test").Locator) {
  return locator.evaluate((node) => {
    const matrix = new DOMMatrixReadOnly(getComputedStyle(node).transform);
    return Number(matrix.a.toFixed(3));
  });
}

for (const [name, example] of [
  ["Button", "button"],
  ["Toggle", "toggle"],
] as const) {
  test.describe(`${name} press scale`, () => {
    test("scales down while pressed and springs back on release", async ({ page }) => {
      await page.goto(`/?fixture=documentation&example=${example}&motion=system`);
      const control = page.getByTestId("documentation-example").getByRole("button").first();
      expect(await scaleOf(control)).toBe(1);
      const box = (await control.boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await expect.poll(() => scaleOf(control)).toBe(pressed);
      await page.mouse.up();
      await expect.poll(() => scaleOf(control)).toBe(1);
    });

    test("does not move for reduced motion", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/?fixture=documentation&example=${example}&motion=system`);
      const control = page.getByTestId("documentation-example").getByRole("button").first();
      const box = (await control.boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(100);
      expect(await scaleOf(control)).toBe(1);
      await page.mouse.up();
    });

    test("an explicit end-user motion choice of on restores the movement", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/?fixture=documentation&example=${example}&motion=system`);
      await page.evaluate(() => (document.documentElement.dataset.bolerishMotion = "on"));
      const control = page.getByTestId("documentation-example").getByRole("button").first();
      const box = (await control.boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await expect.poll(() => scaleOf(control)).toBe(pressed);
      await page.mouse.up();
    });

    test("does not move when motion is off", async ({ page }) => {
      await page.goto(`/?fixture=documentation&example=${example}&motion=system`);
      await page.evaluate(() => (document.documentElement.dataset.bolerishMotion = "off"));
      const control = page.getByTestId("documentation-example").getByRole("button").first();
      const box = (await control.boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(50);
      expect(await scaleOf(control)).toBe(1);
      await page.mouse.up();
    });
  });
}

test("pagination links and calendar month buttons scale while pressed", async ({ page }) => {
  await page.goto("/?fixture=documentation&example=pagination&motion=system");
  const link = page.getByTestId("documentation-example").getByRole("link").first();
  const box = (await link.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect.poll(() => scaleOf(link)).toBe(pressed);
  await page.mouse.up();

  await page.goto("/?fixture=documentation&example=calendar&motion=system");
  const next = page.getByRole("button", { name: /next month/i });
  const nextBox = (await next.boundingBox())!;
  await page.mouse.move(nextBox.x + nextBox.width / 2, nextBox.y + nextBox.height / 2);
  await page.mouse.down();
  await expect.poll(() => scaleOf(next)).toBe(pressed);
  await page.mouse.up();
});

test("grouped segments, rows and fields do not scale", async ({ page }) => {
  await page.goto("/?fixture=documentation&example=toggle-group&motion=system");
  const item = page.getByTestId("documentation-example").getByRole("button").first();
  const box = (await item.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(150);
  expect(await scaleOf(item)).toBe(1);
  await page.mouse.up();
});
