---
"@bolerish/ui-lint": minor
"@bolerish/docs-mcp": patch
---

Rename `@bolerish/lint` to `@bolerish/ui-lint`. Replace package imports, the Oxlint `specifier` and `@bolerish/lint/foundations` or `/declarations` subpaths with the new name; `bolerish-ui/*` rule names, presets and comment exceptions are unchanged. The old package is not a compatibility alias.

Style names that match a CSS property, such as `fill: { minHeight: "100%" }` or `gap: { display: "grid" }`, no longer make the declarations inside them report as token violations. Real conditional values (`default`, `:hover`, `@media`) still check the property that contains them.
