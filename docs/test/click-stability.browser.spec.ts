import { expect, test, type Locator } from "@playwright/test";

async function controlBoxes(scope: Locator) {
  return scope.locator("button, output").evaluateAll((nodes) =>
    nodes.map((node) => {
      const { x, y, width, height } = node.getBoundingClientRect();
      return [x, y, width, height].map(Math.round);
    }),
  );
}

async function expectStable(scope: Locator, click: () => Promise<void>) {
  await scope.scrollIntoViewIfNeeded();
  const before = await controlBoxes(scope);
  await click();
  await expect.poll(() => controlBoxes(scope)).toEqual(before);
}

for (const width of [1280, 390]) {
  test(`state examples keep their layout when state text changes at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/docs/foundations/state");
    await page.waitForLoadState("networkidle");

    const interaction = page.locator('[data-preview-name="state--InteractionExample"]');
    const pin = interaction.getByRole("button", { name: "Pin project", exact: true });
    await expectStable(interaction, () => pin.click());
    await expect(pin).toHaveAttribute("aria-pressed", "true");

    const drag = page.getByRole("region", { name: "Drag roles" });
    const moving = drag.getByRole("listitem").filter({ hasText: "Inbox" }).getByText("— Moving");
    await expect(moving).toBeHidden();
    await expectStable(drag, () =>
      drag.getByRole("button", { name: "Move Inbox", exact: true }).click(),
    );
    await expect(moving).toBeVisible();
    await expect(drag.locator("output")).toHaveText(/^Moving Inbox\./);
  });
}

test("the Snackbar example toggles its status without resizing the control", async ({ page }) => {
  await page.goto("/docs/components/snackbar");
  await page.waitForLoadState("networkidle");
  const example = page.locator('[data-preview-name="snackbar--Default"]');
  const control = example.getByRole("button", { name: "Show status", exact: true });
  await expectStable(example, () => control.click());
  await expect(control).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.locator("[data-bolerish-status-pill]", { hasText: "Operational" }),
  ).toBeVisible();
  await expectStable(example, () => control.click());
  await expect(control).toHaveAttribute("aria-pressed", "false");
});
