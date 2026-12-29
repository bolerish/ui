import { expect, test } from "@playwright/test";

async function centerOffset(
  outer: import("@playwright/test").Locator,
  inner: import("@playwright/test").Locator,
) {
  const [o, i] = await Promise.all([outer.boundingBox(), inner.boundingBox()]);
  return {
    dx: i!.x + i!.width / 2 - (o!.x + o!.width / 2),
    dy: i!.y + i!.height / 2 - (o!.y + o!.height / 2),
    inner: i!,
    outer: o!,
  };
}

for (const slug of ["radio-group", "tabs", "select", "native-select", "collapsible", "table"]) {
  test(`${slug} preview content sits in the middle of the canvas`, async ({ page }) => {
    await page.goto(`/docs/components/${slug}`);
    const canvas = page.locator("[data-docs=preview-canvas]").first();
    const content = canvas.locator("[data-example-name] > div").first();
    await expect(content).toBeVisible();
    const { dx, dy, inner, outer } = await centerOffset(canvas, content);
    expect(Math.abs(dx)).toBeLessThan(2);
    expect(Math.abs(dy)).toBeLessThan(2);
    expect(inner.width).toBeLessThan(outer.width - 120);
  });
}

test("prop value previews shrink to their content and stay centered in each column", async ({
  page,
}) => {
  await page.goto("/docs/components/tabs");
  const cell = page.locator("[data-docs=props-cell]").first();
  await cell.scrollIntoViewIfNeeded();
  await expect(cell).toBeVisible();
  const { dx, inner, outer } = await centerOffset(cell.locator(".."), cell);
  expect(Math.abs(dx)).toBeLessThan(2);
  expect(inner.width).toBeLessThan(outer.width - 20);
});

test("width-only components keep a usable width in previews", async ({ page }) => {
  await page.goto("/docs/components/progress");
  const bar = page.locator("[data-docs=preview-canvas] [role=progressbar]").first();
  await expect(bar).toBeVisible();
  expect((await bar.boundingBox())!.width).toBeGreaterThanOrEqual(200);

  await page.goto("/docs/components/slider");
  const slider = page.locator("[data-docs=preview-canvas] [data-orientation=horizontal]").first();
  await expect(slider).toBeVisible();
  expect((await slider.boundingBox())!.width).toBeGreaterThanOrEqual(200);

  const cell = page.locator("[data-docs=props-cell]").first();
  await cell.scrollIntoViewIfNeeded();
  expect((await cell.boundingBox())!.width).toBeGreaterThanOrEqual(120);
});

test("the floating toolbar preview is wide enough to show every control", async ({ page }) => {
  await page.goto("/docs/components/floating-toolbar");
  const toolbar = page.locator("[data-docs=preview-canvas] [role=toolbar]").first();
  await expect(toolbar).toBeVisible();
  expect(await toolbar.evaluate((node) => node.scrollWidth - node.clientWidth)).toBe(0);
});
