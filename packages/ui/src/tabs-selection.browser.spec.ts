import { expect, test } from "@playwright/test";

const url = "/?fixture=tabs-selection&motion=system";

function list(page: import("@playwright/test").Page, name: string) {
  return page.getByRole("tablist", { name });
}

for (const variant of ["segmented", "underline"] as const) {
  test(`slide ${variant}: one indicator paints the selection and travels to the new tab`, async ({
    page,
  }) => {
    await page.goto(url);
    const tabs = list(page, `slide ${variant}`);
    const one = tabs.getByRole("tab", { name: "One slide" });
    const two = tabs.getByRole("tab", { name: "Two slide" });
    const indicator = tabs.locator("[data-bolerish-tabs-indicator]");
    await expect(indicator).toBeVisible();
    await expect(one).toHaveCSS("box-shadow", "none");
    await expect(one).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    const first = await indicator.boundingBox();
    const moved = await two.evaluate(async (node) => {
      const list = node.parentElement!;
      const indicator = list.querySelector("[data-bolerish-tabs-indicator]") as HTMLElement;
      (node as HTMLElement).click();
      await new Promise((resolve) => requestAnimationFrame(resolve));
      await new Promise((resolve) => requestAnimationFrame(resolve));
      return indicator.getAnimations().map((a) => (a as CSSTransition).transitionProperty);
    });
    expect(moved).toContain("transform");
    await expect(two).toHaveAttribute("aria-selected", "true");
    await expect
      .poll(async () => (await indicator.boundingBox())!.x)
      .toBeGreaterThan(first!.x + 10);
    await expect(two).toHaveCSS("box-shadow", "none");
    await expect(two).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  });

  test(`fade ${variant}: no indicator, the selected tab changes in place`, async ({ page }) => {
    await page.goto(url);
    const tabs = list(page, `fade ${variant}`);
    await expect(tabs.locator("[data-bolerish-tabs-indicator]")).toHaveCount(0);
    const one = tabs.getByRole("tab", { name: "One fade" });
    const two = tabs.getByRole("tab", { name: "Two fade" });
    await expect(one).not.toHaveCSS("box-shadow", "none");
    await expect(two).toHaveCSS("box-shadow", "none");
    await two.click();
    await expect(two).not.toHaveCSS("box-shadow", "none");
    await expect(one).toHaveCSS("box-shadow", "none");
  });
}

test("slide tabs fall back to the tab's own selection before the indicator is measured", async ({
  page,
}) => {
  await page.goto(url);
  const tabs = list(page, "slide segmented");
  const one = tabs.getByRole("tab", { name: "One slide" });
  await tabs.evaluate((node) => {
    node.querySelector("[data-bolerish-tabs-indicator]")!.setAttribute("hidden", "");
  });
  await expect(one).not.toHaveCSS("box-shadow", "none");
});
