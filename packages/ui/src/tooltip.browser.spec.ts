import { expect, test } from "@playwright/test";

for (const [query, delay] of [
  ["", 150],
  ["&provider=500", 500],
  ["&provider=500&trigger=20", 20],
] as const) {
  test(`Tooltip honors its ${delay}ms opening delay (${query || "default"})`, async ({ page }) => {
    await page.goto(`/?fixture=tooltip-delay${query}`);
    const trigger = page.getByRole("button", { name: "Timing help" });
    await expect(trigger).toBeVisible();
    // A paused clock measures the delay itself, not how fast the machine runs.
    await page.clock.install();
    await page.clock.pauseAt(new Date(Date.now() + 1000));
    await trigger.hover();
    await page.clock.runFor(delay - 10);
    await expect(page.getByRole("tooltip")).toHaveCount(0);
    await page.clock.runFor(20);
    await expect(page.getByRole("tooltip")).toBeVisible();
  });
}
