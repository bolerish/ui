---
"@bolerish/ui": minor
---

Unify motion behind named roles. Every component now takes its duration, easing and reduced-motion behavior from one shared set of roles (feedback, press, travel, expand, popup, modal, loading) instead of choosing its own values, so components that do the same thing move the same way. Visible changes: popups and modals all grow from one start scale (0.96, previously 0.95 to 0.98) and popups leave in 80ms instead of 120ms; Button, Toggle, Pagination links and the Calendar month buttons scale to 0.97 while pressed; the Switch thumb, Tabs indicator and Checkbox and RadioGroup marks travel on a critically damped spring and the marks scale in rather than appearing at full size; Skeleton sweeps a highlight using only transform and keeps a slow fade under reduced motion where it was previously static.

Add RollingNumber, which rolls each digit to its new value and exposes the full `Intl.NumberFormat` value to assistive technology. Import it from @bolerish/ui/rolling-number or the package root.

Reduced motion keeps color feedback and drops scale and travel unless the end user sets `data-bolerish-motion="on"`. No migration is required. Skeleton renders a positioned, clipped wrapper, so overrides that rely on it being unpositioned need review.

The keyboard focus ring now fades in and settles outward instead of appearing at once. Outline style cannot animate, so every focusable control lays the ring out as a transparent outline and focus changes only its color and offset. The Slider thumb now shows its focus ring for keyboard users; before, the ring never matched because focus lands on the thumb's hidden input.

Add `slide` to Tabs. It defaults to `true`: one indicator moves from the old tab to the new one, for `segmented` as well as `underline`; before, `segmented` changed color in place. Pass `slide={false}` for the previous in-place change. The selected tab paints the selection itself until the indicator is measured, so server-rendered output still shows the selection.
