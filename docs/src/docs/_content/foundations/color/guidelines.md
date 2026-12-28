# Color

Consistent color roles help people distinguish essential content, supporting text, and available actions. Semantic tokens let you compose light and dark screens using the same decisions.

## Selection guidelines

| Situation                          | Recommended choice        | Code                                   |
| ---------------------------------- | ------------------------- | -------------------------------------- |
| Outer page background              | `colorVars.bgCanvas`      | `backgroundColor: colorVars.bgCanvas`  |
| Content surface                    | `colorVars.bgSurface`     | `backgroundColor: colorVars.bgSurface` |
| Subtle separation                  | `colorVars.bgSubtle`      | `backgroundColor: colorVars.bgSubtle`  |
| Raised surface, such as a popup    | `colorVars.bgRaised`      | `backgroundColor: colorVars.bgRaised`  |
| Headings and essential content     | `colorVars.fgPrimary`     | `color: colorVars.fgPrimary`           |
| Supporting information             | `colorVars.fgSecondary`   | `color: colorVars.fgSecondary`         |
| Standard divider                   | `colorVars.strokeDefault` | `borderColor: colorVars.strokeDefault` |
| Boundary that must remain distinct | `colorVars.strokeControl` | `borderColor: colorVars.strokeControl` |

Pair strong action backgrounds with `fgOnActionPrimary` or `fgOnActionDestructive`. Pair feedback tokens such as `fgFeedbackError` with a specific explanation.

## Examples

### Apply roles to a settings panel

Use `bgSurface` for the panel, `fgPrimary` for its title, and `fgSecondary` for supporting text. When saving fails, add an error role and a recovery message. Giving both supporting text and the error a muted treatment hides what needs attention.

> Keep the same semantic token across light and dark modes. Semantic tokens do not guarantee contrast for every foreground and background combination. Test the actual pairing and communicate state through more than color.

## Hierarchy and boundaries

Use `fgPrimary` for essential content, `fgSecondary` for readable supporting text,
`fgTertiary` for low-priority supplementary marks, and `fgDisabled` only for unavailable
controls. Supporting descriptions are not disabled content.

Use `strokeDefault` for decorative divisions, including menu separators. Use spacing and labels to distinguish action groups. Essential control boundaries use `strokeControl`; selection, error and focus retain dedicated tokens. A border alone does not guarantee sufficient contrast.

Follow the role composition contracts in [State](/docs/foundations/state)
for selection and drop backgrounds, foregrounds and borders. `bgSubtle` alone does not mean selected.

## Contrast

- Show primary actions and current progress through monochrome contrast. Use information, success, warning and error colors to communicate those states.
- Target 4.5:1 for text and 3:1 for essential control and focus boundaries.
- Destructive actions use red text on a red tint. Small text is not guaranteed 4.5:1; darken the foreground in your theme if your product requires it.
- Keep panels opaque.

## App-defined colors

Write colors in `stylex.defineVars`, `createTheme` and custom properties (`--*`) in OKLCH. A raw hex,
`rgb()` or `hsl()` value there is read through `var()` later and bypasses the token checks.
`bolerish-ui/color-format` reports it.

To change the package palette, see [palette authoring](https://github.com/bolerish/ui/blob/main/packages/tokens/palette/README.md).
