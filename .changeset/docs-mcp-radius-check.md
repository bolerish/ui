---
"@bolerish/docs-mcp": patch
---

`check_css` now reports literal `border-radius` and corner-radius values through `@bolerish/lint`'s new radius policy, and its tool description and limitations list radius alongside color, typography and spacing. Zero radii and CSS-wide keywords are not reported; `var()` values stay in `coverage.unreviewed`. No migration is required.
