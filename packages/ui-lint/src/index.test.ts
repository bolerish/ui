import assert from "node:assert/strict";
import test from "node:test";

import * as tsParser from "@typescript-eslint/parser";
import { Linter } from "eslint";

import plugin from "../dist/index.js";

const prefix = 'import * as stylex from "@stylexjs/stylex";';
function lint(code: string, rules: Linter.RulesRecord = plugin.configs.recommended.rules) {
  const config: Linter.Config = {
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { "bolerish-ui": plugin },
    rules,
  };
  return new Linter().verify(code, config);
}

test("four independent rules report raw colors, typography, spacing and radius", () => {
  const messages = lint(`${prefix} const styles = stylex.create({ panel: {
    color: "#123456", fontSize: 13, gap: "13px", borderRadius: 6, width: "100%"
  } });`);
  assert.deepEqual(
    messages.map((message) => message.ruleId),
    [
      "bolerish-ui/color-tokens",
      "bolerish-ui/typography-tokens",
      "bolerish-ui/spacing-tokens",
      "bolerish-ui/radius-tokens",
    ],
  );
  assert.ok(messages.every((message) => message.severity === 1 && !message.fix));
  assert.match(messages[0].message, /colorVars/);
  assert.match(messages[1].message, /typo/);
  assert.match(messages[2].message, /spacingVars/);
  assert.match(messages[3].message, /radiusVars/);
});

test("inline styles and StyleX conditions retain their property context", () => {
  const messages = lint(`${prefix}
    const styles = stylex.create({ panel: { color: { default: "red", ":hover": "blue" },
      "@media (min-width: 600px)": { padding: -3 },
      gap: condition ? 8 : spacingVars.space2,
      margin: [0, "12px"]
    } });
    const element = <div style={{ fontWeight: 600, rowGap: 9 }} />;
  `);
  assert.equal(messages.length, 7);
  assert.ok(messages.every((message) => message.ruleId?.startsWith("bolerish-ui/")));
});

test("tokens, CSS variables, zero spacing, CSS keywords and dynamic values pass", () => {
  assert.deepEqual(
    lint(`${prefix} const styles = stylex.create({ panel: {
    color: colorVars.fgPrimary, backgroundColor: "transparent", borderColor: "currentColor",
    fontSize: typo.fontSizeMd, fontWeight: "inherit", lineHeight: "normal",
    gap: spacingVars.space4, margin: "auto", padding: 0, rowGap: "0px",
    paddingInline: "var(--custom-space)", columnGap: customGap, color: "CanvasText"
  }, dynamic: (gap) => ({ gap }) });`),
    [],
  );
});

test("data objects, unrelated create calls and shadowed imports are ignored", () => {
  assert.deepEqual(
    lint(`${prefix}
    const payload = { color: "red", fontSize: 17, gap: 9 };
    other.create({ panel: { color: "blue" } });
    function local(stylex) { return stylex.create({ panel: { color: "red" } }); }
    const element = <Widget data={{ color: "red" }} />;
  `),
    [],
  );
});

test("aliased namespace and named create imports work", () => {
  assert.equal(
    lint('import * as sx from "@stylexjs/stylex"; sx.create({ x: { gap: 8 } });').length,
    1,
  );
  assert.equal(
    lint('import { create as make } from "@stylexjs/stylex"; make({ x: { gap: 8 } });').length,
    1,
  );
});

test("group presets, individual off and line exceptions use standard lint configuration", () => {
  const code = `${prefix} stylex.create({ x: { gap: 9, color: "red" } });`;
  assert.equal(lint(code, plugin.configs.spacing.rules).length, 1);
  assert.equal(
    lint(code, { ...plugin.configs.recommended.rules, "bolerish-ui/spacing-tokens": "off" }).length,
    1,
  );
  assert.equal(
    lint(
      `${prefix}\n// eslint-disable-next-line bolerish-ui/spacing-tokens -- deliberate optical offset\nstylex.create({ x: { gap: 9 } });`,
    ).length,
    0,
  );
});

test("computed property keys, templates and unary values are covered", () => {
  assert.equal(
    lint(prefix + ' stylex.create({ x: { ["fontSize"]: `13px`, padding: +8 } });').length,
    2,
  );
});

test("objects passed to unrelated calls inside a style expression are not style declarations", () => {
  assert.deepEqual(lint(prefix + ' stylex.create({ x: lookup({ color: "red" }) });'), []);
});

test("guidance connects each CSS property with the matching token family", () => {
  const messages = lint(`${prefix} stylex.create({ x: {
    color: "red", backgroundColor: "red", borderColor: "red",
    fontSize: 13, fontWeight: 600, lineHeight: "24px", fontFamily: "Arial", gap: 13
  } });`);
  for (const [index, property, tokens] of [
    [0, "color", "colorVars.fg*"],
    [1, "backgroundColor", "colorVars.bg*"],
    [2, "borderColor", "colorVars.stroke*"],
    [3, "fontSize", "typo.fontSize*"],
    [4, "fontWeight", "typo.fontWeight*"],
    [5, "lineHeight", "typo.lineHeight*"],
    [6, "fontFamily", "typo.fontFamily*"],
    [7, "gap", "spacingRoleVars or spacingVars"],
  ] as const) {
    assert.ok(messages[index].message.startsWith(`When setting ${property}, use ${tokens}`));
  }
});

test("ESLint supports next-line, same-line, block and file exceptions without disabling other rules", () => {
  const declaration = 'stylex.create({ x: { gap: 9, color: "red" } });';
  for (const code of [
    `${prefix}\n// eslint-disable-next-line bolerish-ui/spacing-tokens -- deliberate spacing\n${declaration}`,
    `${prefix}\n${declaration} // eslint-disable-line bolerish-ui/spacing-tokens -- deliberate spacing`,
    `${prefix}\n/* eslint-disable bolerish-ui/spacing-tokens -- deliberate spacing */\n${declaration}\n/* eslint-enable bolerish-ui/spacing-tokens */`,
    `/* eslint-disable bolerish-ui/spacing-tokens -- deliberate spacing */\n${prefix}\n${declaration}`,
  ]) {
    assert.deepEqual(
      lint(code).map((message) => message.ruleId),
      ["bolerish-ui/color-tokens"],
    );
  }
  const resumed = lint(
    `${prefix}\n/* eslint-disable bolerish-ui/spacing-tokens -- deliberate spacing */\nstylex.create({ x: { gap: 9 } });\n/* eslint-enable bolerish-ui/spacing-tokens */\nstylex.create({ x: { gap: 9 } });`,
  );
  assert.deepEqual(
    resumed.map((message) => message.ruleId),
    ["bolerish-ui/spacing-tokens"],
  );
});

test("dynamic style functions ignore local data but check the returned styles", () => {
  const messages = lint(`${prefix} stylex.create({ x: (gap) => {
    const data = { color: "red", gap: 9 };
    function readData() { return { color: "blue" }; }
    class Cache { entry = { color: "purple", gap: 11 }; }
    data.extra = { color: "green" };
    return { color: "red", gap };
  } });`);
  assert.deepEqual(
    messages.map((message) => message.ruleId),
    ["bolerish-ui/color-tokens"],
  );
});

test("ESLint parses TSX assertions and ignores TypeScript import-equals safely", () => {
  const config: Linter.Config = {
    files: ["**/*.tsx"],
    languageOptions: { parser: tsParser, parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { "bolerish-ui": plugin },
    rules: plugin.configs.recommended.rules,
  };
  const messages = new Linter().verify(
    `
    import * as sx from "@stylexjs/stylex";
    const styles = sx.create({ x: { padding: 8 as number, fontSize: (13 satisfies number) } });
    const view = <div style={{ gap: 9 as number }} />;
    import legacy = require("@stylexjs/stylex");
    legacy.create({ x: { color: "red" } });
  `,
    config,
    { filename: "screen.tsx" },
  );
  assert.deepEqual(
    messages.map((message) => message.ruleId),
    ["bolerish-ui/spacing-tokens", "bolerish-ui/typography-tokens", "bolerish-ui/spacing-tokens"],
  );
});

test("create from a different library does not trigger StyleX rules", () => {
  assert.deepEqual(
    lint(`import * as other from "@example/styles";
      import { create as make } from "@example/styles";
      other.create({ panel: { color: "red", fontSize: 13, gap: 9 } });
      make({ panel: { color: "red", fontSize: 13, gap: 9 } });
    `),
    [],
  );
});

test("raw values on either conditional branch are diagnosed at their actual location", () => {
  const messages = lint(`${prefix}
const styles = stylex.create({
  panel: {
    gap: compact ? spacingVars.space2 : 13,
    color: active ? "red" : colorVars.fgPrimary,
    fontSize: compact ? 13 : 17,
  },
});`);
  assert.deepEqual(
    messages.map(({ ruleId, line, column, endColumn }) => ({ ruleId, line, column, endColumn })),
    [
      { ruleId: "bolerish-ui/spacing-tokens", line: 4, column: 41, endColumn: 43 },
      { ruleId: "bolerish-ui/color-tokens", line: 5, column: 21, endColumn: 26 },
      { ruleId: "bolerish-ui/typography-tokens", line: 6, column: 25, endColumn: 27 },
      { ruleId: "bolerish-ui/typography-tokens", line: 6, column: 30, endColumn: 32 },
    ],
  );
});

test("component-relative typography and icon spacing do not need suppressions", () => {
  assert.deepEqual(
    lint(`${prefix} stylex.create({
    icon: { marginBlockStart: "0.05em", gap: "0.1875em" },
    prose: { fontSize: "0.9em", lineHeight: 1.8 },
    joined: { marginInlineStart: \`calc(\${sizeVars.stroke} * -1)\` }
  }); const inline = <span style={{ fontSize: "0.9em", lineHeight: "1.8" }} />;`),
    [],
  );
});

test("relative allowances retain token checks for fixed sizes and unrelated properties", () => {
  for (const [property, value] of [
    ["fontSize", "0.9rem"],
    ["lineHeight", "24px"],
    ["gap", 13],
    ["marginInlineStart", -1],
    ["padding", "0.2em"],
    ["color", "#FFFFFF"],
    ["lineHeight", 0],
    ["fontSize", "-1em"],
    ["gap", "-1em"],
  ]) {
    const messages = lint(
      `${prefix} stylex.create({ x: { ${property}: ${JSON.stringify(value)} } });`,
    );
    assert.equal(messages.length, 1, `${property}: ${value}`);
    assert.ok(messages[0].message.startsWith(`When setting ${property}, use `));
  }
});

test("relative spacing shorthands accept each supported component within CSS cardinality", () => {
  for (const [property, value] of [
    ["margin", "0 0.05em"],
    ["margin", "-0.1em auto 0 0.05em"],
    ["marginInline", "0.05em 0.1em"],
    ["gap", "0 0.2em"],
  ])
    assert.deepEqual(
      lint(`${prefix} stylex.create({ x: { ${property}: ${JSON.stringify(value)} } });`),
      [],
      `${property}: ${value}`,
    );
  for (const [property, value] of [
    ["margin", "0 1px"],
    ["margin", "0 0 0 0 0.1em"],
    ["marginInline", "0 0.1em 0"],
    ["marginTop", "0 0.1em"],
    ["gap", "0 -0.1em"],
    ["gap", "0.1em 0.2em 0.3em"],
    ["fontSize", "0.9em 1em"],
  ])
    assert.equal(
      lint(`${prefix} stylex.create({ x: { ${property}: ${JSON.stringify(value)} } });`).length,
      1,
      `${property}: ${value}`,
    );
});

test("radius rule reports raw corner literals on the shorthand and every corner longhand", () => {
  for (const [property, value] of [
    ["borderRadius", 8],
    ["borderRadius", "6px"],
    ["borderRadius", "0.125rem"],
    ["borderRadius", "50%"],
    ["borderRadius", "0 0 4px 4px"],
    ["borderTopLeftRadius", "4px"],
    ["borderTopRightRadius", "4px"],
    ["borderBottomRightRadius", "4px"],
    ["borderBottomLeftRadius", "4px"],
    ["borderStartStartRadius", "4px"],
    ["borderStartEndRadius", "4px"],
    ["borderEndStartRadius", "4px"],
    ["borderEndEndRadius", "4px"],
  ] as const) {
    const messages = lint(
      `${prefix} stylex.create({ x: { ${property}: ${JSON.stringify(value)} } });`,
    );
    assert.deepEqual(
      messages.map((message) => message.ruleId),
      ["bolerish-ui/radius-tokens"],
      `${property}: ${value}`,
    );
    assert.ok(messages[0].message.startsWith(`When setting ${property}, use radiusVars.*`));
  }
});

test("radius rule follows StyleX conditions and conditional expressions", () => {
  const messages = lint(`${prefix} stylex.create({ x: {
    borderRadius: { default: radiusVars.md, ":hover": "12px", "@media (max-width: 600px)": 4 },
    borderTopLeftRadius: compact ? radiusVars.sm : "2px",
  } });`);
  assert.deepEqual(
    messages.map(({ ruleId, line }) => [ruleId, line]),
    [
      ["bolerish-ui/radius-tokens", 2],
      ["bolerish-ui/radius-tokens", 2],
      ["bolerish-ui/radius-tokens", 3],
    ],
  );
});

test("radius tokens, variables, zero corners and CSS-wide keywords pass", () => {
  assert.deepEqual(
    lint(`${prefix} stylex.create({ x: {
    borderRadius: radiusVars.md, borderTopLeftRadius: "var(--corner)",
    borderTopRightRadius: 0, borderBottomRightRadius: "0", borderBottomLeftRadius: "0px",
    borderStartStartRadius: "inherit", borderEndEndRadius: "0 0 0 0",
  }, square: { borderRadius: 0 } });
  const element = <div style={{ borderRadius: radiusVars.full }} />;`),
    [],
  );
});

test("radius properties outside style objects are ignored", () => {
  assert.deepEqual(
    lint(`${prefix}
    const shape = { borderRadius: 8 };
    const element = <Widget data={{ borderRadius: 8, borderTopLeftRadius: "6px" }} />;
  `),
    [],
  );
});

test("the radius preset enables only the radius rule and the rule can be turned off", () => {
  const code = `${prefix} stylex.create({ x: { borderRadius: 8, gap: 9, color: "red" } });`;
  assert.deepEqual(
    lint(code, plugin.configs.radius.rules).map((message) => message.ruleId),
    ["bolerish-ui/radius-tokens"],
  );
  assert.deepEqual(
    lint(code, { ...plugin.configs.recommended.rules, "bolerish-ui/radius-tokens": "off" }).map(
      (message) => message.ruleId,
    ),
    ["bolerish-ui/spacing-tokens", "bolerish-ui/color-tokens"],
  );
});

test("style names that match CSS properties do not turn their declarations into token checks", () => {
  assert.deepEqual(
    lint(`${prefix} stylex.create({
      fill: { minHeight: "100%", display: "flex" },
      gap: { display: "grid", width: "auto" },
      color: { position: "relative" },
      padding: { borderRadius: "var(--r)", color: colorVars.fgPrimary },
    });`),
    [],
  );
});

test("conditional values still inherit the property, including under namespace-level conditions", () => {
  const messages = lint(`${prefix} stylex.create({ gap: {
    gap: { default: 8, "@media (min-width: 600px)": { default: 12, ":hover": 16 } },
    "@media (min-width: 600px)": { color: { default: "red" } },
  } });`);
  assert.deepEqual(
    messages.map((message) => message.ruleId),
    [
      "bolerish-ui/spacing-tokens",
      "bolerish-ui/spacing-tokens",
      "bolerish-ui/spacing-tokens",
      "bolerish-ui/color-tokens",
    ],
  );
});

test("color shorthands report color literals and ignore widths, styles and tokens", () => {
  const messages = lint(`${prefix} stylex.create({ x: {
    background: "#fff",
    border: "1px solid red",
    borderInlineStart: "2px solid rgb(0 0 0 / 50%)",
    outline: "2px solid oklch(60% 0.1 250)",
    boxShadow: "0 0 4px 1px #00000040",
    textShadow: { default: "0 1px black", ":hover": "none" },
  } });`);
  assert.deepEqual(
    messages.map((message) => message.ruleId),
    Array(6).fill("bolerish-ui/color-tokens"),
  );
  assert.deepEqual(
    lint(`${prefix} stylex.create({ x: {
      background: "var(--surface)",
      border: "1px solid var(--stroke, red)",
      outline: "none",
      borderBottom: "1px solid currentColor",
      boxShadow: "0 0 0 2px transparent",
      backgroundImage: "url(red.svg)",
      background: "url(red.svg) no-repeat center / cover",
      backgroundImage: "linear-gradient(red, blue)",
      textShadow: \`0 1px \${colorVars.fgPrimary}\`,
    } });`),
    [],
  );
});

test("a color shorthand inside a differently named style is still a declaration of that style", () => {
  const messages = lint(
    `${prefix} stylex.create({ border: { display: "flex", background: "#fff" } });`,
  );
  assert.equal(messages.length, 1);
  assert.match(messages[0].message, /background/);
});

test("color-format requires oklch in token definitions and custom properties", () => {
  const rules = { "bolerish-ui/color-format": "warn" } as const;
  const messages = lint(
    `${prefix}
    export const vars = stylex.defineVars({
      canvas: "#fff", ink: "rgb(0 0 0)", raised: { default: "oklch(100% 0 0)", "@media (prefers-color-scheme: dark)": "hsl(0 0% 10%)" },
      accent: "color-mix(in oklch, oklch(60% 0.1 250) 80%, white)", ref: "var(--other)", radius: "4px",
    });
    export const theme = stylex.createTheme(vars, { canvas: "#111" });
    const styles = stylex.create({ x: { "--surface": "#eee", "--ring": { default: "red" }, "--ok": "oklch(70% 0.1 150)", color: "#fff" } });
    const el = <div style={{ "--tint": "#abc", color: "red" }} />;
  `,
    rules,
  );
  assert.deepEqual(
    messages.map((message) => /Define (\S+) with/.exec(message.message)?.[1]),
    ["canvas", "ink", "raised", "accent", "canvas", "--surface", "--ring", "--tint"],
  );
});

test("color-format ignores ordinary declarations and unrelated calls", () => {
  assert.deepEqual(
    lint(
      `${prefix} other.defineVars({ a: "#fff" }); const data = { "--x": "#fff" };
       stylex.create({ x: { color: "#fff", background: "red" } });`,
      { "bolerish-ui/color-format": "warn" },
    ),
    [],
  );
});

const components = plugin.configs.components.rules;
const use = (component: string, element: string) =>
  `Use ${component} from @bolerish/ui instead of a raw <${element}>.`;

test("prefer-components names the @bolerish/ui component to import instead of a raw element", () => {
  const messages = lint('const view = <button type="button">Save</button>;', components);
  assert.deepEqual(
    messages.map(({ ruleId, severity, message, fix }) => ({ ruleId, severity, message, fix })),
    [
      {
        ruleId: "bolerish-ui/prefer-components",
        severity: 1,
        message: use("<Button>", "button"),
        fix: undefined,
      },
    ],
  );
  assert.deepEqual(
    lint("const view = <><select /><h3 /><a href='/' /></>;", components).map((m) => m.message),
    [use("<NativeSelect> or <Select>", "select"), use("<Heading>", "h3"), use("<Link>", "a")],
  );
});

test("prefer-components maps static input types to their dedicated components", () => {
  for (const [element, message] of [
    ["<input />", use("<Input>", "input")],
    ['<input type="email" />', use("<Input>", "input")],
    ["<input type={kind} />", use("<Input>", "input")],
    ['<input type="checkbox" />', use("<Checkbox>", 'input type="checkbox"')],
    ['<input type={"radio"} />', use("<RadioGroup>", 'input type="radio"')],
    ['<input type="RANGE" />', use("<Slider>", 'input type="range"')],
  ])
    assert.deepEqual(
      lint(`const view = ${element};`, components).map((m) => m.message),
      [message],
      element,
    );
  assert.deepEqual(lint('const view = <input type="hidden" name="id" />;', components), []);
});

test("prefer-components ignores unmapped elements, components and render targets", () => {
  assert.deepEqual(
    lint(
      `import { Button, Input } from "@bolerish/ui";
      const view = <div>
        <span /><ul><li /></ul><constructor /><motion.button /><svg:a />
        <Button render={<a href="/docs" />}>Docs</Button>
        <Input /><Button>Save</Button>
      </div>;`,
      components,
    ),
    [],
  );
});

test("prefer-components is in the recommended preset and honors rule-specific disable comments", () => {
  assert.equal(plugin.configs.recommended.rules["bolerish-ui/prefer-components"], "warn");
  assert.deepEqual(
    lint(
      `const view = <>
        {/* eslint-disable-next-line bolerish-ui/prefer-components -- demonstrates raw states */}
        <button />
        <button />
      </>;`,
    ).map((message) => [message.ruleId, message.line]),
    [["bolerish-ui/prefer-components", 4]],
  );
});

test("prefer-components skips elements that carry their own styling", () => {
  assert.deepEqual(
    lint(
      `const view = <>
        <button type="button" {...stylex.props(styles.row)}>Row</button>
        <a href="/x" className="nav">Nav</a>
        <p style={{ margin: 0 }}>Note</p>
        <button type="button" {...rest}>Plain spread</button>
        <h2>Title</h2>
        <p class="note">Class attribute</p>
      </>;`,
      components,
    ).map((message) => [message.line, message.message]),
    [
      [5, use("<Button>", "button")],
      [6, use("<Heading>", "h2")],
    ],
  );
});
