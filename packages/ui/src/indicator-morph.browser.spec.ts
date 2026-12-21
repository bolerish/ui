import { expect, test } from "@playwright/test";

for (const [name, example, role] of [
  ["Checkbox", "checkbox", "checkbox"],
  ["Radio", "radio-group", "radio"],
] as const) {
  test(`${name} mark scales in and out instead of popping`, async ({ page }) => {
    await page.goto(`/?fixture=documentation&example=${example}&motion=system`);
    const control = page.getByTestId("documentation-example").getByRole(role).last();
    const transitioning = await control.evaluate(async (node) => {
      (node as HTMLElement).click();
      for (let frame = 0; frame < 3; frame++)
        await new Promise((resolve) => requestAnimationFrame(resolve));
      const mark = node.querySelector("[data-checked]") as HTMLElement;
      return mark
        .getAnimations()
        .map((animation) => (animation as CSSTransition).transitionProperty);
    });
    await expect(control).toBeChecked();
    expect(transitioning).toContain("transform");
    expect(transitioning).toContain("opacity");
  });

  test(`${name} mark does not scale for reduced motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/?fixture=documentation&example=${example}&motion=system`);
    const control = page.getByTestId("documentation-example").getByRole(role).last();
    await control.click();
    const mark = control.locator("[data-checked]").first();
    await expect(mark).toHaveCSS("transition-duration", "1e-05s");
  });
}
