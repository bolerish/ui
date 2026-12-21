import { expect, test } from "@playwright/test";

type Kind = "dialog" | "drawer";

async function openAndClickBehind(
  page: import("@playwright/test").Page,
  kind: Kind,
  modal: string,
  extra = "",
) {
  await page.goto(`/?fixture=modal-behavior&kind=${kind}&modal=${modal}${extra}&motion=system`);
  await page.getByRole("button", { name: `Open ${kind}` }).click();
  const behind = page.locator("button", { hasText: /^Behind/ });
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.waitForTimeout(400);
  const box = (await behind.boundingBox())!;
  await page.mouse.click(box.x + 5, box.y + 5);
  return behind;
}

for (const kind of ["dialog", "drawer"] as const) {
  test(`${kind} modal={true} blocks the page behind it`, async ({ page }) => {
    const behind = await openAndClickBehind(page, kind, "true");
    await expect(behind).toHaveText("Behind 0");
    await expect(page.locator("[data-bolerish-modal-backdrop]")).toHaveCount(1);
  });

  for (const modal of ["false", "trap-focus"]) {
    test(`${kind} modal=${modal} dims nothing and lets clicks reach the page`, async ({ page }) => {
      await page.goto(`/?fixture=modal-behavior&kind=${kind}&modal=${modal}&motion=system`);
      await page.getByRole("button", { name: `Open ${kind}` }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await expect(page.locator("[data-bolerish-modal-backdrop]")).toHaveCount(0);
      const behind = page.locator("button", { hasText: /^Behind/ });
      const box = (await behind.boundingBox())!;
      await page.mouse.click(box.x + 5, box.y + 5);
      await expect(behind).toHaveText("Behind 1");
    });
  }
}

test("a non-modal drawer can still dim the page when asked to", async ({ page }) => {
  await page.goto("/?fixture=modal-behavior&kind=drawer&modal=false&overlay=visible&motion=system");
  await page.getByRole("button", { name: "Open drawer" }).click();
  await expect(page.locator("[data-slot='drawer-overlay']")).toBeVisible();
});
