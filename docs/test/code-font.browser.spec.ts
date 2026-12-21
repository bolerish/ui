import { expect, test } from "@playwright/test";

test("code blocks render in the bundled Geist Mono face", async ({ page }) => {
  await page.goto("/docs/components/input");
  await page.waitForLoadState("networkidle");
  const example = page.locator('[data-preview-name="input--Default"]');
  await example.getByRole("button", { name: "Code", exact: true }).click();
  const code = example.locator("pre");
  await expect(code).toBeVisible();

  await expect(code).toHaveCSS("font-family", /^"Geist Mono"/);
  await expect(code.locator("code").first()).toHaveCSS("font-family", /^"Geist Mono"/);
  const loaded = await page.evaluate(async () => {
    await document.fonts.load('400 14px "Geist Mono"');
    return document.fonts.check('400 14px "Geist Mono"');
  });
  expect(loaded).toBe(true);
  const faces = await page.evaluate(() =>
    [...document.fonts].filter((face) => face.family.includes("Geist Mono")).map((f) => f.status),
  );
  expect(faces).toContain("loaded");
});

test("inline code and the file's /fonts asset are served", async ({ page, request }) => {
  const font = await request.get("/fonts/geist-mono/GeistMono-Medium.woff2");
  expect(font.ok()).toBe(true);
  await page.goto("/docs/components/input");
  const inline = page.locator("main :not(pre) > code:visible").first();
  await expect(inline).toHaveCSS("font-family", /Geist Mono/);
});
