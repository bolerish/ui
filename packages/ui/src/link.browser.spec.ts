import { expect, test } from "@playwright/test";

const url = "/?fixture=documentation&example=link&motion=system";

test("inline link has no underline at rest and fades it in on hover", async ({ page }) => {
  await page.goto(url);
  const link = page.getByTestId("documentation-example").getByRole("link").first();
  await expect(link).toHaveCSS("text-decoration-color", "rgba(0, 0, 0, 0)");
  await link.hover();
  await expect
    .poll(() => link.evaluate((node) => getComputedStyle(node).textDecorationColor))
    .not.toBe("rgba(0, 0, 0, 0)");
  await expect(link).toHaveCSS("text-decoration-line", "underline");
  await page.mouse.move(0, 0);
  await expect(link).toHaveCSS("text-decoration-color", "rgba(0, 0, 0, 0)");
});

test("arrow adds a decorative icon after the label without changing the link name", async ({
  page,
}) => {
  await page.goto("/?fixture=link-arrow&motion=system");
  const withArrow = page.getByRole("link", { name: "With arrow" });
  const without = page.getByRole("link", { name: "Without arrow" });
  await expect(withArrow.locator("svg")).toHaveCount(1);
  await expect(withArrow.locator("svg")).toHaveAttribute("aria-hidden", "true");
  await expect(without.locator("svg")).toHaveCount(0);
  const order = await withArrow.evaluate((node) => node.lastElementChild?.tagName.toLowerCase());
  expect(order).toBe("svg");
});
