---
"@bolerish/ui": patch
---

`Link` now sets its corner radius, visible on the focus outline, with `radiusVars.sm` instead of a literal `0.125rem`. The corner grows from 2px to 4px at the default root font size and follows themes that override `radiusVars.sm`. No API change or migration is required.
