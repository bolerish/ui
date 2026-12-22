import { expect, test, type Locator, type Page } from "@playwright/test";

type Shape = "heart" | "star";

// Path markup of the icons Phosphor renders with an explicit weight outside any Toggle.
async function reference(page: Page, shape: Shape, weight: "regular" | "fill") {
  return page
    .getByTestId("reference")
    .locator(`[data-icon="${shape}-${weight}"]`)
    .evaluate((svg) => svg.innerHTML);
}

// The icons a person can see inside the control, as rendered path markup.
async function visibleIcons(control: Locator) {
  return control
    .locator("svg")
    .evaluateAll((svgs) => svgs.filter((svg) => svg.checkVisibility()).map((svg) => svg.innerHTML));
}

async function expectIcon(control: Locator, shape: Shape, weight: "regular" | "fill") {
  const expected = await reference(control.page(), shape, weight);
  await expect.poll(() => visibleIcons(control)).toEqual([expected]);
}

test.beforeEach(async ({ page }) => {
  await page.goto("/?fixture=toggle-icon");
});

test("an uncontrolled Toggle swaps to the pressed icon and back without moving", async ({
  page,
}) => {
  const toggle = page.getByTestId("uncontrolled");
  await expectIcon(toggle, "heart", "regular");
  const resting = await toggle.boundingBox();

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expectIcon(toggle, "heart", "fill");
  expect(await toggle.boundingBox()).toEqual(resting);

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expectIcon(toggle, "heart", "regular");
  expect(await toggle.boundingBox()).toEqual(resting);
});

test("the icons add nothing to the accessibility tree", async ({ page }) => {
  const labelled = page.getByTestId("labelled");
  await expectIcon(labelled, "heart", "fill");
  expect(await labelled.ariaSnapshot()).toBe('- button "Like" [pressed]');
  expect(await page.getByTestId("uncontrolled").ariaSnapshot()).toBe('- button "Like"');
  expect(await page.getByTestId("single").ariaSnapshot()).toBe(
    ['- group "Single favorite":', '  - button "Heart"', '  - button "Star"'].join("\n"),
  );
});

test("a controlled Toggle follows its pressed prop", async ({ page }) => {
  const toggle = page.getByTestId("controlled");
  await toggle.click();
  await expectIcon(toggle, "heart", "fill");
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expectIcon(toggle, "heart", "regular");
});

test("a disabled Toggle keeps the icon of its pressed state", async ({ page }) => {
  await expectIcon(page.getByTestId("disabled-pressed"), "heart", "fill");
  await expectIcon(page.getByTestId("disabled"), "heart", "regular");
});

test("a single-select ToggleGroup fills only the pressed item", async ({ page }) => {
  const group = page.getByTestId("single");
  const heart = group.getByRole("button", { name: "Heart" });
  const star = group.getByRole("button", { name: "Star" });
  await expectIcon(heart, "heart", "regular");
  await expectIcon(star, "star", "regular");

  await heart.click();
  await expectIcon(heart, "heart", "fill");
  await expectIcon(star, "star", "regular");

  await star.click();
  await expectIcon(heart, "heart", "regular");
  await expectIcon(star, "star", "fill");
});

test("a multiple-select ToggleGroup fills every pressed item", async ({ page }) => {
  const group = page.getByTestId("multiple");
  const heart = group.getByRole("button", { name: "Heart" });
  const star = group.getByRole("button", { name: "Star" });
  const resting = await heart.boundingBox();

  await heart.click();
  await star.click();
  await expectIcon(heart, "heart", "fill");
  await expectIcon(star, "star", "fill");
  expect(await heart.boundingBox()).toEqual(resting);

  await heart.click();
  await expectIcon(heart, "heart", "regular");
  await expectIcon(star, "star", "fill");
});

test("pressed and resting Toggles of each size have the same box", async ({ page }) => {
  const toggles = page.getByTestId("sizes").getByRole("button");
  await expect(toggles).toHaveCount(6);
  for (let index = 0; index < 6; index += 2) {
    const [resting, pressed] = [toggles.nth(index), toggles.nth(index + 1)];
    await expect(pressed).toHaveAttribute("aria-pressed", "true");
    await expectIcon(resting, "heart", "regular");
    await expectIcon(pressed, "heart", "fill");
    const [a, b] = [await resting.boundingBox(), await pressed.boundingBox()];
    expect([b!.width, b!.height]).toEqual([a!.width, a!.height]);
  }
});
