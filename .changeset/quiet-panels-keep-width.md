---
"@bolerish/ui": patch
---

Accordion panel content no longer changes the accordion's width when it opens.
In a shrink-to-fit parent, the width now follows the triggers; set a width on the
parent or the accordion for a wider layout. Content that cannot wrap, such as a
wide table, needs its own horizontal scroll container.
