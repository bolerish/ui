# Palette authoring

Author colors in OKLCH in `packages/tokens/palette.oklch.json`. Adjust lightness, chroma and hue, then
run `pnpm palette:generate` to emit literal OKLCH StyleX tokens. Do not edit the palette values in the
generated `color-palette.stylex.ts` directly.

- Write a `neutral*` gray step as `neutral(L% C)`. Generation keeps its lightness, applies the hue of
  `$neutralTone` and caps its chroma at `$neutralTone.maxChroma`, so one value sets the tint of every
  gray step. A `maxChroma` of `0` makes them achromatic.
- Solid colors keep OKLCH coordinates. Translucent colors include a percentage alpha.
- Generation rejects colors outside sRGB. Reduce chroma and review them again.
- `pnpm palette:check` compares generated values with the source. `pnpm test:tokens` checks conversion
  and contrast.

Consumers receive generated tokens that browsers resolve without JavaScript color conversion.
