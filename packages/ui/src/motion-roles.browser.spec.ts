import { expect, test } from "@playwright/test";

const url = (example: string) => `/?fixture=documentation&example=${example}&motion=system`;

test("a modal leaves in about 75% of the time it takes to arrive", async ({ page }) => {
  await page.goto(url("dialog"));
  await page.getByRole("button", { name: "Open profile" }).click();
  const popup = page.getByRole("dialog");
  await expect(popup).toBeVisible();
  const [enter, exit] = await popup.evaluate((node) => {
    const read = () => parseFloat(getComputedStyle(node).transitionDuration);
    const enter = read();
    node.setAttribute("data-ending-style", "");
    const exit = read();
    node.removeAttribute("data-ending-style");
    return [enter, exit];
  });
  expect(enter).toBeCloseTo(0.24, 2);
  expect(exit).toBeCloseTo(0.18, 2);
  expect(exit / enter).toBeGreaterThan(0.6);
  expect(exit / enter).toBeLessThan(0.85);
});

test("a popup grows from its trigger over the feedback duration", async ({ page }) => {
  await page.goto(url("popover"));
  await page.getByRole("button", { name: "Align left" }).click();
  const popup = page.getByRole("dialog");
  await expect(popup).toBeVisible();
  await expect(popup).toHaveCSS("transition-duration", "0.12s");
  expect(await popup.evaluate((node) => getComputedStyle(node).transformOrigin)).not.toBe("");
});

test("every surface that appears starts from one scale", async ({ page }) => {
  await page.goto(url("dialog"));
  await page.getByRole("button", { name: "Open profile" }).click();
  const popup = page.getByRole("dialog");
  await expect(popup).toBeVisible();
  const scale = await popup.evaluate((node) => {
    node.setAttribute("data-starting-style", "");
    node.style.transition = "none";
    const value = new DOMMatrixReadOnly(getComputedStyle(node).transform).a;
    node.removeAttribute("data-starting-style");
    return Number(value.toFixed(2));
  });
  expect(scale).toBe(0.96);
});
