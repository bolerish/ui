---
"@bolerish/ui-lint": minor
---

Report raw colors that bypassed the token rules. `color-tokens` now reads color shorthands (`background`, `border*`, `outline`, `columnRule`, `boxShadow`, `textShadow`) and reports only their color literals, leaving widths and styles alone. The new `color-format` rule, included in `recommended` and `configs.color`, requires `oklch()` in `stylex.defineVars`, `createTheme`, `defineConsts` and `--*` custom properties, where a raw hex value was previously read through `var()` without a diagnostic. Enable `color-format` for apps only; skip the package that generates the palette. Add `bolerish-ui/color-format` to explicit Oxlint rule lists to opt in.
