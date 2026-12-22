import { expect, test, type Locator, type Page } from "@playwright/test";

test.use({ viewport: { width: 1280, height: 900 } });

async function sidebarOrder(page: Page) {
  return page
    .getByRole("navigation", { name: "Documentation", exact: true })
    .getByRole("link")
    .evaluateAll((links) =>
      links.map((link) => ({
        href: link.getAttribute("href")!,
        title: link.firstChild?.textContent ?? "",
      })),
    );
}

const pager = (page: Page, name = "Previous and next pages") =>
  page.getByRole("navigation", { name, exact: true });

async function box(locator: Locator) {
  const rect = await locator.boundingBox();
  if (!rect) throw new Error("The element is not rendered");
  return rect;
}

// Read every box in one frame so content loading above the pager cannot shift one read.
const layout = (navigation: Locator) =>
  navigation.evaluate((nav) => {
    const rect = (target: Element) => {
      const range = document.createRange();
      range.selectNodeContents(target);
      const { x, y, width, height } =
        target instanceof HTMLSpanElement
          ? range.getBoundingClientRect()
          : target.getBoundingClientRect();
      return { x, y, width, height };
    };
    return {
      area: rect(nav),
      cards: [...nav.querySelectorAll("a")].map((card) => {
        const [label, title] = card.querySelectorAll(":scope > span");
        return { card: rect(card), label: rect(label!), title: rect(title!) };
      }),
    };
  });

const transparent = "rgba(0, 0, 0, 0)";

async function middlePage(page: Page) {
  await page.goto("/docs/foundations/state");
  const order = await sidebarOrder(page);
  const index = order.findIndex((item) => item.href === "/docs/foundations/state");
  const [previous, next] = [order[index - 1]!, order[index + 1]!];
  const navigation = pager(page);
  return {
    navigation,
    previous,
    next,
    previousLink: navigation.getByRole("link", {
      name: `Previous page ${previous.title}`,
      exact: true,
    }),
    nextLink: navigation.getByRole("link", { name: `Next page ${next.title}`, exact: true }),
  };
}

test("a middle page links to its sidebar neighbours in reading order", async ({ page }) => {
  const { navigation, previous, next, previousLink, nextLink } = await middlePage(page);
  const links = navigation.getByRole("link");
  await expect(links).toHaveCount(2);
  await expect(links.nth(0)).toHaveAccessibleName(`Previous page ${previous.title}`);
  await expect(links.nth(1)).toHaveAccessibleName(`Next page ${next.title}`);
  await expect(previousLink).toHaveAttribute("href", previous.href);
  await expect(previousLink).toHaveAttribute("rel", "prev");
  await expect(nextLink).toHaveAttribute("href", next.href);
  await expect(nextLink).toHaveAttribute("rel", "next");
  await page.waitForLoadState("networkidle");
  await nextLink.click();
  await expect(page).toHaveURL(next.href);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(next.title);
  await expect(
    pager(page).getByRole("link", { name: "Previous page State", exact: true }),
  ).toBeVisible();
});

test("desktop cards share a row with equal size, previous left and next right", async ({
  page,
}) => {
  const { navigation } = await middlePage(page);
  const { cards } = await layout(navigation);
  const [previous, next] = [cards[0]!.card, cards[1]!.card];
  expect(Math.abs(previous.y - next.y)).toBeLessThan(1);
  expect(Math.abs(previous.height - next.height)).toBeLessThan(1);
  expect(Math.abs(previous.width - next.width)).toBeLessThan(1);
  expect(previous.x + previous.width).toBeLessThan(next.x);
  for (const [{ card, label, title }, side] of [
    [cards[0]!, "start"],
    [cards[1]!, "end"],
  ] as const) {
    expect(label.y + label.height).toBeLessThanOrEqual(title.y + 1);
    const startGap = title.x - card.x;
    const endGap = card.x + card.width - (title.x + title.width);
    if (side === "start") expect(startGap).toBeLessThan(endGap);
    else expect(endGap).toBeLessThan(startGap);
  }
});

test("the first page offers only the next page, kept in the end column", async ({ page }) => {
  await page.goto("/docs/getting-started");
  const [, second] = await sidebarOrder(page);
  const navigation = pager(page);
  await expect(navigation.getByRole("link")).toHaveCount(1);
  const next = navigation.getByRole("link", { name: `Next page ${second!.title}`, exact: true });
  await expect(next).toHaveAttribute("href", second!.href);
  const { area, cards } = await layout(navigation);
  const { card } = cards[0]!;
  expect(card.x).toBeGreaterThan(area.x + area.width / 2);
  expect(card.width).toBeLessThan(area.width / 2);
});

test("the last page offers only the previous page, kept in the start column", async ({ page }) => {
  await page.goto("/docs/getting-started");
  const order = await sidebarOrder(page);
  const [previous, last] = order.slice(-2);
  await page.goto(last!.href);
  const navigation = pager(page);
  await expect(navigation.getByRole("link")).toHaveCount(1);
  const link = navigation.getByRole("link", {
    name: `Previous page ${previous!.title}`,
    exact: true,
  });
  await expect(link).toHaveAttribute("href", previous!.href);
  const { area, cards } = await layout(navigation);
  const { card } = cards[0]!;
  expect(card.x + card.width).toBeLessThan(area.x + area.width / 2);
});

test("keyboard focus moves previous to next with a visible ring", async ({ page }) => {
  const { previousLink, nextLink } = await middlePage(page);
  await page.waitForLoadState("networkidle");
  const ring = (link: Locator) =>
    link.evaluate((element) => {
      const style = getComputedStyle(element);
      return { color: style.outlineColor, style: style.outlineStyle, width: style.outlineWidth };
    });
  const resting = await ring(previousLink);
  await previousLink.focus();
  await page.keyboard.press("Tab");
  await expect(nextLink).toBeFocused();
  await expect.poll(async () => (await ring(nextLink)).color).not.toBe(resting.color);
  expect((await ring(nextLink)).style).toBe("solid");
  expect(parseFloat((await ring(nextLink)).width)).toBeGreaterThan(0);
  await page.keyboard.press("Shift+Tab");
  await expect(previousLink).toBeFocused();
  await expect.poll(async () => (await ring(previousLink)).color).not.toBe(resting.color);
  await expect.poll(async () => (await ring(nextLink)).color).toBe(resting.color);
});

test("hovering and pressing a card layer the interaction colors", async ({ page }) => {
  const { nextLink } = await middlePage(page);
  await page.waitForLoadState("networkidle");
  const settled = () =>
    nextLink.evaluate(async (element) => {
      await Promise.all(element.getAnimations().map((animation) => animation.finished));
      return getComputedStyle(element).backgroundColor;
    });
  expect(await settled()).toBe(transparent);
  await nextLink.hover();
  const hovered = await settled();
  expect(hovered).not.toBe(transparent);
  await page.mouse.down();
  const pressed = await settled();
  expect(pressed).not.toBe(transparent);
  expect(pressed).not.toBe(hovered);
  await page.mouse.up();
});

test("narrow screens stack the cards without overflow and wrap long titles", async ({ page }) => {
  const { navigation } = await middlePage(page);
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const { area, cards } = await layout(navigation);
    const [previous, next] = [cards[0]!.card, cards[1]!.card];
    expect(next.y).toBeGreaterThanOrEqual(previous.y + previous.height);
    expect(Math.abs(previous.x - next.x)).toBeLessThan(1);
    expect(Math.abs(previous.width - area.width)).toBeLessThan(1);
    const card = navigation.getByRole("link").last();
    const title = card.locator("span").last();
    const lineHeight = (await box(title)).height;
    const original = await title.textContent();
    await title.evaluate((element) => {
      element.textContent = "Extraordinarilylongdocumentationtitle ".repeat(4).trim();
    });
    expect((await box(title)).height).toBeGreaterThan(lineHeight * 2);
    expect(await card.evaluate((link) => link.scrollWidth <= link.clientWidth)).toBe(true);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    ).toBe(true);
    await title.evaluate((element, text) => {
      element.textContent = text;
    }, original);
  }
});

test("the pager follows the Korean locale", async ({ page }) => {
  await page.goto("/docs/foundations/state/ko");
  const navigation = pager(page, "이전·다음 문서");
  await expect(navigation.getByRole("link", { name: /^이전 문서 / })).toHaveAttribute(
    "href",
    /\/ko$/,
  );
  await expect(navigation.getByRole("link", { name: /^다음 문서 / })).toHaveAttribute(
    "href",
    /\/ko$/,
  );
});

test("the prerendered page already contains the pager", async ({ request }) => {
  const html = await (await request.get("/docs/foundations/state")).text();
  expect(html).toContain('aria-label="Previous and next pages"');
  expect(html).toMatch(
    /rel="next"[^>]*href="\/docs\/foundations\/typography"|href="\/docs\/foundations\/typography"[^>]*rel="next"/,
  );
});
