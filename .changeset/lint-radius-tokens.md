---
"@bolerish/lint": minor
---

Add `bolerish-ui/radius-tokens`, which reports literal corner radii on `borderRadius` and the eight physical and logical corner longhands, such as `borderRadius: 8` or `borderTopLeftRadius: "6px"`, and names `radiusVars` instead. `0` (square corners), CSS-wide keywords, `var()` references and `radiusVars.*` values pass. The rule is included in `configs.recommended` as a warning and is available on its own as `configs.radius`, so projects using the recommended config will see new warnings. `@bolerish/lint/declarations` and the `foundations` metadata check the same properties, including four-value `border-radius` shorthands. To migrate, replace each literal with the matching `radiusVars` token, or set `bolerish-ui/radius-tokens` to `off` to keep the previous behavior.
