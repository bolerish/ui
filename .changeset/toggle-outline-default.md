---
"@bolerish/ui": minor
---

Toggle and ToggleGroup now default to `variant="outline"`, so an unpressed control has a visible border. The borderless variant is now named `ghost`, matching Button; `default` still works as a deprecated alias of `ghost`, so pass `variant="ghost"` (or keep `variant="default"`) for the previous borderless look.
