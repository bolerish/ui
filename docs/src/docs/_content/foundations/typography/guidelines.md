# Typography

Combining size, weight, and line height by role helps people scan headings and read the content they need. Choose type after deciding the information's priority and how much reading it requires.

## Selection guidelines

| Situation                       | Recommended choice                  | Code                                            |
| ------------------------------- | ----------------------------------- | ----------------------------------------------- |
| Page title                      | `fontSizeXl` + `fontWeightSemibold` | `<Heading level={1} size="page">…</Heading>`    |
| Section heading                 | `fontSizeLg` + `fontWeightSemibold` | `<Heading level={2} size="section">…</Heading>` |
| Longer reading content          | `fontSizeMd` + `lineHeightNormal`   | `<P>…</P>`                                      |
| Supporting text beside controls | `fontSizeSm` + `lineHeightNormal`   | `<P variant="description">…</P>`                |
| Supporting metadata             | `fontSizeXs`                        | `<P variant="caption">…</P>`                    |

Start with `lineHeightTight` for short headings and `lineHeightNormal` for multiline content. These combinations guide new screens; they do not replace typography already defined by `Button`, Toast, or `Field`.

### Alignment

Align adjacent titles and button labels on the title's first baseline instead of fixing the title height to the button. Align checkboxes with the first line of a label and description group, even when the description wraps.

> Do not shrink essential guidance or long translations to fit a fixed area. Allow wrapping and content-driven height. Check 200% zoom and long Korean and English text.

### Letter spacing and line height

- `typo` has no letter-spacing token. Do not tighten body text to look denser.
- Use `lineHeightTight` (1.25) for short headings and `lineHeightNormal` (1.5) for multi-line text.
- Adjust density with spacing and layout first, and keep content visible when users increase text spacing.
- Inline text can use `span` with tokens. Inline code may use a positive `em` size, and reading surfaces a unitless line height.
- Keep the user's font, unit and density choices. See [Accessibility](/docs/foundations/accessibility) for verification.

## Examples

### When a description wraps to two lines

Use `lineHeightTight` for the short heading and `lineHeightNormal` for the description. Align an adjacent button with the heading's first line and let the description grow below it. Fixing the heading to the button height makes that relationship fragile when text wraps.

### Apply styles to semantic elements

- Use [P](/docs/components/p) for paragraphs. Its `body`, `description` and `caption` variants set size, line height and color.
- Use [Heading](/docs/components/heading) to choose the HTML level apart from the visual size.
- Keep the dedicated Field components for field descriptions and errors.
