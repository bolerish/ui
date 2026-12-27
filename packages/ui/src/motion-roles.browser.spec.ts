import { expect, test } from "@playwright/test";

const url = (example: string) => `/?fixture=documentation&example=${example}&motion=system`;

test("a modal leaves faster than it arrives", async ({ page }) => {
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
  expect(exit).toBeLessThan(enter);
});

test("a dialog grows in from a smaller scale", async ({ page }) => {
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
  expect(scale).toBeLessThan(1);
});
