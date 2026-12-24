import { test, expect } from "@playwright/test";

test("Accordion keeps its width when a panel with longer content opens", async ({ page }) => {
  await page.goto("/?fixture=accordion-width");
  const trigger = page.getByRole("button", { name: "Delivery" });
  const closedWidth = (await trigger.boundingBox())!.width;
  await trigger.click();
  await expect(page.getByText("Standard delivery")).toBeVisible();
  expect((await trigger.boundingBox())!.width).toBe(closedWidth);
});
