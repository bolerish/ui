---
"@bolerish/ui": minor
---

Add Stack, a `div` that lays its children out without layout wrappers or inline styles. `layout` is `row` (default), `column` or `grid`; a grid requires `columns`, one to six equal-width columns, and `columns` is a type error with the other layouts. `gap` takes a spacing scale step (`space0` to `space12`, default `space0`) or a gap role (`textGap`, `labelGap`, `inlineGap`, `fieldGap`, `sectionGap`), not a raw length. `align` sets cross-axis alignment and defaults to `stretch`, as CSS does; `justify` takes `start` (default), `center`, `end` or `between`; `wrap` applies to `row` and `column` only. Stack forwards `div` props and `ref`, and accepts `xstyle`, `className` and `style`. Import it from @bolerish/ui/stack or the package root. This is an addition; no migration is required.
