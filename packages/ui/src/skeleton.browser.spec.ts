import { expect, test } from "@playwright/test";

const shimmer = (node: Element) => getComputedStyle(node, "::after").animationName;

test("sweeps a highlight across the placeholder", async ({ page }) => {
  await page.goto("/?fixture=documentation&example=skeleton&motion=system");
  const skeleton = page
    .getByTestId("documentation-example")
    .locator('[aria-hidden="true"]')
    .first();
  await expect(skeleton).toHaveCSS("overflow", "hidden");
  expect(await skeleton.evaluate(shimmer)).not.toBe("none");
  await expect(skeleton).toHaveCSS("animation-name", "none");
});

test("reduced motion trades the sweep for a slow, shallow fade", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?fixture=documentation&example=skeleton&motion=system");
  const skeleton = page
    .getByTestId("documentation-example")
    .locator('[aria-hidden="true"]')
    .first();
  expect(await skeleton.evaluate(shimmer)).toBe("none");
  await expect(skeleton).not.toHaveCSS("animation-name", "none");
  await expect(skeleton).toHaveCSS("animation-duration", "1.5s");
});

test("an explicit end-user motion choice of on restores the sweep", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?fixture=documentation&example=skeleton&motion=system");
  await page.evaluate(() => (document.documentElement.dataset.bolerishMotion = "on"));
  const skeleton = page
    .getByTestId("documentation-example")
    .locator('[aria-hidden="true"]')
    .first();
  expect(await skeleton.evaluate(shimmer)).not.toBe("none");
});
