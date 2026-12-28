# Spacing

Different gaps distinguish related information from separate tasks. Repeating the same spacing for the same relationship makes groups visible without adding borders everywhere.

## Selection guidelines

| Situation                    | Recommended choice             | Code                          |
| ---------------------------- | ------------------------------ | ----------------------------- |
| Icons and short labels       | `space1`, `space2`             | `gap: spacingVars.space2`     |
| Elements in one row or field | `space2`, `space3`             | `gap: spacingVars.space3`     |
| Related fields and rows      | `space3`, `space4`             | `gap: spacingVars.space4`     |
| Padding in cards and panels  | `space4`, `space6`             | `padding: spacingVars.space6` |
| Different sections           | `space8`, `space10`, `space12` | `gap: spacingVars.space8`     |

Choose values from `spacingVars`. Reserve `space0_5` for small boundary adjustments, not the primary layout of a new screen.

## Control density

Start with supported `md` / `controlMd` sizes for forms and `sm` / `controlSm` for dense
toolbars. Keep heights and inner spacing consistent within a group. Compact layouts must
not weaken content, error or focus cues.

Use `size="icon"` for icon-only buttons; distinguish glyph size from hit
area. For touch-first layouts choose a size or layout that accommodates `touchTarget`.
Use existing size APIs before introducing a universal `compact` prop.

## Spacing by purpose

Use `spacingRoleVars` for new layouts. These semantic roles reference the existing
`spacingVars` scale. Safe-area insets remain the app's responsibility.

| Token          | Purpose                      | Default  |
| -------------- | ---------------------------- | -------- |
| `pageGutter`   | Page inline padding          | `space4` |
| `panelPadding` | Card or panel padding        | `space4` |
| `sectionGap`   | Independent sections         | `space8` |
| `fieldGap`     | Related fields               | `space4` |
| `labelGap`     | Label, control and help text | `space2` |
| `inlineGap`    | Related elements in one row  | `space2` |
| `textGap`      | Text in `Field` or `Item`    | `space1` |

FieldSet and FieldGroup use fieldGap. Set sectionGap on the parent. Do not blindly
stack page and panel padding. Keep responsive exceptions in the owning layout.

> Do not hide alignment problems with arbitrary margins. Check baselines, line heights, control sizes and layout properties first.
