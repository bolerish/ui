import { expect, test } from "@playwright/test";

for (const locale of ["en", "ko"] as const) {
  test(`the New filter lists the components the search index marks New in ${locale}`, async ({
    page,
  }) => {
    // A release can leave nothing new, so the expected list comes from the served index.
    const index: { title: string; isNew?: boolean }[] = await (
      await page.request.get(`/search.${locale}.json`)
    ).json();
    const titles = index.filter((item) => item.isNew).map((item) => item.title);
    await page.goto(`/docs/components/snackbar${locale === "ko" ? "/ko" : ""}`);
    await expect(async () => {
      await page
        .getByRole("button", {
          name: locale === "ko" ? "문서 검색" : "Search documentation",
          exact: true,
        })
        .click();
      await expect(page.getByRole("dialog")).toBeVisible({ timeout: 500 });
    }).toPass({ timeout: 15000, intervals: [500] });
    const filter = page.getByRole("button", { name: "#New", exact: true });
    await filter.click();
    await expect(filter).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("[data-docs=search-results] a")).toHaveCount(titles.length);
    await expect(page.locator("[data-docs=search-result-title]")).toContainText(titles);
    await filter.click();
    await expect(filter).toHaveAttribute("aria-pressed", "false");
    await page
      .getByRole("textbox", {
        name: locale === "ko" ? "문서 제목과 내용 검색" : "Search titles and content",
        exact: true,
      })
      .fill("Snackbar");
    await expect(page.locator("[data-docs=search-results] a").first()).toBeVisible();
  });
}

test("empty search result lines up with the result count and list padding", async ({ page }) => {
  await page.goto("/docs/components/button");
  await expect(async () => {
    await page.getByRole("button", { name: "Search documentation", exact: true }).click();
    await expect(page.getByRole("dialog")).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 15000, intervals: [500] });
  await page
    .getByRole("textbox", { name: "Search titles and content", exact: true })
    .fill("zzzzqq");
  const empty = page.locator("[data-docs=search-results] p");
  await expect(empty).toBeVisible();
  // The dialog is still opening, so both edges must come from the same frame.
  const [count, text] = await empty.evaluate((node) =>
    [document.querySelector("output[aria-live=polite]")!, node].map((element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return range.getBoundingClientRect().left;
    }),
  );
  expect(Math.abs(count - text)).toBeLessThan(1);
  expect(await empty.evaluate((node) => getComputedStyle(node).fontSize)).toBe("14px");
});

test("New search combines text and tags and renders the new-result badge", async ({ page }) => {
  await page.route("**/search.en.json", (route) =>
    route.fulfill({
      json: [
        {
          section: "components",
          slug: "snackbar",
          title: "Snackbar",
          text: "Compact notification feedback.",
          isNew: true,
        },
        {
          section: "components",
          slug: "button",
          title: "Button",
          text: "Action feedback.",
          isNew: false,
        },
      ],
    }),
  );
  await page.goto("/docs/components/button");
  await expect(async () => {
    await page.getByRole("button", { name: "Search documentation", exact: true }).click();
    await expect(page.getByRole("dialog")).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 15000, intervals: [500] });
  const input = page.getByRole("textbox", { name: "Search titles and content", exact: true });
  await input.fill("#NEW notification");
  await expect(page.locator("[data-docs=search-results] a")).toHaveCount(1);
  await expect(page.locator("[data-docs=search-result-title]")).toHaveText("SnackbarNew");
  await expect(page.getByRole("button", { name: "#New", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("button", { name: "#New", exact: true }).click();
  await expect(input).toHaveValue("notification");
  await input.fill("feedback");
  await expect(page.locator("[data-docs=search-results] a")).toHaveCount(2);
});
