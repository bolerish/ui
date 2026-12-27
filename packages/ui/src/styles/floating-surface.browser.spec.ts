import { expect, test } from "@playwright/test";

import { openedExamples } from "../../test/browser/example-coverage";

for (const theme of ["light", "dark"]) {
  for (const [name, opening] of Object.entries(openedExamples)) {
    if ("material" in opening && opening.material === "opaque") continue;
    test(`${theme} ${name} retains an opaque panel`, async ({ page }) => {
      await page.goto(`/?fixture=documentation&example=${name}&theme=${theme}`);
      if (opening.action === "fill")
        await page.getByRole("combobox", { name: opening.name }).fill("Re");
      else if (opening.action === "combobox")
        await page.getByRole("combobox", { name: opening.name }).click();
      else if (opening.action === "context")
        await page.getByText(opening.name, { exact: true }).click({ button: "right" });
      else if (opening.action === "menu")
        await page.getByRole("menuitem", { name: opening.name, exact: true }).click();
      else if (opening.action === "hover-link")
        await page.getByRole("link", { name: opening.name, exact: true }).hover();
      else if (opening.action === "hover")
        await page.getByRole("button", { name: opening.name, exact: true }).hover();
      else await page.getByRole("button", { name: opening.name, exact: true }).click();

      const content =
        name === "hover-card"
          ? page.getByText("A calm, consistent design system", { exact: false })
          : page.locator(opening.target).first();
      await expect(content).toBeVisible();
      await content.evaluate((node) => {
        const context = document.createElement("canvas").getContext("2d")!;
        for (
          let current: Element | null = node;
          current && current !== document.body;
          current = current.parentElement
        ) {
          context.clearRect(0, 0, 1, 1);
          context.fillStyle = getComputedStyle(current).backgroundColor;
          context.fillRect(0, 0, 1, 1);
          if (context.getImageData(0, 0, 1, 1).data[3] === 255) {
            current.setAttribute("data-tested-floating-surface", "");
            return;
          }
        }
        throw new Error("Opened content has no opaque panel");
      });
      const popup = page.locator("[data-tested-floating-surface]");
      await expect(popup).toHaveCSS("opacity", "1");
      await expect(popup).toHaveCSS("backdrop-filter", "none");
      if (theme === "light") {
        await page.emulateMedia({ forcedColors: "active" });
        await expect(popup).toHaveCSS("box-shadow", "none");
      }
    });
  }
}
