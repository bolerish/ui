import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { palette } from "./themes.test-utils.ts";

// The gray scale carries the Zinc hue of the primary actions with at most this chroma.
const zincHue = 286;
const maxGrayChroma = 0.004;

const authored = JSON.parse(
  await readFile(new URL("../palette.oklch.json", import.meta.url), "utf8"),
) as Record<string, unknown>;
function oklch(value: string) {
  const match = /^oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\)$/.exec(value);
  assert.ok(match, `${value} is not an opaque OKLCH literal`);
  return { lightness: Number(match[1]), chroma: Number(match[2]), hue: Number(match[3]) };
}

test("every neutral step is a Zinc gray without a blue cast and keeps its authored lightness", () => {
  const steps = Object.entries(palette.colorPaletteGroups.neutral)
    .map(([step, value]) => ({ step: Number(step), value, ...oklch(value) }))
    .sort((a, b) => a.step - b.step);
  assert.equal(steps.length, 19);
  for (const { step, value, lightness, chroma, hue } of steps) {
    const name = `neutral${step}`;
    assert.equal(palette.colorPalette[name], value, `${name} is exported in its group`);
    assert.ok(chroma <= maxGrayChroma, `${name}: chroma ${chroma} exceeds ${maxGrayChroma}`);
    if (chroma > 0) assert.equal(hue, zincHue, `${name}: hue ${hue} is not the Zinc hue`);
    const source = /^(?:oklch|neutral)\(([\d.]+)%/.exec(String(authored[name]));
    assert.ok(source, `${name} is authored in palette.oklch.json`);
    assert.equal(lightness, Number(source[1]), `${name} keeps its authored lightness`);
  }
  for (const [lighter, darker] of steps.slice(0, -1).map((step, i) => [step, steps[i + 1]]))
    assert.ok(
      lighter.lightness > darker.lightness,
      `neutral${lighter.step} must be lighter than neutral${darker.step}`,
    );
  const primary = oklch(palette.colorPalette.primarySolid);
  assert.ok(Math.abs(primary.hue - zincHue) < 1, "the gray hue matches the primary Zinc hue");
});
