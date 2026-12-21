import { expect, test } from "@playwright/test";

test("hover card puts the avatar beside the name with the description underneath", async ({
  page,
}) => {
  await page.goto("/docs/components/hover-card");
  await page.waitForLoadState("networkidle");
  const example = page.locator('[data-preview-name="hover-card--Default"]');
  await example.getByRole("link", { name: "@bolerish" }).hover();
  const title = page.getByText("@bolerish/ui", { exact: true }).filter({ visible: true });
  await expect(title).toBeVisible();
  const description = page
    .getByText("A calm, consistent design system for product experiences")
    .filter({ visible: true });
  const avatar = page.getByText("CA", { exact: true }).filter({ visible: true });

  const [avatarBox, titleBox, descriptionBox] = await Promise.all([
    avatar.boundingBox(),
    title.boundingBox(),
    description.boundingBox(),
  ]);
  expect(avatarBox && titleBox && descriptionBox).toBeTruthy();
  const avatarCenter = avatarBox!.y + avatarBox!.height / 2;
  const titleCenter = titleBox!.y + titleBox!.height / 2;
  expect(Math.abs(avatarCenter - titleCenter)).toBeLessThan(4);
  expect(titleBox!.x).toBeGreaterThan(avatarBox!.x + avatarBox!.width - 1);
  expect(descriptionBox!.y).toBeGreaterThanOrEqual(avatarBox!.y + avatarBox!.height - 1);
  expect(descriptionBox!.x).toBeLessThanOrEqual(avatarBox!.x + 1);
});
