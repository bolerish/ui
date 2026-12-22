import assert from "node:assert/strict";
import test from "node:test";

import { HeartIcon } from "@phosphor-icons/react/ssr";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { ToggleGroup, ToggleGroupItem } from "../dist/toggle-group.js";
import { ToggleIcon } from "../dist/toggle-icon.js";
import { Toggle } from "../dist/toggle.js";

const regular = createElement(HeartIcon);
const filled = createElement(HeartIcon, { weight: "fill" });
const icon = createElement(ToggleIcon, { icon: regular, pressedIcon: filled });

// Everything inside the button, so a pressed and a resting control can be compared.
function contents(html: string) {
  return html.replace(/^<button[^>]*>/, "").replace(/<\/button>$/, "");
}

test("server markup carries both icons and leaves the choice to CSS", () => {
  const [regularSvg, filledSvg] = [regular, filled].map((node) => renderToStaticMarkup(node));
  assert.notEqual(regularSvg, filledSvg);
  const render = (pressed: boolean) =>
    renderToStaticMarkup(createElement(Toggle, { pressed, "aria-label": "Like" }, icon));
  const grouped = (pressed: boolean) =>
    renderToStaticMarkup(
      createElement(ToggleGroup, {
        value: pressed ? ["like"] : [],
        // oxlint-disable-next-line react/no-children-prop -- Required children type in this non-JSX Node test.
        children: createElement(ToggleGroupItem, { value: "like", "aria-label": "Like" }, icon),
      }),
    ).match(/<button.*<\/button>/)![0];

  for (const html of [render(true), render(false), grouped(true), grouped(false)]) {
    assert.ok(html.includes(regularSvg), "the resting icon is rendered");
    assert.ok(html.includes(filledSvg), "the pressed icon is rendered");
    assert.doesNotMatch(contents(html), /\shidden|style=/, "no markup hides either icon");
  }
  assert.match(render(true), /^<button[^>]*data-pressed=""/);
  assert.doesNotMatch(render(false), /data-pressed/);
  assert.equal(contents(render(true)), contents(render(false)));
  assert.equal(contents(grouped(true)), contents(grouped(false)));
});
