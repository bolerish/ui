import assert from "node:assert/strict";
import test from "node:test";

import * as tsParser from "@typescript-eslint/parser";
import { Linter } from "eslint";

import plugin from "../dist/index.js";

/**
 * A fixed corpus of raw values, grouped by whether the rules catch them. The count printed by this
 * test is the measurable answer to "what does the lint see". A gap moving between lists is a
 * deliberate change: update the corpus and the Boundaries section of the README together.
 */
const wrap = (declaration: string) =>
  `import * as stylex from "@stylexjs/stylex"; stylex.create({ a: { ${declaration} } });`;

const caught = [
  'color: "#123456"',
  'backgroundColor: "rgb(1 2 3)"',
  'borderColor: { default: "red", ":hover": "blue" }',
  'background: "#fff"',
  'background: "linear-gradient(red, blue)"',
  'border: "1px solid red"',
  'borderBottom: "2px dashed #ccc"',
  'outline: "2px solid blue"',
  'boxShadow: "0 0 4px #000"',
  'textShadow: "0 1px black"',
  "fontSize: 13",
  'fontFamily: "Arial"',
  'lineHeight: "24px"',
  'gap: "13px"',
  "padding: 9",
  'margin: "0 12px"',
  "borderRadius: 6",
  '"--surface": "#eee"',
  '"--ring": { default: "rgb(0 0 0)" }',
];

const clean = [
  "color: colorVars.fgPrimary",
  'background: "var(--surface)"',
  'border: "1px solid var(--stroke)"',
  'boxShadow: "0 0 0 2px transparent"',
  'outline: "none"',
  'outline: "2px solid currentColor"',
  "fontSize: typo.fontSizeMd",
  "gap: spacingVars.space2",
  "padding: 0",
  "borderRadius: radiusVars.md",
  '"--surface": "oklch(96% 0 0)"',
  '"--tint": "var(--other)"',
  'fill: { display: "flex" }',
];

// Not reported by design: layout geometry has no token scale, and computed values need data flow.
const outOfScope = [
  "width: 37",
  "inset: 13",
  "top: 11",
  "gap: n * 4",
  "fontSize: `${n}px`",
  'transition: "opacity 160ms ease"',
];

function report(declaration: string) {
  return new Linter().verify(wrap(declaration), {
    languageOptions: { parser: tsParser },
    plugins: { "bolerish-ui": plugin },
    rules: plugin.configs.recommended.rules,
  });
}

test("raw values the rules must catch", (t) => {
  const missed = caught.filter((declaration) => report(declaration).length === 0);
  t.diagnostic(`caught ${caught.length - missed.length} of ${caught.length}`);
  assert.deepEqual(missed, []);
});

test("compliant values stay silent", () => {
  const noisy = clean.filter((declaration) => report(declaration).length > 0);
  assert.deepEqual(noisy, []);
});

test("documented gaps stay documented", (t) => {
  const reported = outOfScope.filter((declaration) => report(declaration).length > 0);
  t.diagnostic(`${outOfScope.length} values are out of scope by design`);
  assert.deepEqual(
    reported,
    [],
    "a value left the gap list; move it to `caught` and update the README",
  );
});
