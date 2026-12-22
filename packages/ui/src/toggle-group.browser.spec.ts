import { expect, test } from "@playwright/test";

const url = (theme: string) =>
  `/?fixture=documentation&example=toggle-group&motion=system&theme=${theme}`;

for (const theme of ["light", "dark"] as const) {
  test(`${theme}: an outline ToggleGroup separates rounded items inside one border`, async ({
    page,
  }) => {
    await page.goto(url(theme));
    const group = page.getByRole("group", { name: "Text alignment" });
    const items = group.getByRole("button");
    await expect(items).toHaveCount(3);
    await expect(items.first()).toHaveAttribute("aria-pressed", "true");

    const rendered = await group.evaluate((element) => {
      const box = (node: Element) => node.getBoundingClientRect();
      const style = (node: Element) => getComputedStyle(node);
      const buttons = [...element.querySelectorAll("button")];
      return {
        group: {
          box: box(element).toJSON(),
          border: parseFloat(style(element).borderTopWidth),
          radius: parseFloat(style(element).borderTopLeftRadius),
        },
        groupBorderColor: style(element).borderTopColor,
        items: buttons.map((button) => {
          const css = style(button);
          return {
            box: box(button).toJSON(),
            pressed: button.getAttribute("aria-pressed") === "true",
            background: css.backgroundColor,
            boxShadow: css.boxShadow,
            borderColors: [
              css.borderTopColor,
              css.borderRightColor,
              css.borderBottomColor,
              css.borderLeftColor,
            ],
            radii: [
              css.borderTopLeftRadius,
              css.borderTopRightRadius,
              css.borderBottomRightRadius,
              css.borderBottomLeftRadius,
            ],
          };
        }),
      };
    });

    // One border: the group draws it, and no item adds a line of its own.
    expect(rendered.groupBorderColor).not.toBe("rgba(0, 0, 0, 0)");
    for (const item of rendered.items) {
      expect(item.borderColors).toEqual(Array(4).fill("rgba(0, 0, 0, 0)"));
      expect(item.boxShadow).toBe("none");
    }

    // Every item is independently rounded with the same radius on all four corners, nested
    // inside the larger corner of the group.
    const [first] = rendered.items;
    expect(parseFloat(first.radii[0])).toBeGreaterThan(0);
    expect(parseFloat(first.radii[0])).toBeLessThan(rendered.group.radius);
    for (const item of rendered.items) expect(item.radii).toEqual(Array(4).fill(first.radii[0]));

    // Items sit inside the border with one spacing step around and between them.
    const { box, border } = rendered.group;
    const boxes = rendered.items.map((item) => item.box);
    const space = boxes[0].left - box.left - border;
    expect(space).toBeGreaterThan(0);
    const spaces = [
      box.right - border - boxes.at(-1)!.right,
      ...boxes.flatMap((item) => [item.top - box.top - border, box.bottom - border - item.bottom]),
      ...boxes.slice(1).map((item, i) => item.left - boxes[i].right),
    ];
    for (const other of spaces) expect(other).toBeCloseTo(space, 1);

    // The pressed item is a fill that an unpressed item does not have.
    const [pressed, ...unpressed] = rendered.items;
    expect(pressed.pressed).toBe(true);
    expect(pressed.background).not.toBe("rgba(0, 0, 0, 0)");
    for (const item of unpressed) {
      expect(item.pressed).toBe(false);
      expect(item.background).not.toBe(pressed.background);
    }
  });
}
