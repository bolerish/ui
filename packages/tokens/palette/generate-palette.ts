import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";

import { oklchToHex } from "./palette-color.ts";

const source = new URL("../palette.oklch.json", import.meta.url);
const target = new URL("../src/color-palette.stylex.ts", import.meta.url);
const { $neutralTone: tone, ...colors } = JSON.parse(await readFile(source, "utf8"));
assert.ok(Object.keys(colors).length > 0, "Palette must be a non-empty token object.");
assert.ok(
  typeof tone?.hue === "number" &&
    tone.hue >= 0 &&
    tone.hue < 360 &&
    typeof tone.maxChroma === "number" &&
    tone.maxChroma >= 0,
  "$neutralTone needs a hue in [0, 360) and a non-negative maxChroma.",
);
// A gray step is authored as neutral(L% C): it keeps L and takes the shared hue, with C capped.
const values = Object.entries(colors).map(([name, authored]) => {
  assert.match(name, /^[a-zA-Z][a-zA-Z0-9]*$/, "Palette names must be identifiers.");
  const neutral = /^neutral\(([\d.]+)% ([\d.]+)\)$/.exec(String(authored));
  const value = neutral
    ? `oklch(${neutral[1]}% ${Math.min(Number(neutral[2]), tone.maxChroma)} ${tone.hue})`
    : authored;
  oklchToHex(value);
  return `  ${name}: "${value}",`;
});
const current = await readFile(target, "utf8");
const block = /export const colorPalette = stylex\.defineVars\(\{[\s\S]*?\n\}\);/;
assert.match(current, block, "Could not find the static StyleX palette.");
const generated = current.replace(
  block,
  `export const colorPalette = stylex.defineVars({\n${values.join("\n")}\n});`,
);
if (process.argv.includes("--check")) {
  assert.equal(current, generated, "Palette is stale. Run pnpm palette:generate.");
} else {
  await writeFile(target, generated);
}
