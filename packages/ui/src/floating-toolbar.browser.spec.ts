import { expect, test } from "@playwright/test";

test("is one tab stop and arrows move between its controls", async ({ page }) => {
  await page.goto("/?fixture=floating-toolbar");
  await page.getByRole("button", { name: "Before" }).focus();
  await page.keyboard.press("Tab");
  const bold = page.getByRole("button", { name: "Bold" });
  await expect(bold).toBeFocused();
  await page.keyboard.press("Space");
  await expect(bold).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("button", { name: "Italic" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "After" })).toBeFocused();
});

test("keeps a disabled action reachable without running it", async ({ page }) => {
  await page.goto("/?fixture=floating-toolbar");
  await page.getByRole("button", { name: "Italic" }).focus();
  await page.keyboard.press("ArrowRight");
  const remove = page.getByRole("button", { name: "Delete" });
  await expect(remove).toBeFocused();
  await expect(remove).toHaveAttribute("aria-disabled", "true");
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText("1");
});

for (const side of ["bottom", "top"] as const) {
  test(`floats centered at the ${side} of the viewport`, async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 600 });
    await page.goto(`/?fixture=floating-toolbar&side=${side}`);
    const box = (await page.getByRole("toolbar").boundingBox())!;
    expect(Math.abs(box.x + box.width / 2 - 500)).toBeLessThan(1);
    expect(side === "top" ? box.y : 600 - box.y - box.height).toBe(16);
  });
}

test("stays inside a narrow viewport and scrolls to the focused control", async ({ page }) => {
  await page.setViewportSize({ width: 240, height: 600 });
  await page.goto("/?fixture=floating-toolbar");
  const toolbar = page.getByRole("toolbar");
  const box = (await toolbar.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(16);
  expect(box.x + box.width).toBeLessThanOrEqual(224);
  await page.getByRole("button", { name: "Bold" }).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("button", { name: /^Share/ })).toBeFocused();
  await expect.poll(() => toolbar.evaluate((node) => node.scrollLeft)).toBeGreaterThan(0);
});

test("keeps controls the same size and the focus ring inside the gap", async ({ page }) => {
  await page.goto("/?fixture=floating-toolbar");
  const box = async (name: string) => (await page.getByRole("button", { name }).boundingBox())!;
  const [bold, italic] = [await box("Bold"), await box("Italic")];
  expect(bold.width).toBe(bold.height);
  expect((await box("Delete")).height).toBe(bold.height);
  await page.getByRole("button", { name: "Before" }).focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("ArrowRight");
  const focused = page.getByRole("button", { name: "Italic" });
  await expect(focused).toBeFocused();
  // The ring settles after its transition.
  await expect
    .poll(() =>
      focused.evaluate((node) => {
        const style = getComputedStyle(node);
        return parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
      }),
    )
    .toBeLessThanOrEqual(italic.x - bold.x - bold.width);
});

test("keeps the selected fill while the pointer is over a pressed toggle", async ({ page }) => {
  await page.goto("/?fixture=floating-toolbar");
  const bold = page.getByRole("button", { name: "Bold" });
  const fill = () => bold.evaluate((node) => getComputedStyle(node).backgroundColor);
  await bold.click();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(500);
  const selected = await fill();
  await bold.hover();
  await page.waitForTimeout(500);
  expect(await fill()).toBe(selected);
});
