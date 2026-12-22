import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

import { expand } from "./expand.ts";
import type { State } from "./expand.ts";
import { specs } from "./specs.ts";

const fixedTime = new Date("2026-01-01T00:00:00.000Z");

for (const sheet of specs.flatMap(expand)) {
  test(sheet.id, async ({ page, baseURL }) => {
    const external: string[] = [];
    await page.route("**/*", (route) => {
      if (route.request().url().startsWith(baseURL!)) return route.continue();
      external.push(route.request().url());
      return route.abort();
    });
    await page.clock.setFixedTime(fixedTime);
    await page.addInitScript(() => {
      let seed = 1;
      Math.random = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
    });

    await page.goto(`/?fixture=visual&sheet=${sheet.id}&theme=${sheet.theme}`);
    const locator = page.locator(`[data-vrt-sheet="${sheet.id}"][data-vrt-ready]`);
    await expect(locator).toBeVisible();

    const fonts = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].map((face) => `${face.family} ${face.weight} ${face.status}`);
    });
    expect(fonts.length).toBeGreaterThan(0);
    expect(fonts.filter((face) => !face.endsWith(" loaded"))).toEqual([]);
    await page.addStyleTag({
      content: "*, ::before, ::after { animation: none !important; transition: none !important; }",
    });
    const hidden = await page.addStyleTag({
      content: "[data-vrt-sheet] { display: none !important; }",
    });
    if (sheet.state !== "rest") await forcePseudoState(page, sheet.state);
    await hidden.evaluate((style) => style.parentNode!.removeChild(style));

    expect(external).toEqual([]);
    await expect(locator).toHaveScreenshot(`${sheet.id}.png`);
  });
}

async function forcePseudoState(page: Page, state: Exclude<State, "rest">) {
  await page.addStyleTag({ content: `[data-vrt-target]:${state} { --vrt-state: ${state}; }` });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("DOM.enable");
  await cdp.send("CSS.enable");
  const { root } = await cdp.send("DOM.getDocument", { depth: 0 });
  const { nodeIds } = await cdp.send("DOM.querySelectorAll", {
    nodeId: root.nodeId,
    selector: "[data-vrt-target]",
  });
  for (const nodeId of nodeIds)
    await cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: [state] });
  const matched = await page
    .locator("[data-vrt-target]")
    .evaluateAll((targets) =>
      targets.map((target) => getComputedStyle(target).getPropertyValue("--vrt-state")),
    );
  expect(matched.length).toBeGreaterThan(0);
  expect(matched).toEqual(matched.map(() => state));
}
