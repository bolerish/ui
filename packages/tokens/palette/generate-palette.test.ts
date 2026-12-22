import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { SourceTextModule, SyntheticModule } from "node:vm";

async function readPalette(path: string) {
  const generated = new SourceTextModule(stripTypeScriptTypes(await readFile(path, "utf8")));
  const stylex = new SyntheticModule(["defineVars"], function () {
    this.setExport("defineVars", (values: Record<string, string>) => values);
  });
  await generated.link(() => stylex);
  await generated.evaluate();
  return { ...(generated.namespace as { colorPalette: Record<string, string> }).colorPalette };
}

test("palette generation preserves authored colors, tones gray steps, checks output and rejects invalid sources", async () => {
  const directory = await mkdtemp(join(tmpdir(), "bolerish-palette-"));
  try {
    for (const folder of ["palette", "src"]) {
      await mkdir(join(directory, folder), { recursive: true });
    }
    for (const path of [
      "palette/generate-palette.ts",
      "palette/palette-color.ts",
      "palette.oklch.json",
      "src/color-palette.stylex.ts",
    ]) {
      await copyFile(new URL(`../${path}`, import.meta.url), join(directory, path));
    }
    const target = join(directory, "src/color-palette.stylex.ts");
    await writeFile(
      target,
      (await readFile(target, "utf8")).replace(
        'white: "oklch(100% 0 0)"',
        'white: "oklch(99% 0 0)"',
      ),
    );
    assert.throws(
      () =>
        execFileSync(
          process.execPath,
          ["--experimental-strip-types", join(directory, "palette/generate-palette.ts"), "--check"],
          { stdio: "pipe" },
        ),
      /Command failed/,
    );
    execFileSync(process.execPath, [
      "--experimental-strip-types",
      join(directory, "palette/generate-palette.ts"),
    ]);
    execFileSync(process.execPath, [
      "--experimental-strip-types",
      join(directory, "palette/generate-palette.ts"),
      "--check",
    ]);
    const source = join(directory, "palette.oklch.json");
    const authored = JSON.parse(await readFile(source, "utf8"));
    const colors = Object.fromEntries(
      Object.entries(authored).filter(([name]) => name !== "$neutralTone"),
    );
    const output = await readPalette(target);
    assert.deepEqual(Object.keys(output), Object.keys(colors));
    for (const [name, value] of Object.entries(colors) as [string, string][]) {
      if (!value.startsWith("neutral(")) assert.equal(output[name], value, name);
    }
    // Gray steps keep their lightness, take hue 286 and are capped at chroma 0.004.
    assert.equal(output.neutral300, "oklch(87.44433% 0.004 286)");
    assert.equal(output.neutral100, "oklch(97.29485% 0.001342 286)");
    assert.equal(output.neutral850, "oklch(17.2333% 0.002638 286)");

    // One tone value retints every gray step; chroma 0 makes them achromatic.
    await writeFile(
      source,
      JSON.stringify({ ...authored, $neutralTone: { hue: 200, maxChroma: 0 } }),
    );
    execFileSync(process.execPath, [
      "--experimental-strip-types",
      join(directory, "palette/generate-palette.ts"),
    ]);
    const flipped = await readPalette(target);
    assert.equal(flipped.neutral300, "oklch(87.44433% 0 200)");
    assert.equal(flipped.neutral100, "oklch(97.29485% 0 200)");
    assert.equal(flipped.primarySolid, output.primarySolid);
    await writeFile(source, JSON.stringify(authored));
    execFileSync(process.execPath, [
      "--experimental-strip-types",
      join(directory, "palette/generate-palette.ts"),
    ]);

    const validOutput = await readFile(target, "utf8");
    for (const invalid of [
      { white: "#FFFFFF" },
      { white: "oklch(50% 0.5 30)" },
      { white: "neutral(50%)" },
      { $neutralTone: undefined },
      { $neutralTone: { hue: 360, maxChroma: 0.004 } },
      { $neutralTone: { hue: 286, maxChroma: -0.001 } },
      { $neutralTone: { hue: 286, maxChroma: "0.004" } },
    ]) {
      await writeFile(source, JSON.stringify({ ...authored, ...invalid }));
      assert.throws(
        () =>
          execFileSync(
            process.execPath,
            ["--experimental-strip-types", join(directory, "palette/generate-palette.ts")],
            { stdio: "pipe" },
          ),
        /Command failed/,
        JSON.stringify(invalid),
      );
      assert.equal(await readFile(target, "utf8"), validOutput);
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
