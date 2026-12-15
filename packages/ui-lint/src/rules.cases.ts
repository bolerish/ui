/**
 * One table of rule behavior, run through both ESLint's and Oxlint's RuleTester by
 * `rule-tester.test.ts`. Data only: each case is source text and the diagnostics a consumer sees.
 * Columns are 1-based, as editors and ESLint show them. Every case is parsed as TSX.
 */
export type ValidCase = { name: string; code: string };
export type ExpectedError = {
  messageId: string;
  data: Readonly<Record<string, string>>;
  line: number;
  column: number;
};
export type InvalidCase = ValidCase & { errors: readonly ExpectedError[] };
export type RuleCases = { valid: readonly ValidCase[]; invalid: readonly InvalidCase[] };

const stylex = 'import * as stylex from "@stylexjs/stylex";';

const color = (property: string, tokens: string, value: string, line: number, column: number) => ({
  messageId: "token",
  data: { property, tokens, value, foundation: "/docs/foundations/color" },
  line,
  column,
});
const typography = (
  property: string,
  tokens: string,
  value: string,
  line: number,
  column: number,
) => ({
  messageId: "token",
  data: { property, tokens, value, foundation: "/docs/foundations/typography" },
  line,
  column,
});
const spacing = (property: string, value: string, line: number, column: number) => ({
  messageId: "token",
  data: {
    property,
    tokens: "spacingRoleVars or spacingVars",
    value,
    foundation: "/docs/foundations/spacing",
  },
  line,
  column,
});
const radius = (property: string, value: string, line: number, column: number) => ({
  messageId: "token",
  data: { property, tokens: "radiusVars.*", value, foundation: "/docs/foundations/radius" },
  line,
  column,
});
const format = (property: string, value: string, line: number, column: number) => ({
  messageId: "format",
  data: { property, value },
  line,
  column,
});
const component = (components: string, element: string, column = 15) => ({
  messageId: "component",
  data: { components, element },
  line: 1,
  column,
});

export const ruleCases: Record<string, RuleCases> = {
  "color-tokens": {
    valid: [
      {
        name: "tokens, color keywords and variables",
        code: `${stylex}
stylex.create({ x: {
  color: colorVars.fgPrimary,
  backgroundColor: "transparent",
  borderColor: "currentColor",
  outline: "none",
  border: "1px solid var(--stroke, red)",
} });`,
      },
      {
        name: "data objects, other create calls and shadowed imports",
        code: `${stylex}
const payload = { color: "red" };
other.create({ x: { color: "blue" } });
function local(stylex) { return stylex.create({ x: { color: "red" } }); }
const view = <Widget data={{ color: "red" }} />;`,
      },
    ],
    invalid: [
      {
        name: "raw hex on color names the foreground family",
        code: `${stylex}
stylex.create({ x: {
  color: "#123456",
} });`,
        errors: [color("color", "colorVars.fg*", '"#123456"', 3, 10)],
      },
      {
        name: "color literal inside a border shorthand",
        code: `${stylex}
stylex.create({ x: {
  border: "1px solid red",
} });`,
        errors: [color("border", "colorVars", '"1px solid red"', 3, 11)],
      },
      {
        name: "StyleX condition keeps the property context",
        code: `${stylex}
stylex.create({ x: {
  backgroundColor: {
    default: colorVars.bgCanvas,
    ":hover": "red",
  },
} });`,
        errors: [color("backgroundColor", "colorVars.bg*", '"red"', 5, 15)],
      },
      {
        name: "inline JSX style object",
        code: `const view = <div style={{
  color: "red",
}} />;`,
        errors: [color("color", "colorVars.fg*", '"red"', 2, 10)],
      },
    ],
  },
  "typography-tokens": {
    valid: [
      {
        name: "tokens, keywords and relative sizes",
        code: `${stylex}
stylex.create({
  x: { fontSize: typo.fontSizeMd, fontWeight: "inherit", lineHeight: 1.8 },
  y: { fontSize: "0.9em", lineHeight: "normal" },
});`,
      },
    ],
    invalid: [
      {
        name: "numeric font size",
        code: `${stylex}
stylex.create({ x: {
  fontSize: 13,
} });`,
        errors: [typography("fontSize", "typo.fontSize*", "13", 3, 13)],
      },
      {
        name: "fixed line height",
        code: `${stylex}
stylex.create({ x: {
  lineHeight: "24px",
} });`,
        errors: [typography("lineHeight", "typo.lineHeight*", '"24px"', 3, 15)],
      },
      {
        name: "only positive unitless line heights are relative",
        code: `${stylex}
stylex.create({ x: {
  lineHeight: -1.5,
} });`,
        errors: [typography("lineHeight", "typo.lineHeight*", "-1.5", 3, 15)],
      },
      {
        name: "both conditional branches",
        code: `${stylex}
stylex.create({ x: {
  fontSize: compact ? 13 : 17,
} });`,
        errors: [
          typography("fontSize", "typo.fontSize*", "13", 3, 23),
          typography("fontSize", "typo.fontSize*", "17", 3, 28),
        ],
      },
      {
        name: "TypeScript satisfies expression",
        code: `${stylex}
stylex.create({ x: {
  fontSize: (13 satisfies number),
} });`,
        errors: [typography("fontSize", "typo.fontSize*", "13", 3, 14)],
      },
    ],
  },
  "spacing-tokens": {
    valid: [
      {
        name: "tokens, zero, auto, variables and relative icon spacing",
        code: `${stylex}
stylex.create({
  x: {
    gap: spacingVars.space4,
    margin: "auto",
    padding: 0,
    rowGap: "0px",
    paddingInline: "var(--custom-space)",
    marginBlockStart: "0.05em",
    columnGap: customGap,
  },
  dynamic: (gap) => ({ gap }),
});`,
      },
      {
        name: "style names that match spacing properties",
        code: `${stylex}
stylex.create({ gap: { display: "grid", width: "auto" }, padding: { minHeight: "100%" } });`,
      },
      {
        name: "create from a different library",
        code: `import { create } from "@example/styles";
create({ x: { gap: 9 } });`,
      },
    ],
    invalid: [
      {
        name: "numeric padding",
        code: `${stylex}
stylex.create({ x: {
  padding: 9,
} });`,
        errors: [spacing("padding", "9", 3, 12)],
      },
      {
        name: "negative margin",
        code: `${stylex}
stylex.create({ x: {
  margin: -3,
} });`,
        errors: [spacing("margin", "-3", 3, 11)],
      },
      {
        name: "fixed entry in a fallback array",
        code: `${stylex}
stylex.create({ x: {
  margin: [0, "12px"],
} });`,
        errors: [spacing("margin", '"12px"', 3, 15)],
      },
      {
        name: "padding has no relative-unit allowance",
        code: `${stylex}
stylex.create({ x: {
  padding: "0.2em",
} });`,
        errors: [spacing("padding", '"0.2em"', 3, 12)],
      },
      {
        name: "aliased named create import",
        code: `import { create as make } from "@stylexjs/stylex";
make({ x: {
  gap: 8,
} });`,
        errors: [spacing("gap", "8", 3, 8)],
      },
      {
        name: "inline style with a TypeScript assertion",
        code: `const view = <div style={{
  gap: 9 as number,
}} />;`,
        errors: [spacing("gap", "9", 2, 8)],
      },
    ],
  },
  "radius-tokens": {
    valid: [
      {
        name: "tokens, variables, zero corners and keywords",
        code: `${stylex}
stylex.create({ x: {
  borderRadius: radiusVars.md,
  borderTopLeftRadius: "var(--corner)",
  borderTopRightRadius: 0,
  borderBottomLeftRadius: "0px",
  borderStartStartRadius: "inherit",
  borderEndEndRadius: "0 0 0 0",
} });
const view = <div style={{ borderRadius: radiusVars.full }} />;`,
      },
    ],
    invalid: [
      {
        name: "numeric radius",
        code: `${stylex}
stylex.create({ x: {
  borderRadius: 8,
} });`,
        errors: [radius("borderRadius", "8", 3, 17)],
      },
      {
        name: "corner longhand",
        code: `${stylex}
stylex.create({ x: {
  borderTopLeftRadius: "6px",
} });`,
        errors: [radius("borderTopLeftRadius", '"6px"', 3, 24)],
      },
      {
        name: "StyleX condition on a logical corner",
        code: `${stylex}
stylex.create({ x: {
  borderEndEndRadius: {
    default: radiusVars.md,
    ":hover": "12px",
  },
} });`,
        errors: [radius("borderEndEndRadius", '"12px"', 5, 15)],
      },
    ],
  },
  "color-format": {
    valid: [
      {
        name: "oklch definitions, references and non-color values",
        code: `${stylex}
export const vars = stylex.defineVars({
  canvas: "oklch(100% 0 0)",
  ref: "var(--other)",
  radius: "4px",
});`,
      },
      {
        name: "ordinary declarations, data and unrelated calls",
        code: `${stylex}
other.defineVars({ a: "#fff" });
const data = { "--x": "#fff" };
stylex.create({ x: { color: "#fff", background: "red" } });`,
      },
    ],
    invalid: [
      {
        name: "hex token definition",
        code: `${stylex}
export const vars = stylex.defineVars({
  canvas: "#fff",
  ok: "oklch(100% 0 0)",
});`,
        errors: [format("canvas", "#fff", 3, 11)],
      },
      {
        name: "conditional theme value names its token",
        code: `${stylex}
export const theme = stylex.createTheme(vars, {
  raised: {
    default: "oklch(100% 0 0)",
    "@media (prefers-color-scheme: dark)":
      "hsl(0 0% 10%)",
  },
});`,
        errors: [format("raised", "hsl()", 6, 7)],
      },
      {
        name: "custom property in a style declaration",
        code: `${stylex}
stylex.create({ x: {
  "--surface": "#eee",
  color: "#fff",
} });`,
        errors: [format("--surface", "#eee", 3, 16)],
      },
      {
        name: "custom property in an inline style",
        code: `const view = <div style={{
  "--tint": "#abc",
}} />;`,
        errors: [format("--tint", "#abc", 2, 13)],
      },
    ],
  },
  "prefer-components": {
    valid: [
      {
        name: "components and render targets",
        code: `import { Button } from "@bolerish/ui";
const view = <Button render={<a href="/docs" />}>Docs</Button>;`,
      },
      {
        name: "hidden inputs, unmapped and self-styled elements",
        code: `const view = <>
  <input type="hidden" name="id" />
  <span />
  <button className="row" />
  <p style={{ margin: 0 }} />
  <a {...stylex.props(styles.link)} />
</>;`,
      },
    ],
    invalid: [
      {
        name: "raw button",
        code: 'const view = <button type="button">Save</button>;',
        errors: [component("<Button>", "button")],
      },
      {
        name: "checkbox input",
        code: 'const view = <input type="checkbox" />;',
        errors: [component("<Checkbox>", 'input type="checkbox"')],
      },
      {
        name: "static input type in an expression, any case",
        code: 'const view = <input type={"RANGE"} />;',
        errors: [component("<Slider>", 'input type="range"')],
      },
      {
        name: "select offers both components",
        code: "const view = <select />;",
        errors: [component("<NativeSelect> or <Select>", "select")],
      },
      {
        name: "plain prop spread is not styling",
        code: "const view = <h2 {...rest}>Title</h2>;",
        errors: [component("<Heading>", "h2")],
      },
    ],
  },
};
