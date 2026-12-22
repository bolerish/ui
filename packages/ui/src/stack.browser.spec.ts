import { expect, test, type Page } from "@playwright/test";

type Box = { x: number; y: number; width: number; height: number };

async function measure(page: Page, testId: string) {
  const stack = page.getByTestId(testId);
  const [container, children] = await Promise.all([
    stack.boundingBox(),
    stack.locator(":scope > [data-child]").evaluateAll((nodes) =>
      nodes.map((node) => {
        const { x, y, width, height } = node.getBoundingClientRect();
        return { x, y, width, height };
      }),
    ),
  ]);
  return { container: container!, children: children as Box[] };
}

async function tokenLength(page: Page, testId: string) {
  const length = (await page.getByTestId(testId).boundingBox())!.width;
  expect(length).toBeGreaterThan(0);
  return length;
}

const right = (box: Box) => box.x + box.width;
const bottom = (box: Box) => box.y + box.height;

test.beforeEach(async ({ page }) => {
  await page.goto("/?fixture=stack");
});

test("lays children out in a row by default, left to right without a gap", async ({ page }) => {
  const { container, children } = await measure(page, "default");
  expect(children).toHaveLength(3);
  expect(children[0].x).toBeCloseTo(container.x, 0);
  for (const child of children) expect(child.y).toBeCloseTo(children[0].y, 0);
  expect(children[1].x).toBeCloseTo(right(children[0]), 0);
  expect(children[2].x).toBeCloseTo(right(children[1]), 0);
});

test("a row gap equals the spacing token's resolved length", async ({ page }) => {
  const gap = await tokenLength(page, "space4");
  const { children } = await measure(page, "row-gap");
  expect(children[1].x - right(children[0])).toBeCloseTo(gap, 0);
  expect(children[2].x - right(children[1])).toBeCloseTo(gap, 0);
});

test("a column stacks children top to bottom with the token gap", async ({ page }) => {
  const gap = await tokenLength(page, "space4");
  const { container, children } = await measure(page, "column");
  for (const child of children) expect(child.x).toBeCloseTo(container.x, 0);
  expect(children[1].y - bottom(children[0])).toBeCloseTo(gap, 0);
  expect(children[2].y - bottom(children[1])).toBeCloseTo(gap, 0);
});

test("a gap role resolves to the role token's length", async ({ page }) => {
  const gap = await tokenLength(page, "fieldGap");
  const { children } = await measure(page, "column-role-gap");
  expect(children[1].y - bottom(children[0])).toBeCloseTo(gap, 0);
});

test("a three-column grid moves the fourth child to the first column of the second row", async ({
  page,
}) => {
  const gap = await tokenLength(page, "space4");
  const { container, children } = await measure(page, "grid");
  const [first, second, third, fourth] = children;
  for (const child of [second, third]) expect(child.y).toBeCloseTo(first.y, 0);
  expect(fourth.y).toBeCloseTo(bottom(first) + gap, 0);
  expect(fourth.x).toBeCloseTo(first.x, 0);
  const column = (container.width - 2 * gap) / 3;
  for (const child of children) expect(child.width).toBeCloseTo(column, 0);
  expect(second.x).toBeCloseTo(right(first) + gap, 0);
  expect(right(third)).toBeCloseTo(right(container), 0);
});

test("align positions a shorter child on the cross axis and stretch is the default", async ({
  page,
}) => {
  const short = async (testId: string) => {
    const { container, children } = await measure(page, testId);
    expect(container.height).toBeCloseTo(children[0].height, 0);
    return { container, child: children[1] };
  };

  const start = await short("align-start");
  expect(start.child.y).toBeCloseTo(start.container.y, 0);
  expect(start.child.height).toBeLessThan(start.container.height);

  const center = await short("align-center");
  expect(center.child.y + center.child.height / 2).toBeCloseTo(
    center.container.y + center.container.height / 2,
    0,
  );
  expect(center.child.height).toBeLessThan(center.container.height);

  const end = await short("align-end");
  expect(bottom(end.child)).toBeCloseTo(bottom(end.container), 0);
  expect(end.child.height).toBeLessThan(end.container.height);

  for (const testId of ["align-stretch", "cross-default"]) {
    const stretch = await short(testId);
    expect(stretch.child.y).toBeCloseTo(stretch.container.y, 0);
    expect(stretch.child.height).toBeCloseTo(stretch.container.height, 0);
  }
});

test("justify distributes children along the main axis", async ({ page }) => {
  const start = await measure(page, "justify-start");
  expect(start.children[0].x).toBeCloseTo(start.container.x, 0);
  expect(start.children[1].x).toBeCloseTo(right(start.children[0]), 0);

  const center = await measure(page, "justify-center");
  expect((center.children[0].x + right(center.children[1])) / 2).toBeCloseTo(
    center.container.x + center.container.width / 2,
    0,
  );

  const end = await measure(page, "justify-end");
  expect(right(end.children[1])).toBeCloseTo(right(end.container), 0);
  expect(end.children[0].x).toBeGreaterThan(end.container.x);

  const between = await measure(page, "justify-between");
  expect(between.children[0].x).toBeCloseTo(between.container.x, 0);
  expect(right(between.children[1])).toBeCloseTo(right(between.container), 0);
});

test("wrap moves children that do not fit to the next line", async ({ page }) => {
  const wrapped = await measure(page, "wrap");
  expect(wrapped.children[1].y).toBeCloseTo(wrapped.children[0].y, 0);
  expect(wrapped.children[2].y).toBeCloseTo(bottom(wrapped.children[0]), 0);
  expect(wrapped.children[2].x).toBeCloseTo(wrapped.container.x, 0);

  const single = await measure(page, "nowrap");
  for (const child of single.children) expect(child.y).toBeCloseTo(single.children[0].y, 0);
});

test("xstyle applies after the layout styles", async ({ page }) => {
  const inset = await tokenLength(page, "space4");
  const { container, children } = await measure(page, "xstyle");
  expect(children[0].x - container.x).toBeCloseTo(inset, 0);
  expect(children[0].y - container.y).toBeCloseTo(inset, 0);
});

test("renders a div that keeps the element props, consumer class and ref", async ({ page }) => {
  const stack = page.getByTestId("element");
  expect(await stack.evaluate((node) => node.tagName)).toBe("DIV");
  await expect(stack).toHaveAttribute("id", "stack-element");
  await expect(stack).toHaveClass(/\bconsumer\b/);
  await expect(stack).toHaveAttribute("data-ref", "attached");
});
