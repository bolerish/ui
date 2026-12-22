import { expect, test } from "@playwright/test";

test("secondary buttons have no border while outline buttons keep theirs", async ({ page }) => {
  await page.goto("/?fixture=secondary");
  for (const name of ["Preview", "Unavailable"]) {
    await expect(page.getByRole("button", { name })).toHaveCSS(
      "border-top-color",
      "rgba(0, 0, 0, 0)",
    );
  }
  await expect(page.getByRole("button", { name: "Outlined" })).not.toHaveCSS(
    "border-top-color",
    "rgba(0, 0, 0, 0)",
  );
});
