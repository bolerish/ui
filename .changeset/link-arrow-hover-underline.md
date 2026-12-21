---
"@bolerish/ui": minor
---

Add `arrow` to Link, which shows an arrow-up-right icon after the label. It does not change `target` or `rel`. The `inline` and `current` variants no longer draw an underline at rest: it fades in on hover instead of the previous opacity change, so links in running text are told apart by color alone until hovered. `plain` is unchanged. `Link.ExternalIcon` now draws the same arrow-up-right glyph (previously arrow-square-out), centered on the text rather than raised.
