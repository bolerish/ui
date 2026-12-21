import { expect, test } from "@playwright/test";

const url = (example: string) => `/?fixture=documentation&example=${example}&motion=system`;
const transparent = "rgba(0, 0, 0, 0)";

test("a Toggle has a visible border unless a borderless variant is chosen", async ({ page }) => {
  await page.goto(url("toggle"));
  const toggles = page.getByTestId("documentation-example").getByRole("button");
  await expect(toggles.first()).not.toHaveCSS("border-top-color", transparent);
  await expect(toggles.last()).not.toHaveCSS("border-top-color", transparent);
});

test("a ToggleGroup draws one border around its items by default", async ({ page }) => {
  await page.goto(url("toggle-group"));
  const group = page.getByRole("group", { name: "Text alignment" });
  await expect(group).not.toHaveCSS("border-top-color", transparent);
  await expect(group.getByRole("button").first()).toHaveCSS("border-top-color", transparent);
});
