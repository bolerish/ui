import { readdirSync, existsSync } from "node:fs";

import { expect, test, type Locator } from "@playwright/test";

/**
 * CI narrows the loops over component pages to the pages a change can affect, as a JSON array of
 * slugs in DOCS_COMPONENT_PAGES. Unset, or the "null" a full run passes, means every page.
 */
function inScope(slugs: readonly string[]) {
  const raw = process.env.DOCS_COMPONENT_PAGES;
  const scope: string[] | null = raw ? JSON.parse(raw) : null;
  if (!scope) return slugs;
  const only = new Set(scope);
  return slugs.filter((slug) => only.has(slug));
}

/**
 * Waits until React can handle events on the element. Pages with several iframes need this instead
 * of "networkidle", which Playwright may never report after a frame goes quiet and then sends one
 * more short request.
 */
async function expectHydrated(locator: Locator) {
  await expect
    .poll(
      () =>
        locator.evaluate((element) =>
          Object.keys(element).some((key) => key.startsWith("__reactProps$")),
        ),
      { timeout: 30_000 },
    )
    .toBe(true);
}

test("component code shows and copies usage without preview scaffolding", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/docs/components/input");
  await page.waitForLoadState("networkidle");
  const example = page.locator('[data-preview-name="input--Default"]');
  await example.getByRole("button", { name: "Code", exact: true }).click();
  const code = example.locator("pre");
  await expect(code).toBeVisible();
  await expect(code).toContainText(
    '<Input aria-label="Email" placeholder="name@example.com" type="email" />',
  );
  await page.bringToFront();
  await example.getByRole("button", { name: "Copy code", exact: true }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(
    copied === '<Input aria-label="Email" placeholder="name@example.com" type="email" />',
  ).toBe(true);
});

test("every prop value renders a component in the generated documents", async ({ page }) => {
  await page.goto("/docs/components/button");
  const root = new URL("../src/docs/_content/components/", import.meta.url);
  const slugs = inScope(
    readdirSync(root).filter((slug) => existsSync(new URL(`${slug}/Props.tsx`, root))),
  );
  const failures = await page.evaluate(async (slugs) => {
    const failures: string[] = [];
    for (const slug of slugs) {
      const response = await fetch(`/docs/components/${slug}`);
      if (!response.ok) {
        failures.push(`${slug}: ${response.status}`);
        continue;
      }
      const document = new DOMParser().parseFromString(await response.text(), "text/html");
      const props = [...document.querySelectorAll("h3[id]")];
      const headings = props.map((node) => node.textContent ?? "");
      if (!headings.length || headings.join("|") !== [...headings].sort().join("|"))
        failures.push(`${slug}: prop ordering`);
      for (const table of document.querySelectorAll(
        'section[aria-label="Documentation table"] > table',
      )) {
        // A hand-written table above the props, such as Toggle's icon props, holds no previews.
        if (!props[0] || table.compareDocumentPosition(props[0]) & Node.DOCUMENT_POSITION_FOLLOWING)
          continue;
        const headers = [...table.querySelectorAll(":scope > thead > tr > th")].map(
          (node) => node.textContent,
        );
        if (headers.join("|") !== "Value|Preview") failures.push(`${slug}: table headers`);
        for (const row of table.querySelectorAll(":scope > tbody > tr")) {
          const cells = row.querySelectorAll(":scope > td");
          if (cells.length !== 2 || !cells[1].children.length)
            failures.push(`${slug}: empty preview for ${cells[0]?.textContent}`);
        }
      }
    }
    return failures;
  }, slugs);
  expect(failures).toEqual([]);
});

test("a Snackbar position can be shown from its value row", async ({ page }) => {
  await page.goto("/docs/components/snackbar");
  await page.waitForLoadState("networkidle");
  const table = page
    .getByRole("heading", { name: "position", exact: true })
    .locator("xpath=following::table[1]");
  await table.getByRole("button", { name: "Show top-left", exact: true }).click();
  const message = page.locator('[data-bolerish-status-position="top-left"] [data-visible="true"]');
  await expect(message).toBeVisible();
});

test("Toast position samples use separate viewports without code tabs", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "bolerish-preview-tabs",
      JSON.stringify({ "toast--PositionTopLeft": "code" }),
    ),
  );
  await page.goto("/docs/components/toast");
  const table = page
    .getByRole("heading", { name: "position", exact: true })
    .locator("xpath=following::table[1]");
  await expect(table.locator("iframe")).toHaveCount(6);
  await expectHydrated(table);
  await expect(table.getByRole("button", { name: "Code", exact: true })).toHaveCount(0);
  const frame = table.frameLocator('iframe[title="toast--PositionTopLeft"]');
  const cell = table.locator("tbody tr td").nth(1);
  expect(await frame.locator("html").evaluate(() => window.innerWidth)).toBeLessThanOrEqual(
    (await cell.boundingBox())!.width,
  );
  const show = frame.getByRole("button", { name: "Show top-left", exact: true });
  await expectHydrated(show);
  await show.click();
  await expect(frame.getByText("Saved.", { exact: true })).toBeVisible();
});

test("AspectRatio rows show the requested proportions after images load", async ({ page }) => {
  await page.goto("/docs/components/aspect-ratio");
  await page.waitForLoadState("networkidle");
  const table = page
    .getByRole("heading", { name: "ratio", exact: true })
    .locator("xpath=following::table[1]");
  const previews = table.locator("tbody tr figure > div");
  await expect(previews).toHaveCount(3);
  for (const [index, ratio] of [1, 4 / 3, 16 / 9].entries()) {
    const preview = previews.nth(index);
    await preview.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        preview
          .locator("img")
          .evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0),
      )
      .toBe(true);
    const bounds = await preview.boundingBox();
    expect(bounds!.width / bounds!.height).toBeCloseTo(ratio, 1);
  }
});

test("dropdown trigger renders one button and opens the menu", async ({ page }) => {
  await page.goto("/docs/components/dropdown-menu");
  await page.waitForLoadState("networkidle");
  const example = page.locator('[data-preview-name="dropdown-menu--Default"]');
  const trigger = example.getByRole("button", { name: "Project actions", exact: true });
  await expect(trigger).toHaveCount(1);
  await expect(trigger.locator("button")).toHaveCount(0);
  await trigger.click();
  await expect(page.getByRole("menuitem", { name: "Rename" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("Props attributes appear as nested TOC links and navigate to their headings", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/docs/components/button");
  await page.waitForLoadState("networkidle");
  const toc = page.getByRole("navigation", { name: "On this page", exact: true });
  const props = toc.getByRole("link", { name: "Props", exact: true }).locator("..");
  const heading = page.getByRole("heading", { name: "variant", exact: true });
  const id = await heading.getAttribute("id");
  await props.getByRole("link", { name: "variant", exact: true }).click();
  expect(new URL(page.url()).hash).toBe(`#${id}`);
  await expect(heading).toBeInViewport();
});

test("prop value captions sit under their previews, share rows when they fit, and never scroll sideways", async ({
  page,
}) => {
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const slug of inScope(["drawer", "accordion", "calendar", "carousel", "toast"])) {
      await page.goto(`/docs/components/${slug}`);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const tables = page.locator('[data-docs="props-table"]');
      const layouts = await tables.evaluateAll((nodes) =>
        nodes.map((node) => {
          const [value, preview] = [
            ...node.querySelectorAll(":scope > tbody > tr:first-child > td"),
          ].map((cell) => cell.getBoundingClientRect().toJSON() as DOMRect);
          return { value, preview, fits: node.scrollWidth <= node.clientWidth + 1 };
        }),
      );
      expect(layouts.length).toBeGreaterThan(0);
      for (const { value, preview, fits } of layouts) {
        expect(value.x + value.width / 2).toBeCloseTo(preview.x + preview.width / 2, 0);
        expect(value.y).toBeGreaterThanOrEqual(preview.y + preview.height - 1);
        expect(fits).toBe(true);
      }
      if (slug === "accordion") {
        const table = tables.last();
        const row = table.locator("tbody tr").first();
        const cell = row.locator(":scope > td").nth(1);
        const before = (await cell.boundingBox())!;
        const height = (await row.boundingBox())!.height;
        const trigger = row.getByRole("button", { name: "First item", exact: true });
        await expectHydrated(trigger);
        await trigger.click();
        await expect(row.getByText("First item details.", { exact: true })).toBeVisible();
        await expect.poll(async () => (await row.boundingBox())!.height).toBeGreaterThan(height);
        const after = (await cell.boundingBox())!;
        expect(after.x).toBeCloseTo(before.x, 0);
        expect(after.width).toBeCloseTo(before.width, 0);
      }
    }
  }
});

test("all component prop tables fit a narrow viewport", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  const root = new URL("../src/docs/_content/components/", import.meta.url);
  const slugs = inScope(
    readdirSync(root).filter((slug) => existsSync(new URL(`${slug}/Props.tsx`, root))),
  );
  for (const slug of slugs) {
    await page.goto(`/docs/components/${slug}`);
    const tables = page.locator('[data-docs="props-table"]');
    await expect(tables.first()).toBeVisible();
    const overflowing = await tables.evaluateAll((nodes) =>
      nodes
        .filter(
          (node) =>
            node.scrollWidth > node.clientWidth + 1 ||
            [...node.querySelectorAll("tbody > tr > td")].some(
              (cell) => cell.scrollWidth > cell.clientWidth + 1,
            ),
        )
        .map((node) => node.previousElementSibling?.textContent),
    );
    expect(overflowing, slug).toEqual([]);
  }
});

test("prop values share one row in a panel that matches the preview canvas", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/docs/components/button");
  await page.waitForLoadState("networkidle");
  const canvas = page.locator('[data-docs="preview-canvas"]').first();
  const variant = page
    .getByRole("heading", { name: "variant", exact: true })
    .locator("xpath=following::*[@data-docs='props-panel'][1]");
  for (const property of [
    "border-top-color",
    "border-top-width",
    "border-top-left-radius",
    "background-color",
  ])
    await expect(variant).toHaveCSS(
      property,
      await canvas.evaluate(
        (node, name) => getComputedStyle(node).getPropertyValue(name),
        property,
      ),
    );
  await expect(variant.getByRole("table")).toHaveCount(1);
  await expect(variant.getByRole("button", { name: "Save", exact: true })).toHaveCount(5);
  const tops = await variant
    .locator("tbody tr")
    .evaluateAll((rows) => rows.map((row) => row.getBoundingClientRect().y));
  for (const top of tops) expect(top).toBeCloseTo(tops[0]!, 0);
});

test("non-string prop values read as JSX expressions", async ({ page }) => {
  await page.goto("/docs/components/aspect-ratio");
  await expect(page.locator('[data-docs="props-table"] tbody td:first-child code')).toHaveText([
    "ratio={1}",
    "ratio={4 / 3}",
    "ratio={16 / 9}",
  ]);
  await page.goto("/docs/components/dialog");
  await expect(
    page
      .getByRole("heading", { name: "modal", exact: true })
      .locator("xpath=following::table[1]")
      .locator("tbody td:first-child code"),
  ).toHaveText(["modal={false}", "modal", 'modal="trap-focus"']);
});

test("prop tables expose their column headers to assistive technology", async ({ page }) => {
  await page.goto("/docs/components/button");
  const table = page.getByRole("table").first();
  await expect(table.getByRole("columnheader", { name: "Value" })).toHaveCount(1);
});
