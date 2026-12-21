import { expect, test, type Page } from "@playwright/test";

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

test("a middle page links to its sidebar neighbours and the link navigates", async ({ page }) => {
  await page.goto("/docs/foundations/state");
  const order = await sidebarOrder(page);
  const index = order.findIndex((item) => item.href === "/docs/foundations/state");
  const [previous, next] = [order[index - 1]!, order[index + 1]!];
  const navigation = pager(page);
  await expect(navigation.getByRole("link")).toHaveCount(2);
  const previousLink = navigation.getByRole("link", { name: `Previous ${previous.title}` });
  const nextLink = navigation.getByRole("link", { name: `Next ${next.title}` });
  await expect(previousLink).toHaveAttribute("href", previous.href);
  await expect(nextLink).toHaveAttribute("href", next.href);
  await page.waitForLoadState("networkidle");
  await nextLink.click();
  await expect(page).toHaveURL(next.href);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(next.title);
  await expect(pager(page).getByRole("link", { name: `Previous State` })).toBeVisible();
});

test("the first page offers only the next page", async ({ page }) => {
  await page.goto("/docs/getting-started");
  const [, second] = await sidebarOrder(page);
  await expect(pager(page).getByRole("link")).toHaveCount(1);
  await expect(pager(page).getByRole("link", { name: `Next ${second!.title}` })).toHaveAttribute(
    "href",
    second!.href,
  );
});

test("the last page offers only the previous page", async ({ page }) => {
  await page.goto("/docs/getting-started");
  const order = await sidebarOrder(page);
  const [previous, last] = order.slice(-2);
  await page.goto(last!.href);
  await expect(pager(page).getByRole("link")).toHaveCount(1);
  await expect(
    pager(page).getByRole("link", { name: `Previous ${previous!.title}` }),
  ).toHaveAttribute("href", previous!.href);
});

test("the pager follows the Korean locale", async ({ page }) => {
  await page.goto("/docs/foundations/state/ko");
  const navigation = pager(page, "이전·다음 문서");
  await expect(navigation.getByRole("link", { name: /^이전 / })).toHaveAttribute("href", /\/ko$/);
  await expect(navigation.getByRole("link", { name: /^다음 / })).toHaveAttribute("href", /\/ko$/);
});

test("the prerendered page already contains the pager", async ({ request }) => {
  const html = await (await request.get("/docs/foundations/state")).text();
  expect(html).toContain('aria-label="Previous and next pages"');
  expect(html).toMatch(
    /rel="next"[^>]*href="\/docs\/foundations\/typography"|href="\/docs\/foundations\/typography"[^>]*rel="next"/,
  );
});
