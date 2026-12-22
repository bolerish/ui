---
"@bolerish/tokens": patch
---

The `neutral*` gray steps no longer have a blue cast. Each step keeps its lightness and now uses hue 286, the Zinc hue of the primary colors, with chroma capped at 0.004. Contrast between the semantic text, stroke and background pairs changes by at most 0.06, and no tested pair crosses a threshold. Semantic token names and their palette mappings are unchanged.

- `neutral50`, `neutral800`, `neutral850`, `neutral900` and `neutral950` keep their chroma and move from hue 245–248 to 286, so the dark canvas, surface and raised surface are no longer cool.
- `neutral175`, `neutral300`, `neutral350`, `neutral400`, `neutral450`, `neutral500`, `neutral550` and `neutral600` drop from chroma 0.008–0.015 at hue 255–264 to 0.004 at hue 286. This reaches `fgSecondary`, light `strokeControl` and dark `strokeStrong`.
- `neutral100`, `neutral150` and `neutral700` take the values the selected and pressed backgrounds use: light `bgSelected`, `bgDropTarget`, `bgSurfacePressed` and `bgRaisedPressed`, and dark `bgSelected`, `bgDropTarget`, `bgRaisedPressed`, `interactionSelected` and `interactionDisabled`. For example `neutral150` goes from `oklch(95.44668% 0.004559 258.325)` to `oklch(95.44668% 0.001342 286)`.
- `neutral200` moves from hue 286.374 to 286. `neutral0` and `neutral1000` are unchanged.

The named grays `chalk`, `fog`, `silver`, `steel`, `iron`, `graphite` and `carbon` are unchanged, so `fgPrimary`, `fgTertiary`, `fgDisabled`, the focus stroke, light `bgInverse`, dark `strokeControl` and dark `bgSkeleton` keep their current color. In `palette.oklch.json` a gray step is written as `neutral(L% C)` and takes its hue and chroma cap from the single `$neutralTone` entry. Themes that override these tokens keep their own values and need no migration.
