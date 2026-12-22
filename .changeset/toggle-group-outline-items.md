---
"@bolerish/ui": patch
---

ToggleGroup `variant="outline"` now shows its items as separate rounded segments inside the group border. Previously the pressed item drew its own inset line next to the group border, which looked like a double line, and it had a square edge on the inner side. The group keeps its border and surface and adds `space0_5` of inner padding and the same gap between items. Every item has the medium radius on all corners, and the pressed item is shown only by the `bgSelected` fill. The group grows by that padding and gap, 4px in height at default density. A `ToggleGroupItem` given `variant="outline"` no longer draws its own border, because the group draws the outline. The ghost and soft variants and the standalone Toggle are unchanged. No migration is required.
