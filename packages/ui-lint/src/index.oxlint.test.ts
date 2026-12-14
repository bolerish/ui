import assert from "node:assert/strict";
import { execFile as callback } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import plugin from "../dist/index.js";

const execFile = promisify(callback);

test("Oxlint reports the same rules on TSX and honors per-rule overrides", async () => {
  const directory = await mkdtemp(join(tmpdir(), "bolerish-lint-"));
  try {
    const config = join(directory, ".oxlintrc.json");
    const fixture = join(directory, "screen.tsx");
    await writeFile(
      fixture,
      `import * as sx from "@stylexjs/stylex";
      const styles = sx.create({ panel: { color: "#123456", fontSize: 13, padding: 9 } });
      export const Screen = () => <div style={{ gap: 9 as number }} />;
    `,
    );
    const rules: Record<string, string> = { ...plugin.configs.recommended.rules };
    const settings = {
      categories: { correctness: "off" },
      jsPlugins: [
        {
          name: "bolerish-ui",
          specifier: fileURLToPath(new URL("../dist/index.js", import.meta.url)),
        },
      ],
      rules,
    };
    const binary = fileURLToPath(new URL("../node_modules/.bin/oxlint", import.meta.url));
    async function run() {
      await writeFile(config, JSON.stringify(settings));
      const { stdout } = await execFile(binary, ["--config", config, "--format", "json", fixture]);
      const output: { diagnostics: { message: string }[] } = JSON.parse(stdout);
      return output.diagnostics;
    }
    const diagnostics = await run();
    assert.equal(diagnostics.length, 4);
    assert.ok(diagnostics.some((entry) => entry.message.includes("colorVars")));
    assert.ok(diagnostics.some((entry) => entry.message.includes("typo")));
    settings.rules = { ...settings.rules, "bolerish-ui/spacing-tokens": "off" };
    assert.equal((await run()).length, 2);
    await writeFile(
      fixture,
      'import * as sx from "@stylexjs/stylex"; sx.create({ panel: { gap: spacingVars.space4, color: colorVars.fgPrimary } });',
    );
    assert.deepEqual(await run(), []);
    settings.rules = plugin.configs.recommended.rules;
    await writeFile(
      fixture,
      'import * as sx from "@stylexjs/stylex"; sx.create({ icon: { gap: "0.1875em", marginBlockStart: "0.05em" }, text: { fontSize: "0.9em", lineHeight: 1.8 } });',
    );
    assert.deepEqual(await run(), []);
    await writeFile(
      fixture,
      'import * as sx from "@stylexjs/stylex"; sx.create({ text: { fontSize: "13px", lineHeight: "24px" } });',
    );
    assert.equal((await run()).length, 2);
    const prefix = 'import * as sx from "@stylexjs/stylex";';
    const declaration = 'sx.create({ x: { gap: 9, color: "red" } });';
    for (const directive of ["eslint", "oxlint"]) {
      for (const code of [
        `${prefix}\n// ${directive}-disable-next-line bolerish-ui/spacing-tokens -- deliberate spacing\n${declaration}`,
        `${prefix}\n${declaration} // ${directive}-disable-line bolerish-ui/spacing-tokens -- deliberate spacing`,
        `${prefix}\n/* ${directive}-disable bolerish-ui/spacing-tokens -- deliberate spacing */\n${declaration}\n/* ${directive}-enable bolerish-ui/spacing-tokens */`,
        `/* ${directive}-disable bolerish-ui/spacing-tokens -- deliberate spacing */\n${prefix}\n${declaration}`,
      ]) {
        await writeFile(fixture, code);
        const remaining = await run();
        assert.equal(remaining.length, 1, `${directive}: only the selected rule is disabled`);
        assert.ok(remaining[0].message.includes("colorVars"));
      }
      await writeFile(
        fixture,
        `${prefix}\n/* ${directive}-disable bolerish-ui/spacing-tokens -- deliberate spacing */\nsx.create({ x: { gap: 9 } });\n/* ${directive}-enable bolerish-ui/spacing-tokens */\nsx.create({ x: { gap: 9 } });`,
      );
      const resumed = await run();
      assert.equal(resumed.length, 1);
      assert.ok(
        resumed[0].message.startsWith("When setting gap, use spacingRoleVars or spacingVars"),
      );
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("Oxlint reports raw radius literals and accepts tokens, zero and keywords", async () => {
  const directory = await mkdtemp(join(tmpdir(), "bolerish-radius-lint-"));
  try {
    const config = join(directory, ".oxlintrc.json");
    const fixture = join(directory, "screen.tsx");
    await writeFile(
      config,
      JSON.stringify({
        categories: { correctness: "off" },
        jsPlugins: [
          {
            name: "bolerish-ui",
            specifier: fileURLToPath(new URL("../dist/index.js", import.meta.url)),
          },
        ],
        rules: plugin.configs.radius.rules,
      }),
    );
    await writeFile(
      fixture,
      `import * as sx from "@stylexjs/stylex";
      const styles = sx.create({
        raw: { borderRadius: 8, borderTopLeftRadius: "6px", borderEndEndRadius: { default: "50%" } },
        shorthand: { borderRadius: "0 0 4px 4px" },
        allowed: { borderRadius: radiusVars.md, borderTopRightRadius: 0, borderBottomLeftRadius: "0px",
          borderStartStartRadius: "inherit", borderStartEndRadius: "var(--corner)" },
      });
      export const Screen = () => <div style={{ borderBottomRightRadius: "2px" }} />;
    `,
    );
    const binary = fileURLToPath(new URL("../node_modules/.bin/oxlint", import.meta.url));
    let result: { stdout: string; code?: number };
    try {
      result = await execFile(binary, ["--config", config, "--format", "json", fixture]);
    } catch (error) {
      result = error as { stdout: string; code: number };
    }
    const output: { diagnostics: { message: string }[] } = JSON.parse(result.stdout);
    assert.deepEqual(
      output.diagnostics.map(
        (entry) => entry.message.match(/^When setting (\w+), use radiusVars/)?.[1],
      ),
      [
        "borderRadius",
        "borderTopLeftRadius",
        "borderEndEndRadius",
        "borderRadius",
        "borderBottomRightRadius",
      ],
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("workspace configuration rejects token violations in shared TS and TSX", async () => {
  const directory = await mkdtemp(join(tmpdir(), "bolerish-workspace-lint-"));
  try {
    const settings = JSON.parse(
      await readFile(new URL("../../../.oxlintrc.json", import.meta.url), "utf8"),
    );
    settings.jsPlugins[0].specifier = fileURLToPath(new URL("../dist/index.js", import.meta.url));
    await writeFile(join(directory, ".oxlintrc.json"), JSON.stringify(settings));
    for (const path of [
      "packages/ui/src/styles/probe.ts",
      "packages/ui/src/probe.tsx",
      "docs/src/probe.ts",
    ]) {
      const fixture = join(directory, path);
      await mkdir(join(fixture, ".."), { recursive: true });
      await writeFile(
        fixture,
        'import * as sx from "@stylexjs/stylex"; sx.create({ x: { color: "red", gap: 13, borderRadius: 6 } });',
      );
      const binary = fileURLToPath(new URL("../node_modules/.bin/oxlint", import.meta.url));
      let result: { stdout: string; code?: number };
      try {
        result = await execFile(binary, ["--format", "json", path], { cwd: directory });
      } catch (error) {
        result = error as { stdout: string; code: number };
      }
      assert.equal(result.code, 1, "token violations must fail CI");
      const output: { diagnostics: { message: string; severity: string }[] } = JSON.parse(
        result.stdout,
      );
      const tokens = output.diagnostics.filter((entry) => entry.message.startsWith("When setting"));
      assert.equal(tokens.length, 3, path);
      assert.ok(
        tokens.every((entry) => entry.severity === "error"),
        `${path}: every token group is an error`,
      );
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
test("Oxlint reports raw elements with the replacing component and honors disable comments", async () => {
  const directory = await mkdtemp(join(tmpdir(), "bolerish-components-lint-"));
  try {
    const config = join(directory, ".oxlintrc.json");
    const fixture = join(directory, "screen.tsx");
    await writeFile(
      config,
      JSON.stringify({
        categories: { correctness: "off" },
        jsPlugins: [
          {
            name: "bolerish-ui",
            specifier: fileURLToPath(new URL("../dist/index.js", import.meta.url)),
          },
        ],
        rules: plugin.configs.components.rules,
      }),
    );
    const binary = fileURLToPath(new URL("../node_modules/.bin/oxlint", import.meta.url));
    async function run(code: string) {
      await writeFile(fixture, code);
      const { stdout } = await execFile(binary, ["--config", config, "--format", "json", fixture]);
      const output: { diagnostics: { message: string }[] } = JSON.parse(stdout);
      return output.diagnostics.map((entry) => entry.message);
    }
    assert.deepEqual(
      await run(`import { Button, Input } from "@bolerish/ui";
        export const Screen = () => <div>
          <button type="button">Save</button>
          <input type="checkbox" />
          <input type="radio" />
          <input type="email" />
          <input type="hidden" name="id" />
          <Button render={<a href="/docs" />}>Docs</Button>
          <Input /><span />
        </div>;`),
      [
        "Use <Button> from @bolerish/ui instead of a raw <button>.",
        'Use <Checkbox> from @bolerish/ui instead of a raw <input type="checkbox">.',
        'Use <RadioGroup> from @bolerish/ui instead of a raw <input type="radio">.',
        "Use <Input> from @bolerish/ui instead of a raw <input>.",
      ],
    );
    for (const directive of ["eslint", "oxlint"])
      assert.deepEqual(
        await run(`export const Screen = () => <div>
          {/* ${directive}-disable-next-line bolerish-ui/prefer-components -- demonstrates raw states */}
          <button />
          <p />
        </div>;`),
        ["Use <Paragraph> from @bolerish/ui instead of a raw <p>."],
        directive,
      );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("workspace configuration rejects raw elements in apps but not in the UI package", async () => {
  const directory = await mkdtemp(join(tmpdir(), "bolerish-workspace-components-"));
  try {
    const settings = JSON.parse(
      await readFile(new URL("../../../.oxlintrc.json", import.meta.url), "utf8"),
    );
    settings.jsPlugins[0].specifier = fileURLToPath(new URL("../dist/index.js", import.meta.url));
    await writeFile(join(directory, ".oxlintrc.json"), JSON.stringify(settings));
    const binary = fileURLToPath(new URL("../node_modules/.bin/oxlint", import.meta.url));
    for (const [path, expected] of [
      ["docs/src/probe.tsx", 1],
      ["apps/preview/src/probe.tsx", 1],
      ["packages/ui/src/probe.tsx", 0],
    ] as const) {
      const fixture = join(directory, path);
      await mkdir(join(fixture, ".."), { recursive: true });
      await writeFile(fixture, 'export const Probe = () => <button type="button">Save</button>;');
      let result: { stdout: string; code?: number };
      try {
        result = await execFile(binary, ["--format", "json", path], { cwd: directory });
      } catch (error) {
        result = error as { stdout: string; code: number };
      }
      const output = JSON.parse(result.stdout);
      assert.equal(
        output.diagnostics.filter(
          (entry: { message: string; severity: string }) =>
            entry.message.startsWith("Use <Button>") && entry.severity === "error",
        ).length,
        expected,
        path,
      );
      assert.equal(result.code ?? 0, expected, `${path} exit code`);
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
