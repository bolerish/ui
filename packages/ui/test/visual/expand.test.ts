import assert from "node:assert/strict";
import test from "node:test";

import { expand, measureReduction } from "./expand.ts";
import type { VisualSpec } from "./expand.ts";
import { specs } from "./specs.ts";

const chip = {
  name: "chip",
  base: { children: "Label" },
  layout: { size: ["md", "sm", "lg"], shape: ["pill", "square"] },
  appearance: { tone: ["neutral", "accent"], disabled: [false, true] },
} as const satisfies VisualSpec;

test("multiplies props within a concern, never across concerns", () => {
  const sheets = expand(chip);
  const layout = sheets.filter((sheet) => sheet.concern === "layout");
  const appearance = sheets.filter((sheet) => sheet.concern === "appearance");

  assert.equal(layout.length, 1);
  assert.equal(layout[0].cases.length, 3 * 2);
  assert.equal(appearance.length, 2 * 4);
  for (const sheet of appearance) assert.equal(sheet.cases.length, 2 * 2);
  assert.deepEqual(measureReduction(chip), {
    naive: 3 * 2 * (2 * 2) * 2 * 4,
    split: 3 * 2 + 2 * 4 * (2 * 2),
  });
});

test("holds the other concern at the first declared value", () => {
  const [layout, appearance] = expand(chip);

  assert.deepEqual(layout.cases.at(-1), {
    label: "size=lg shape=square",
    props: { children: "Label", tone: "neutral", disabled: false, size: "lg", shape: "square" },
  });
  assert.deepEqual(appearance.cases.at(-1), {
    label: "tone=accent disabled=true",
    props: { children: "Label", size: "md", shape: "pill", tone: "accent", disabled: true },
  });
});

test("renders layout once in the light resting state and appearance in every theme and state", () => {
  assert.deepEqual(
    expand(chip).map(({ id, concern, theme, state }) => [id, concern, theme, state]),
    [
      ["chip-layout", "layout", "light", "rest"],
      ["chip-appearance-light-rest", "appearance", "light", "rest"],
      ["chip-appearance-light-hover", "appearance", "light", "hover"],
      ["chip-appearance-light-focus-visible", "appearance", "light", "focus-visible"],
      ["chip-appearance-light-active", "appearance", "light", "active"],
      ["chip-appearance-dark-rest", "appearance", "dark", "rest"],
      ["chip-appearance-dark-hover", "appearance", "dark", "hover"],
      ["chip-appearance-dark-focus-visible", "appearance", "dark", "focus-visible"],
      ["chip-appearance-dark-active", "appearance", "dark", "active"],
    ],
  );
});

test("gives every sheet of the declared components a unique, repeatable id", () => {
  const ids = specs.flatMap(expand).map((sheet) => sheet.id);

  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(
    specs.flatMap(expand).map((sheet) => sheet.id),
    ids,
  );
});

test("rejects a prop declared in both concerns", () => {
  assert.throws(
    () => expand({ ...chip, appearance: { ...chip.appearance, size: ["md"] } }),
    /size is declared in both layout and appearance/,
  );
});

test("rejects a prop with no values in either concern", () => {
  assert.throws(() => expand({ ...chip, layout: { size: [] } }), /size declares no values/);
  assert.throws(() => expand({ ...chip, appearance: { tone: [] } }), /tone declares no values/);
});
