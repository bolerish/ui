---
"@bolerish/ui": minor
---

Show the selected mark at the trailing edge of DropdownMenu checkbox and radio items (and so Menubar and ContextMenu), Select items and Combobox items, with the label at the leading edge. The mark sits in a fixed-size slot, so a row keeps its size when it is selected, and these items now use the same `space3` horizontal padding as plain menu items instead of reserving a leading gutter. `inset` on DropdownMenu items still works but no longer lines up with checkbox and radio items, which have no leading gutter now.

Add `multiple` to Combobox. `Combobox` is now a function component that forwards every Root prop; with `multiple`, `ComboboxInput` shows the selected values as removable chips before the text field and the list stays open while picking. Name each chip's remove button with the new `removeLabel` prop on `ComboboxInput`. Chip labels come from string values or from an object's `label`.
