# Motion

Connecting the start and end of a change helps people keep their place. Pick the role that describes what is happening, and use its timing. Do not pick a duration or easing by feel.

## Roles

A component names a role. The role owns its duration, easing and reduced-motion behavior, so every component that does the same thing moves the same way. In `@bolerish/ui` the roles live in one module that every component uses; in your own code use the tokens in the same pairs.

| Role         | When                                                          | Duration                                                   | Easing                              |
| ------------ | ------------------------------------------------------------- | ---------------------------------------------------------- | ----------------------------------- |
| **feedback** | Hover, focus, and color or border changes                     | `durationFast` 120ms                                       | `easingStandard`                    |
| **press**    | A standalone button-shaped control is pressed                 | in `durationFast`, out `durationSpring` 320ms              | in `easingStandard`, out spring     |
| **travel**   | Something moves to a new place: thumb, indicator, mark, digit | `durationSpring` 320ms                                     | `easingSpring`                      |
| **expand**   | A region opens, closes or resizes in place                    | `durationNormal` 180ms                                     | `easingStandard`                    |
| **popup**    | A small surface anchored to its trigger                       | in `durationFast` 120ms, out `durationQuick` 80ms          | in `easingEnter`, out `easingExit`  |
| **modal**    | Dialog, AlertDialog and Drawer                                | in `durationSlow` 240ms, out `durationNormal` 180ms        | in `easingEnter`, out `easingExit`  |
| **loading**  | An indeterminate loop                                         | `durationLoading` 700ms spin, `durationShimmer` 1.6s sweep | linear spin, `easingStandard` sweep |

### Rules that apply to every role

- **Exits run at about 70% of the entrance.** Nobody should wait for a surface to leave.
- **Springs are for travel.** `easingSpring` has no overshoot and a long, soft tail. `easingSpringBounce` overshoots by about 5% and is only for motion that follows a flick or throw. Never use it on color or opacity.
- **One start scale.** Every popup and modal grows from `scaleEnter` (0.96). A press shrinks to `scalePress` (0.97). Do not invent a third scale.
- **Anchor to the source.** A popup scales from its trigger (`--transform-origin`), not from its center.
- **Keyboard focus fades in.** The focus ring uses the feedback timing and settles outward by one ring width, so it never appears at once. The ring is always laid out as a transparent outline and focus only changes its color and offset, because outline style cannot animate.
- **Prefer `transform` and `opacity`.** Animating `height`, `width` or `inset` is allowed only for the expand role, where the content size is unknown.
- **No looping for emphasis.** Do not add repeating animation just to draw attention.

### Press feedback

Respond when the pointer goes down, not when it is released. Standalone, button-shaped controls scale on press: `Button`, `Toggle`, pagination links and the calendar's month buttons. Rows, list items, fields, day cells and the segments of a group do not, because their neighbors would move.

### Rolling numbers

Use `RollingNumber` when a value changes in place and people should see how it changed, such as a price, a count or a score. Each digit travels on the spring, and screen readers read the final formatted value. Do not use it for values that change faster than people can follow.

### Shared elements

A shared element is the same object before and after a change, so it should travel instead of cross-fading. `Tabs` does this with its sliding indicator. For other cases, give the element the same `view-transition-name` in both states and run the update inside `document.startViewTransition`. Skip the call when the resolved motion preference is reduced or off, and use a unique name per element on the page.

### Loading placeholders

`Skeleton` sweeps a highlight across its shape using only `transform`. Match the placeholder's shape and size to the content that replaces it.

### Springs in CSS and in code

CSS transitions always start from the current value, so a spring keeps its position when the user changes their mind mid-motion. They cannot inherit finger velocity. For drag and release interactions, animate with a spring library and hand it the release velocity.

### Reduced motion

Respect `prefers-reduced-motion`. Every role already does this: durations collapse, scales and travel are dropped, and color and opacity changes remain. Retain progress text and state when reducing rotation or movement. Only an explicit end-user runtime choice may override the OS preference.

> If scaling blurs text and borders, consider translation, dimensions, or opacity instead. Do not make people wait for decoration after loading completes.

## Examples

### When a panel opens and closes

A popup uses the popup role: it grows from its trigger over 120ms and leaves in 80ms. A dialog uses the modal role: 240ms in, 180ms out. The open panel and any pending state must remain clear when motion is reduced.

## App defaults and user preferences

Load the `@bolerish/ui` stylesheet to follow OS reduced motion by default.
Set `data-bolerish-motion` on `html` to `system`, `on` or `off`.
Only the end user's explicit `on` overrides OS reduced motion. Removing the
attribute follows the OS. Your app owns the settings UI and persistence;
developers must not apply `on` automatically as their default.

```ts
import type { MotionPreference } from "@bolerish/ui";

function setMotionPreference(preference: MotionPreference) {
  document.documentElement.dataset.bolerishMotion = preference;
}
```

Keep loading copy and open states visible, and apply the same resolved choice
to JavaScript scrolling and View Transitions.
