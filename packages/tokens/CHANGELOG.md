# @bolerish/tokens

## 2.3.0

No changes in this release.

## 2.2.1

No changes in this release.

## 2.2.0

### Minor Changes

- ffb1113: Add the motion primitives the new roles use: `motionVars.durationQuick`, `durationSpring`, `durationShimmer`, `easingSpring`, `easingSpringBounce`, `scalePress` and `scaleEnter`, plus `colorVars.bgSkeletonHighlight`. The spring easings are CSS `linear()` samples of a critically damped (ratio 1) and an under-damped (ratio 0.7) spring. Themes may override `bgSkeletonHighlight`; those that do not keep the built-in translucent white highlight. Existing tokens are unchanged. The Motion foundation documents which role uses which token.

### Patch Changes

- 8ca9e34: The `neutral*` gray steps no longer have a blue cast. Each step keeps its lightness and now uses hue 286, the Zinc hue of the primary colors, with chroma capped at 0.004. Contrast between the semantic text, stroke and background pairs changes by at most 0.06, and no tested pair crosses a threshold. Semantic token names and their palette mappings are unchanged.
  
  - `neutral50`, `neutral800`, `neutral850`, `neutral900` and `neutral950` keep their chroma and move from hue 245–248 to 286, so the dark canvas, surface and raised surface are no longer cool.
  - `neutral175`, `neutral300`, `neutral350`, `neutral400`, `neutral450`, `neutral500`, `neutral550` and `neutral600` drop from chroma 0.008–0.015 at hue 255–264 to 0.004 at hue 286. This reaches `fgSecondary`, light `strokeControl` and dark `strokeStrong`.
  - `neutral100`, `neutral150` and `neutral700` take the values the selected and pressed backgrounds use: light `bgSelected`, `bgDropTarget`, `bgSurfacePressed` and `bgRaisedPressed`, and dark `bgSelected`, `bgDropTarget`, `bgRaisedPressed`, `interactionSelected` and `interactionDisabled`. For example `neutral150` goes from `oklch(95.44668% 0.004559 258.325)` to `oklch(95.44668% 0.001342 286)`.
  - `neutral200` moves from hue 286.374 to 286. `neutral0` and `neutral1000` are unchanged.
  
  The named grays `chalk`, `fog`, `silver`, `steel`, `iron`, `graphite` and `carbon` are unchanged, so `fgPrimary`, `fgTertiary`, `fgDisabled`, the focus stroke, light `bgInverse`, dark `strokeControl` and dark `bgSkeleton` keep their current color. In `palette.oklch.json` a gray step is written as `neutral(L% C)` and takes its hue and chroma cap from the single `$neutralTone` entry. Themes that override these tokens keep their own values and need no migration.

## 2.1.2

No changes in this release.

## 2.1.1

No changes in this release.

## 2.1.0

No changes in this release.

## 2.0.0

No changes in this release.

## 1.0.1

No changes in this release.

## 1.0.0

### Minor Changes

- f2a9ba4: Add intermediate neutral colors and refine light/dark text and surface hierarchy. Increase section and page typography to 20/32px while preserving token names and user settings. Review layouts and custom theme overrides when upgrading.

### Patch Changes

- 547ee4a: Refine the existing subtle, floating and overlay shadows with contact and ambient layers in light and dark themes. Token names and component APIs remain unchanged; existing consumers receive the updated appearance without migration.
- 05b0ed6: Emit palette colors as OKLCH instead of HEX, preserving the authored colors and alpha. Consumers reading raw token CSS values must accept OKLCH syntax.
- 5a7219d: Use the bright #e5484d error accent as text over a 12% red fill for destructive actions and error feedback in both themes. This deliberately prioritizes the reference appearance over the 4.5:1 small-text contrast target; check suitability for your product. Other semantic feedback roles retain their values.
- 09caebb: Use subtle 12% tinted information, success and warning feedback backgrounds with readable theme-specific foregrounds and stronger semantic borders. Error feedback also uses a readable theme-specific foreground. The light canvas is now pure white; the dark canvas is unchanged. Existing semantic token names remain compatible and require no migration.

## 0.18.1

No changes in this release.

## 0.18.0

No changes in this release.

## 0.17.0

No changes in this release.

## 0.16.0

No changes in this release.

## 0.15.0

No changes in this release.

## 0.14.0

No changes in this release.

## 0.13.0

### Patch Changes

- 67a2652: Keep the token release aligned with `@bolerish/ui` through their fixed release
  group. Exported token names and runtime CSS variable names remain stable;
  existing token imports require no migration.

  Move palette conversion and generation tools into the token package for
  maintainers. Exclude these authoring tools, colocated tests and test support from
  the published package while retaining the token source exports.
- Make standard surface borders easier to distinguish with black at 10% in light
  mode and white at 12% in dark mode. Existing `strokeDefault` consumers receive
  the revised boundaries without changing imports. Control, focus and interaction
  tokens retain their existing roles and values.
