import { expect, test, type Locator } from "@playwright/test";

const zincTone = { hue: 286, hueTolerance: 10, maxChroma: 0.006 };
const neutralSurfaceChroma = { light: 0.0015, dark: 0.003 };

function renderedOklch(locator: Locator) {
  return locator.evaluate((element) => {
    const probe = document.createElement("span");
    probe.style.color = `oklch(from ${getComputedStyle(element).backgroundColor} l c h)`;
    document.body.append(probe);
    const [, chroma, hue] = getComputedStyle(probe).color.slice(6, -1).split(" ");
    probe.remove();
    return { chroma: Number(chroma), hue: Number(hue) };
  });
}

for (const theme of ["light", "dark"] as const) {
  test(`${theme}: selected, pressed and unavailable fills render neutral, not blue-tinted`, async ({
    page,
  }) => {
    await page.goto(`/?fixture=neutral-fills&theme=${theme}`);
    const fills = page
      .locator('[aria-pressed="true"], [aria-current="page"]')
      .or(page.getByRole("button", { name: "Unavailable", exact: true }));
    await expect(fills).toHaveCount(11);
    for (const fill of await fills.all()) {
      const { chroma, hue } = await renderedOklch(fill);
      const name = `${await fill.textContent()} (C ${chroma}, h ${hue})`;
      expect(chroma, name).toBeLessThanOrEqual(zincTone.maxChroma);
      if (chroma > neutralSurfaceChroma[theme])
        expect(Math.abs(hue - zincTone.hue), name).toBeLessThanOrEqual(zincTone.hueTolerance);
    }
  });
}
