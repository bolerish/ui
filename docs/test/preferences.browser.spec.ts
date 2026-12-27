import { expect, test } from "@playwright/test";

test("critical preferences persist through reload", async ({ page, context }) => {
  await context.addCookies([
    {
      name: "bolerish-docs-settings",
      value: encodeURIComponent(JSON.stringify({ colorMode: "dark", density: "compact" })),
      url: test.info().project.use.baseURL!,
    },
  ]);
  await page.goto("/");
  await expect(page.locator("html")).toHaveCSS("--bolerish-density", "0.875");
  await expect(page.locator("html")).toHaveAttribute("data-bolerish-theme", "dark");
  const trigger = page.getByRole("button", {
    name: "Settings",
    exact: true,
  });
  await trigger.click();
  const density = page.getByRole("combobox", { name: "Density", exact: true });
  await expect(density).toHaveValue("compact");
  await density.selectOption("spacious");
  await expect
    .poll(async () => {
      const cookie = (await context.cookies()).find(
        (item) => item.name === "bolerish-docs-settings",
      )!;
      return JSON.parse(decodeURIComponent(cookie.value));
    })
    .toMatchObject({ density: "spacious", colorMode: "dark" });
  await density.focus();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await page.reload();
  await expect(page.locator("html")).toHaveCSS("--bolerish-density", "1.125");
  await trigger.click();
  await expect(density).toHaveValue("spacious");
});

test("critical isolated previews receive supported settings without persisting parent preferences", async ({
  page,
  context,
}) => {
  await page.goto("/");
  const savedPreferences = async () =>
    (await context.cookies()).find((cookie) => cookie.name === "bolerish-docs-settings")?.value;
  await expect.poll(savedPreferences).toBeDefined();
  const before = await savedPreferences();
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const frame = document.createElement("iframe");
        frame.id = "preferences-preview-test";
        frame.src = "/preview/card--Default";
        const ready = (event: MessageEvent) => {
          if (
            event.origin === location.origin &&
            event.source === frame.contentWindow &&
            event.data?.type === "bolerish-preview-ready"
          ) {
            window.removeEventListener("message", ready);
            resolve();
          }
        };
        window.addEventListener("message", ready);
        document.body.append(frame);
      }),
  );
  const preview = page.frameLocator("#preferences-preview-test");
  await expect(preview.locator("html")).toHaveAttribute("data-bolerish-theme", "light");
  await page.locator("#preferences-preview-test").evaluate((node) => {
    (node as HTMLIFrameElement).contentWindow!.postMessage(
      { type: "bolerish-preview-globals", globals: { colorMode: "dark" } },
      location.origin,
    );
  });
  await expect(preview.locator("html")).toHaveAttribute("data-bolerish-theme", "dark");
  expect(await savedPreferences()).toBe(before);
});

test("critical settings lock background scroll and language marks selection", async ({
  page,
  isMobile,
}) => {
  await page.goto("/docs/components/button");
  const settings = page.getByRole("button", {
    name: "Settings",
    exact: true,
  });
  await expect(async () => {
    await settings.click();
    await expect(page.locator("[data-docs=preferences-popover]")).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 15000 });
  const position = await page.evaluate(() => scrollY);
  const expectScrollLock = (locked: boolean) =>
    expect
      .poll(() =>
        page.evaluate(() =>
          [document.body, document.documentElement].some((element) =>
            ["hidden", "clip"].includes(getComputedStyle(element).overflowY),
          ),
        ),
      )
      .toBe(locked);
  await expectScrollLock(true);
  if (!isMobile) {
    await page.mouse.move(900, 500);
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => scrollY)).toBe(position);
  }
  await page.keyboard.press("Escape");
  await expect(settings).toBeFocused();
  await expectScrollLock(false);
  if (!isMobile) {
    await page.mouse.wheel(0, 600);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(position);
  }
  await page.getByRole("button", { name: "Choose language", exact: true }).click();
  const menu = page.getByRole("menu");
  await expect(menu.getByText("Language", { exact: true })).toBeVisible();
  const selected = menu.getByRole("menuitemradio", {
    name: "English",
    exact: true,
  });
  await expect(selected).toHaveAttribute("aria-checked", "true");
  await expect(selected.locator("svg")).toBeVisible();
  await page.keyboard.press("Escape");
});
