---
"@bolerish/ui": minor
---

Make Dialog and Drawer `modal` mean what it says. Before, `modal={false}` and `"trap-focus"` still drew the backdrop and a full-screen viewport, so a click on the page only closed the dialog and never reached the page, and the three values looked the same. Now only `modal={true}` (the default) draws the dimmed backdrop and blocks the page; with `false` or `"trap-focus"` the page stays visible and clicks reach it. `Dialog` is now a function component that forwards every Root prop, so `Dialog.createHandle` is no longer available from it. A Drawer's `overlay` defaults to `visible` when modal and to `none` otherwise; pass `overlay` to keep the old dimmed backdrop on a non-modal drawer.
