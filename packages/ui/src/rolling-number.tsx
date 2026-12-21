import { typo } from "@bolerish/tokens/semantic.stylex";
import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";

import type { ControlPlacementStyles } from "./styles/control-layout";
import { mergeStyles } from "./styles/merge-styles";
import type { StyledProps } from "./styles/merge-styles";
import { motion } from "./styles/motion";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

const styles = stylex.create({
  root: {
    display: "inline-flex",
    fontVariantNumeric: "tabular-nums",
    lineHeight: typo.lineHeightNormal,
    position: "relative",
    whiteSpace: "pre",
  },
  text: {
    borderWidth: 0,
    clipPath: "inset(50%)",
    height: 1,
    margin: 0,
    overflow: "hidden",
    padding: 0,
    position: "absolute",
    whiteSpace: "nowrap",
    width: 1,
  },
  visual: { display: "inline-flex" },
  window: { display: "inline-block", height: "1lh", overflow: "hidden" },
  strip: (offset: string) => ({
    display: "flex",
    flexDirection: "column",
    transform: `translateY(${offset})`,
    transitionProperty: "transform",
  }),
  cell: { display: "block", height: "1lh" },
});

type Cell = { key: string; digit: number | null; text: string };

/**
 * Digits are keyed by their distance from the decimal point, not their index. Adding a
 * thousands digit therefore appends a new column and every existing digit keeps rolling
 * in place instead of remounting.
 */
function toCells(value: number, locales?: Intl.LocalesArgument, format?: Intl.NumberFormatOptions) {
  const formatter = new Intl.NumberFormat(locales, format);
  const parts = formatter.formatToParts(value);
  const numerals = new Intl.NumberFormat(locales, {
    numberingSystem: formatter.resolvedOptions().numberingSystem,
    useGrouping: false,
  });
  const glyphs = DIGITS.map((digit) => numerals.format(digit));
  const integerLength = parts
    .filter((part) => part.type === "integer")
    .reduce((total, part) => total + [...part.value].length, 0);
  const cells: Cell[] = [];
  let integerLeft = integerLength;
  let fractionIndex = 0;
  const seen = new Map<string, number>();
  for (const part of parts) {
    if (part.type === "integer" || part.type === "fraction") {
      for (const character of part.value) {
        const digit = glyphs.indexOf(character);
        const key = part.type === "integer" ? `i${--integerLeft}` : `f${fractionIndex++}`;
        cells.push({ key, digit: digit < 0 ? null : digit, text: character });
      }
    } else {
      const base = `${part.type}@${integerLeft}`;
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      cells.push({ key: `${base}#${count}`, digit: null, text: part.value });
    }
  }
  return { cells, glyphs, text: parts.map((part) => part.value).join("") };
}

export type RollingNumberProps = Omit<StyledProps<ComponentProps<"span">>, "children"> & {
  /** The number to show. Each digit rolls to its new value when this changes. */
  value: number;
  /** Locale used for grouping, decimal marks and digits. Defaults to the runtime locale. */
  locales?: Intl.LocalesArgument;
  /** `Intl.NumberFormat` options, for currency, percent, compact notation or fraction digits. */
  format?: Intl.NumberFormatOptions;
  xstyle?: ControlPlacementStyles;
};

export function RollingNumber({
  className,
  format,
  locales,
  style,
  value,
  xstyle,
  ...props
}: RollingNumberProps) {
  const { cells, glyphs, text } = toCells(value, locales, format);
  return (
    <span {...props} {...mergeStyles(stylex.props(styles.root, xstyle), className, style)}>
      <span {...stylex.props(styles.text)}>{text}</span>
      <span aria-hidden="true" {...stylex.props(styles.visual)}>
        {cells.map((cell) =>
          cell.digit === null ? (
            <span key={cell.key}>{cell.text}</span>
          ) : (
            <span key={cell.key} {...stylex.props(styles.window)}>
              <span {...stylex.props(styles.strip(`${cell.digit * -10}%`), motion.travel)}>
                {glyphs.map((glyph, digit) => (
                  <span key={digit} {...stylex.props(styles.cell)}>
                    {glyph}
                  </span>
                ))}
              </span>
            </span>
          ),
        )}
      </span>
    </span>
  );
}
