import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Card } from "../../dist/card.js";
import { Collapsible, CollapsibleTrigger } from "../../dist/collapsible.js";
import { Input } from "../../dist/input.js";
import { Link } from "../../dist/link.js";
import { NativeSelect } from "../../dist/native-select.js";
import { ScrollArea, ScrollBar } from "../../dist/scroll-area.js";
import { Textarea } from "../../dist/textarea.js";

const css = readFileSync(new URL("../../dist/stylex.css", import.meta.url), "utf8");
function declarations(html: string, property: string) {
  const classes = [...html.matchAll(/class="([^"]+)"/g)].flatMap((match) => match[1].split(" "));
  return classes.flatMap((name) => {
    const rule = css.match(new RegExp(`\\.${name}\\s*\\{([^}]+)\\}`))?.[1] ?? "";
    const value = rule.match(new RegExp(`(?:^|;)\\s*${property}:([^;]+)`))?.[1];
    return value ? [value.trim()] : [];
  });
}

test("resting fields share essential boundaries distinct from decorative card boundaries", () => {
  const border = [
    ...new Set(
      declarations(renderToStaticMarkup(createElement(Card)), "border-color").filter((value) =>
        value.startsWith("var("),
      ),
    ),
  ];
  const fieldBorder = [
    ...new Set(
      declarations(renderToStaticMarkup(createElement(Input)), "border-color").filter((value) =>
        value.startsWith("var("),
      ),
    ),
  ];
  assert.notDeepEqual(fieldBorder, border);
  for (const element of [createElement(Textarea), createElement(NativeSelect)]) {
    assert.deepEqual(
      [
        ...new Set(
          declarations(renderToStaticMarkup(element), "border-color").filter((value) =>
            value.startsWith("var("),
          ),
        ),
      ],
      fieldBorder,
    );
  }
});

test("collapsible labels are not constrained to an icon square", () => {
  const html = renderToStaticMarkup(
    createElement(
      Collapsible,
      null,
      createElement(CollapsibleTrigger, null, "Order details with a longer label"),
    ),
  );
  assert.ok(declarations(html, "width").includes("fit-content"));
  assert.ok(declarations(html, "max-width").includes("100%"));
  assert.ok(declarations(html, "overflow-wrap").includes("anywhere"));
});

test("scrollbar thumb does not flex to fill its track or force a 20px cross-axis", () => {
  const html = renderToStaticMarkup(
    createElement(ScrollArea, {
      scrollbars: "vertical",
      // oxlint-disable-next-line react/no-children-prop -- Required children type in this non-JSX Node test.
      children: createElement(ScrollBar, { keepMounted: true }),
    }),
  );
  assert.ok(declarations(html, "width").includes("8px"));
  assert.ok(declarations(html, "width").includes("100%"));
  assert.deepEqual(declarations(html, "flex-grow"), []);
  assert.deepEqual(declarations(html, "min-width"), []);
  assert.ok(declarations(html, "opacity").includes("0"));
});

test("external link icons stay small and keep their size next to the label", () => {
  const html = renderToStaticMarkup(createElement(Link.ExternalIcon));
  assert.match(html, /aria-hidden="true"/);
  assert.match(html, /width="0.8em"/);
  assert.ok(declarations(html, "flex-shrink").includes("0"));
});

test("a link with arrow ends with the decorative icon and keeps its text as the name", () => {
  const html = renderToStaticMarkup(createElement(Link, { href: "#", arrow: true }, "Docs"));
  assert.match(html, />Docs<svg[^>]*aria-hidden="true"/);
  const plain = renderToStaticMarkup(createElement(Link, { href: "#" }, "Docs"));
  assert.doesNotMatch(plain, /<svg/);
});
