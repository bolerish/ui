import { test, expect } from "@playwright/test";

for (const [path, saved] of [
  ["/", false],
  ["/ko", true],
] as const) {
  test(`critical initial gallery survives hydration ${path}/${saved ? "saved" : "default"}`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    if (saved)
      await page.context().addCookies([
        {
          name: "bolerish-docs-settings",
          value: encodeURIComponent(JSON.stringify({ colorMode: "dark" })),
          url: test.info().project.use.baseURL!,
        },
      ]);
    await page.addInitScript(() => {
      const state = window as Window & { initialGallery?: Element; initialField?: Element };
      const observer = new MutationObserver(() => {
        const gallery = document.querySelector("[data-docs=home-gallery]");
        const field = gallery?.querySelector('input:not([type="hidden"])');
        if (gallery && field && !gallery.closest("[hidden]")) {
          state.initialGallery = gallery;
          state.initialField = field;
          observer.disconnect();
        }
      });
      observer.observe(document, { childList: true, subtree: true });
    });
    let release!: () => void;
    const blocked = new Promise<void>((resolve) => {
      release = resolve;
    });
    const request = page.waitForRequest("**/assets/AccountCreationForm-*.js", { timeout: 10000 });
    await page.route("**/assets/AccountCreationForm-*.js", async (route) => {
      await blocked;
      await route.continue();
    });
    try {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await request;
      await page.evaluate(
        () =>
          new Promise<void>((resolve) => {
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
          }),
      );
      await expect(page.locator("[data-docs=gallery-item]").first()).toBeVisible();
    } finally {
      release();
    }
    await page.waitForLoadState("networkidle");
    await expect(page.locator("html")).toHaveAttribute(
      "data-bolerish-theme",
      saved ? "dark" : "light",
    );

    expect(
      await page.evaluate(() => {
        const state = window as Window & { initialGallery?: Element; initialField?: Element };
        const current = document.querySelector("[data-docs=home-gallery]");
        return (
          state.initialGallery?.isConnected &&
          state.initialGallery === current &&
          state.initialField === current?.querySelector('input:not([type="hidden"])')
        );
      }),
    ).toBe(true);
    expect(errors).toEqual([]);
    await page.getByRole("button", { name: "Theme:", exact: false }).click();
    expect(
      await page.locator("[data-docs=home-gallery]").evaluate((node) => {
        const state = window as Window & { initialGallery?: Element; initialField?: Element };
        return (
          node === state.initialGallery &&
          node.querySelector('input:not([type="hidden"])') === state.initialField
        );
      }),
    ).toBe(true);
  });
}

test("critical home chunk failure after navigation shows the retry interface", async ({ page }) => {
  await page.route("**/assets/AccountCreationForm-*.js", (route) => route.abort());
  await page.goto("/docs/getting-started", { waitUntil: "networkidle" });
  await page.locator('a[href="/"]').first().click();
  await expect(page.getByText("Could not load this page", { exact: true })).toBeVisible({
    timeout: 7000,
  });
  await expect(page.getByRole("button", { name: "Try again", exact: true })).toBeVisible();
});

const pageChunks = /\/assets\/(?!index-|rolldown-runtime-)[^/]+\.js/;

for (const path of ["/docs/components/button", "/docs/getting-started", "/"]) {
  test(`critical prerendered page survives a dropped connection ${path}`, async ({ page }) => {
    let blocked = 0;
    await page.route(pageChunks, (route) => {
      blocked++;
      return route.abort("connectionreset");
    });
    await page.goto(path);
    const text = await page.locator("main").innerText({ timeout: 5000 });
    const links = await page.locator("main a[href]").count();
    expect(text.length).toBeGreaterThan(100);
    expect(links).toBeGreaterThan(0);

    // Time for the failed imports to reject and for the first retry.
    await page.waitForTimeout(2500);
    expect(blocked).toBeGreaterThan(0);
    expect(await page.locator("main").innerText()).toBe(text);
    expect(await page.locator("main a[href]").count()).toBe(links);

    await page.evaluate(() => window.scrollTo(0, 300));
    const scrolled = await page.evaluate(() => window.scrollY);
    expect(scrolled).toBeGreaterThan(0);
    await page.unroute(pageChunks);

    const theme = page.getByRole("button", { name: "Theme:", exact: false });
    const initialLabel = await theme.getAttribute("aria-label");
    await expect(async () => {
      await theme.click({ timeout: 1000 });
      expect(await theme.getAttribute("aria-label")).not.toBe(initialLabel);
    }).toPass({ timeout: 40000 });
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - scrolled)).toBeLessThan(5);
  });
}

test("critical removed chunk reloads once and leaves working links", async ({ page }) => {
  let documents = 0;
  page.on("request", (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) documents++;
  });
  await page.route(pageChunks, (route) => route.fulfill({ status: 404, body: "" }));
  await page.goto("/docs/components/button");
  await expect.poll(() => documents).toBe(2);
  // Time for the reloaded page to run its first retries.
  await page.waitForTimeout(4000);
  expect(documents).toBe(2);
  await expect(page.locator("[data-docs=document] h1")).toHaveText("Button");

  const next = page.locator("[data-docs=document-pager] a").last();
  const target = await next.getAttribute("href");
  await next.click();
  await expect(page).toHaveURL(target!);
  await expect(page.locator("[data-docs=document] h1")).toBeVisible();
});

test("recovery does not reload over text the reader typed", async ({ page }) => {
  await page.route(pageChunks, (route) => route.abort("connectionreset"));
  await page.goto("/");
  const field = page.locator("[data-docs=home-gallery] input[type=email]").first();
  await field.fill("reader@example.com", { timeout: 5000 });
  await page.evaluate(() => {
    (window as Window & { sameDocument?: boolean }).sameDocument = true;
  });
  const refetched = page.waitForResponse(pageChunks, { timeout: 40000 });
  await page.unroute(pageChunks);
  await refetched;
  await page.waitForTimeout(3000);
  expect(
    await page.evaluate(() => (window as Window & { sameDocument?: boolean }).sameDocument),
  ).toBe(true);
  await expect(field).toHaveValue("reader@example.com");
});

test("critical document entry does not download home examples", async ({ page }) => {
  const examples: string[] = [];
  page.on("request", (request) => {
    if (/\/AccountCreationForm-[^/]+\.js/.test(request.url())) examples.push(request.url());
  });
  await page.goto("/docs/getting-started");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("[data-docs=document] h1")).toBeVisible();
  expect(examples).toEqual([]);
});

for (const path of [
  "/docs/components/toggle",
  "/docs/foundations/overview",
  "/docs/installation/ko",
]) {
  test(`SSG document DOM survives hydration ${path}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.context().addCookies([
      {
        name: "bolerish-docs-settings",
        value: encodeURIComponent(JSON.stringify({ colorMode: "system" })),
        url: test.info().project.use.baseURL!,
      },
    ]);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript(() => {
      const state = window as Window & {
        firstDocument?: Element;
        missingDocumentFrames?: number;
        documentFrames?: number;
      };
      state.missingDocumentFrames = 0;
      state.documentFrames = 0;
      function sample() {
        const article = document.querySelector("article[data-docs=document]");
        if (article && !state.firstDocument) state.firstDocument = article;
        if (state.firstDocument) {
          state.documentFrames!++;
          if (!article) state.missingDocumentFrames!++;
        }
        requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
    });
    await page.goto(path, { waitUntil: "networkidle" });
    await expect(page.locator("article[data-docs=document] h1")).toBeVisible();
    const result = await page.evaluate(() => {
      const state = window as Window & {
        firstDocument?: Element;
        missingDocumentFrames?: number;
        documentFrames?: number;
      };
      return {
        same:
          Boolean(state.firstDocument) &&
          state.firstDocument === document.querySelector("article[data-docs=document]"),
        missing: state.missingDocumentFrames,
        frames: state.documentFrames ?? 0,
      };
    });
    expect(result.same).toBe(true);
    expect(result.missing).toBe(0);
    expect(result.frames).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  });
}

test("preview tabs remember each example through reload without showing the other panel", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const state = window as Window & { wrongPreviewFrames?: number };
    state.wrongPreviewFrames = 0;
    function sample() {
      const root = document.querySelector('[data-preview-name="toggle--Default"]');
      const preview = root?.querySelector('[data-preview-panel="preview"]');
      if (
        preview &&
        JSON.parse(localStorage.getItem("bolerish-preview-tabs") ?? "{}")["toggle--Default"] ===
          "code" &&
        getComputedStyle(preview).display !== "none"
      )
        state.wrongPreviewFrames!++;
      requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  });
  await page.goto("/docs/components/toggle", { waitUntil: "networkidle" });
  const first = page.locator('[data-preview-name="toggle--Default"]');
  const second = page.locator('[data-preview-name="button--Default"]');
  await first.getByRole("button", { name: "Code", exact: true }).click();
  await expect(first.getByRole("button", { name: "Code", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.reload({ waitUntil: "networkidle" });
  await expect(first.getByRole("button", { name: "Code", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(first.locator('[data-preview-panel="code"]')).toBeVisible();
  await expect(first.locator('[data-preview-panel="preview"]')).toBeHidden();
  expect(
    await page.evaluate(
      () => (window as Window & { wrongPreviewFrames?: number }).wrongPreviewFrames,
    ),
  ).toBe(0);
  await page.goto("/docs/components/button", { waitUntil: "networkidle" });
  await expect(second.getByRole("button", { name: "Preview", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.goto("/docs/components/toggle", { waitUntil: "networkidle" });
  await first.getByRole("button", { name: "Code", exact: true }).click();
  await expect(first.getByRole("button", { name: "Code", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await first.getByRole("button", { name: "Code", exact: true }).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(first.getByRole("button", { name: "Preview", exact: true })).toBeFocused();
  await page.keyboard.press("Space");
  await page.reload({ waitUntil: "networkidle" });
  await expect(first.getByRole("button", { name: "Preview", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});
