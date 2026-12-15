# @bolerish/ui-lint

Foundations diagnostics for custom React UI in ESLint and Oxlint.
The package name is `@bolerish/ui-lint`. Replace old `@bolerish/lint` and
`@bolerish/eslint-plugin-ui` package imports and Oxlint specifiers when migrating; `bolerish-ui/*`
rule names and comment exceptions stay the same.

Install as a development dependency. Node 22+ is required.
The plugin has no runtime dependencies and works independently of the UI package.

## Setup

```sh
npm install --save-dev @bolerish/ui-lint
pnpm add -D @bolerish/ui-lint
yarn add --dev @bolerish/ui-lint
bun add --dev @bolerish/ui-lint
```

Configure ESLint or Oxlint below. TypeScript/JSX parser setup belongs to the app.
No StyleX compiler or UI runtime is required to load the rules.

## Rules

| Rule                            | Guidance                                                         |
| ------------------------------- | ---------------------------------------------------------------- |
| `bolerish-ui/color-tokens`      | `colorVars` for text, background and border colors               |
| `bolerish-ui/typography-tokens` | `typo` for font size, weight, family and line height             |
| `bolerish-ui/spacing-tokens`    | `spacingRoleVars` or `spacingVars` for gaps, padding and margins |
| `bolerish-ui/radius-tokens`     | `radiusVars` for border radius and individual corner radii       |
| `bolerish-ui/color-format`      | `oklch()` in token definitions and `--*` custom properties       |
| `bolerish-ui/prefer-components` | `@bolerish/ui` components instead of the raw elements they wrap  |

Token rules inspect literal values in imported `stylex.create()` and JSX inline
styles, including nested states and conditionals. Diagnostics name the matching
token family; they do not choose a semantic role or autofix values.
`color-tokens` also reads color shorthands (`background`, `border*`, `outline`,
`boxShadow`, `textShadow`) and reports only their color literals. `color-format`
reads `stylex.defineVars`, `createTheme`, `defineConsts` and `--*` values and
reports hex, `rgb()`, `hsl()`, `lab()`, `lch()`, `hwb()` and named colors;
`oklch()`, `var()` and `color-mix()` over `oklch()` pass. Enable it for apps,
not for a package that generates the palette itself.

`prefer-components` reports lowercase JSX elements that `@bolerish/ui` already
ships and names the component to import. An element with its own styling
(`style`, `className`, `class` or a spread of a call such as
`{...stylex.props(styles.row)}`) is deliberate composition and is skipped:

| Element                   | Component                  |
| ------------------------- | -------------------------- |
| `<button>`                | `Button`                   |
| `<input>`                 | `Input`                    |
| `<input type="checkbox">` | `Checkbox`                 |
| `<input type="radio">`    | `RadioGroup`               |
| `<input type="range">`    | `Slider`                   |
| `<textarea>`              | `Textarea`                 |
| `<select>`                | `NativeSelect` or `Select` |
| `<a>`                     | `Link`                     |
| `<label>`                 | `Label`                    |
| `<hr>`                    | `Separator`                |
| `<kbd>`                   | `Kbd`                      |
| `<h1>` to `<h6>`          | `Heading`                  |
| `<p>`                     | `Paragraph`                |
| `<table>`                 | `Table`                    |
| `<progress>`              | `Progress`                 |

A dynamic `type` is reported as `Input`. Hidden inputs and elements passed to a
component's `render` prop, such as `<Button render={<a href="/docs" />}>`, are
not reported. The rule has no autofix because each component's props and
styles differ from the raw element's.

## ESLint

```js
import bolerishUi from "@bolerish/ui-lint";

export default [
  {
    ...bolerishUi.configs.recommended,
    files: ["src/**/*.{js,jsx,ts,tsx}"],
  },
];
```

Configure the app's TypeScript/JSX parser separately. Use `configs.color`,
`configs.typography`, `configs.spacing`, `configs.radius` or `configs.components` for one group. Override rule IDs with
`off`, `warn` or `error` for narrower scopes.

## Oxlint

```json
{
  "jsPlugins": [{ "name": "bolerish-ui", "specifier": "@bolerish/ui-lint" }],
  "rules": {
    "bolerish-ui/color-tokens": "warn",
    "bolerish-ui/typography-tokens": "warn",
    "bolerish-ui/spacing-tokens": "warn",
    "bolerish-ui/radius-tokens": "warn",
    "bolerish-ui/color-format": "warn",
    "bolerish-ui/prefer-components": "warn"
  }
}
```

ESLint/Oxlint rule-specific disable comments work when inline comments are allowed:

```js
// eslint-disable-next-line bolerish-ui/spacing-tokens -- optical adjustment for this asset
const styles = stylex.create({ icon: { marginInlineStart: -1 } });
```

[The lint guide](https://ui.bolerish.com/docs/lint) covers configuration,
exceptions and inspection limits. Biome is not supported. Oxlint's JS plugin API
is alpha and outside Oxlint's semver guarantees. CI runs the rules on ESLint 9.39.x
and the latest ESLint 10.x, each with Oxlint 1.80.0 and the latest Oxlint 1.x.

## Boundaries

The ESLint/Oxlint rules do not analyze CSS files, class strings, referenced objects,
CommonJS or JavaScript shorthand object properties (`{ color }`). Variables/expressions do not prove token use. Positive relative
`em` typography/margins/gaps and unitless line heights are permitted; padding has
no relative-unit allowance. Zero spacing and zero radius (square corners) are permitted. Width, height, contrast and semantic role need review.

`@bolerish/ui-lint/foundations` exports the same property/token/allowed
value metadata used by the rules. Only `dist/`, this README and package metadata
are distributed. ESLint is an optional peer for configuration types.

## Parsed CSS declarations

`@bolerish/ui-lint/declarations` exports `checkDeclarations(records)` for parsed
`{property, value, line, column}` records. It shares the same Foundations metadata
and allowed static-value policy as the JS rules, with CSS kebab-case support.
It has no parser or runtime dependencies and does not read or change files.

Results contain located `diagnostics` and `coverage` (`checked`, `outsideScope`,
`unreviewed`, `complete`). Color, typography, spacing and radius literals are checked;
geometry and component choice remain review tasks. Variables, functions, quoted
or escaped values, custom-property definitions and token-bearing shorthands are
unreviewed. Fallbacks and aliases do not establish token provenance. The caller
must separately account for syntax errors, descriptors and at-rules from its parser.
An empty result or `coverage.complete` is not a conformance or accessibility verdict.

The docs MCP's `check_css` tool supplies PostCSS parsing and exposes these checks
to agents. ESLint/Oxlint does not automatically run that tool or scan CSS files.

## Development

```sh
pnpm --filter @bolerish/ui-lint typecheck
pnpm --filter @bolerish/ui-lint test
```

Source and tests live together in `src/`; distribution contracts live beside
`package.json`. Tests run the compiled plugin in actual ESLint/Oxlint engines and
check typed configurations and packed consumers. Rebuild after source edits
before expecting the local editor integration to use them.

The plugin's development compiler is pinned to TypeScript ~6.0.3 because
typescript-eslint 8.72 supports TypeScript <6.1. Revisit both together when
upgrading typescript-eslint. The compiled plugin does not import TypeScript at
runtime; this pin does not constrain consumer apps.
