import { expect, test } from "@playwright/test";

const url = (example: string) => `/?fixture=documentation&example=${example}&motion=system`;

for (const [name, example, role] of [
  ["Button", "button", "button"],
  ["Input", "input", "textbox"],
  ["Textarea", "textarea", "textbox"],
  ["Checkbox", "checkbox", "checkbox"],
  ["Switch", "switch", "switch"],
  ["Link", "link", "link"],
  ["Tabs", "tabs", "tab"],
  ["Toggle", "toggle", "button"],
  ["Select", "select", "combobox"],
  ["DatePicker", "date-picker", "button"],
  ["NativeSelect", "native-select", "combobox"],
  ["InputOTP", "input-otp", "textbox"],
] as const) {
  test(`${name} focus ring fades in instead of appearing at once`, async ({ page }) => {
    await page.goto(url(example));
    const control = page.getByTestId("documentation-example").getByRole(role).first();
    const idle = await control.evaluate((node) => {
      const style = getComputedStyle(node);
      return { color: style.outlineColor, style: style.outlineStyle, offset: style.outlineOffset };
    });
    expect(idle.color).toBe("rgba(0, 0, 0, 0)");
    const ringTransitions = await control.evaluate(async (node) => {
      (node as HTMLElement).focus({ focusVisible: true } as FocusOptions);
      await new Promise((resolve) => requestAnimationFrame(resolve));
      return node
        .getAnimations()
        .map((animation) => (animation as CSSTransition).transitionProperty);
    });
    expect(ringTransitions).toContain("outline-color");
    expect(ringTransitions).toContain("outline-offset");
    await expect
      .poll(() => control.evaluate((node) => getComputedStyle(node).outlineColor))
      .not.toBe("rgba(0, 0, 0, 0)");
    await expect(control).toHaveCSS("outline-style", "solid");
    await expect(control).toHaveCSS("outline-width", "2px");
  });

  test(`${name} focus ring fades out on blur`, async ({ page }) => {
    await page.goto(url(example));
    const control = page.getByTestId("documentation-example").getByRole(role).first();
    const fading = await control.evaluate(async (node) => {
      (node as HTMLElement).focus({ focusVisible: true } as FocusOptions);
      await new Promise((resolve) => setTimeout(resolve, 400));
      (node as HTMLElement).blur();
      await new Promise((resolve) => requestAnimationFrame(resolve));
      return node
        .getAnimations()
        .map((animation) => (animation as CSSTransition).transitionProperty);
    });
    expect(fading).toContain("outline-color");
  });
}

for (const [name, example, role] of [
  ["Combobox", "combobox", "combobox"],
  ["InputGroup", "input-group", "textbox"],
] as const) {
  test(`${name} focus ring fades in and out on the wrapper`, async ({ page }) => {
    await page.goto(url(example));
    const input = page.getByTestId("documentation-example").getByRole(role).first();
    const wrapper = input.locator("xpath=..");
    await expect(wrapper).toHaveCSS("outline-color", "rgba(0, 0, 0, 0)");
    const fadingIn = await input.evaluate(async (node) => {
      (node as HTMLElement).focus({ focusVisible: true } as FocusOptions);
      await new Promise((resolve) => requestAnimationFrame(resolve));
      return node
        .parentElement!.getAnimations()
        .map((animation) => (animation as CSSTransition).transitionProperty);
    });
    expect(fadingIn).toContain("outline-color");
    await expect
      .poll(() => wrapper.evaluate((node) => getComputedStyle(node).outlineColor))
      .not.toBe("rgba(0, 0, 0, 0)");
    await expect(wrapper).toHaveCSS("outline-style", "solid");
    const fadingOut = await input.evaluate(async (node) => {
      await new Promise((resolve) => setTimeout(resolve, 400));
      (node as HTMLElement).blur();
      await new Promise((resolve) => requestAnimationFrame(resolve));
      return node
        .parentElement!.getAnimations()
        .map((animation) => (animation as CSSTransition).transitionProperty);
    });
    expect(fadingOut).toContain("outline-color");
  });
}

test("Slider thumb shows a focus ring for keyboard users", async ({ page }) => {
  await page.goto(url("slider"));
  const root = page.getByTestId("documentation-example");
  const thumb = root.locator("[data-index]").first();
  await expect(thumb).toHaveCSS("outline-color", "rgba(0, 0, 0, 0)");
  await root.getByRole("slider").first().focus();
  await page.keyboard.press("ArrowRight");
  await expect
    .poll(() => thumb.evaluate((node) => getComputedStyle(node).outlineColor))
    .not.toBe("rgba(0, 0, 0, 0)");
  await expect(thumb).toHaveCSS("outline-style", "solid");
});

for (const [name, example, role] of [
  ["Select", "select", "combobox"],
  ["DatePicker", "date-picker", "button"],
] as const) {
  test(`${name} keeps its focus ring while its popup is open`, async ({ page }) => {
    await page.goto(url(example));
    const trigger = page.getByTestId("documentation-example").getByRole(role).first();
    await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect
      .poll(() => trigger.evaluate((node) => getComputedStyle(node).outlineColor))
      .not.toBe("rgba(0, 0, 0, 0)");
    await expect(trigger).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Escape");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
}
