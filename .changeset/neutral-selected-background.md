---
"@bolerish/tokens": patch
---

Selected, drop-target and pressed surface backgrounds are neutral instead of blue-tinted. Each keeps its lightness, so contrast and state order are unchanged.

- Light `bgSelected` and `bgDropTarget`: `oklch(95.44668% 0.004559 258.325)` to `oklch(95.44668% 0.001342 286.374)`.
- Light `bgSurfacePressed` and `bgRaisedPressed`: `oklch(97.29485% 0.00287 264.542)` to `oklch(97.29485% 0.001342 286.374)`.
- Dark `bgSelected`, `bgDropTarget`, `bgRaisedPressed`, `interactionSelected` and `interactionDisabled`: `oklch(26.44965% 0.009761 268.306)` to `oklch(26.44965% 0.004 286)`.

The palette steps `neutral100`, `neutral150` and `neutral700` carry the new values. `chalk` and `graphite` are unchanged, so text, strokes and the dark canvas keep their color. Pressed Toggle and ToggleGroup items, the active Sidebar item, Calendar range days, the current Pagination page, the open Menubar trigger and, in dark mode, the selected Tab and unavailable controls pick this up with no API change. Themes that override these tokens keep their own values and need no migration.
