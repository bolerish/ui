import { expect, test } from "@playwright/test";

for (const [query, delay] of [
  ["", 150],
  ["&trigger=500", 500],
] as const) {
  test(`HoverCard honors its ${delay}ms hover delay`, async ({ page }) => {
    await page.goto(`/?fixture=hover-card-delay${query}`);
    await page.evaluate(() => {
      document.documentElement.dataset.bolerishMotion = "on";
    });
    const trigger = page.getByText("Preview destination", { exact: true });
    await expect(trigger).toBeVisible();
    // A paused clock measures the delay itself, not how fast the machine runs.
    await page.clock.install();
    await page.clock.pauseAt(new Date(Date.now() + 1000));
    await trigger.hover();
    const popup = page.getByText("Destination details", { exact: true });
    await page.clock.runFor(delay - 10);
    await expect(popup).toHaveCount(0);
    await page.clock.runFor(20);
    await expect(popup).toBeVisible();
    // The opening style ends on an animation frame, which the paused clock holds back.
    await page.clock.resume();
    await expect(popup).toHaveCSS("transition-duration", "0.12s");
  });
}
