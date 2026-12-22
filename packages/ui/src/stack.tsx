import { spacingRoleVars, spacingVars } from "@bolerish/tokens/semantic.stylex";
import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";

import { mergeStyles } from "./styles/merge-styles";
import type { StyledProps } from "./styles/merge-styles";

type TokenName<Group> = Group extends stylex.VarGroup<infer Tokens> ? keyof Tokens : never;

/** A step of the spacing scale or a spacing role for gaps. */
export type StackGap =
  | TokenName<typeof spacingVars>
  | Extract<TokenName<typeof spacingRoleVars>, `${string}Gap`>;

type StackLayout =
  | { layout?: "row" | "column"; columns?: never; wrap?: boolean }
  | { layout: "grid"; columns: 1 | 2 | 3 | 4 | 5 | 6; wrap?: never };

export type StackProps = StyledProps<ComponentProps<"div">> &
  StackLayout & {
    align?: "start" | "center" | "end" | "stretch";
    gap?: StackGap;
    justify?: "start" | "center" | "end" | "between";
    xstyle?: stylex.StyleXStyles;
  };

export function Stack({
  className,
  style,
  layout = "row",
  columns,
  wrap = false,
  gap = "space0",
  align = "stretch",
  justify = "start",
  xstyle,
  ...props
}: StackProps) {
  return (
    <div
      {...props}
      {...mergeStyles(
        stylex.props(
          layoutStyles[layout],
          columns !== undefined && columnStyles[columns],
          wrap && styles.wrap,
          gapStyles[gap],
          alignStyles[align],
          justifyStyles[justify],
          xstyle,
        ),
        className,
        style,
      )}
    />
  );
}

const styles = stylex.create({
  wrap: { flexWrap: "wrap" },
});

const layoutStyles = stylex.create({
  row: { display: "flex", flexDirection: "row" },
  column: { display: "flex", flexDirection: "column" },
  grid: { display: "grid" },
});

const columnStyles = stylex.create({
  1: { gridTemplateColumns: "repeat(1, minmax(0, 1fr))" },
  2: { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" },
  3: { gridTemplateColumns: "repeat(3, minmax(0, 1fr))" },
  4: { gridTemplateColumns: "repeat(4, minmax(0, 1fr))" },
  5: { gridTemplateColumns: "repeat(5, minmax(0, 1fr))" },
  6: { gridTemplateColumns: "repeat(6, minmax(0, 1fr))" },
});

const gapStyles = stylex.create({
  space0: { gap: spacingVars.space0 },
  space0_5: { gap: spacingVars.space0_5 },
  space1: { gap: spacingVars.space1 },
  space2: { gap: spacingVars.space2 },
  space3: { gap: spacingVars.space3 },
  space4: { gap: spacingVars.space4 },
  space5: { gap: spacingVars.space5 },
  space6: { gap: spacingVars.space6 },
  space8: { gap: spacingVars.space8 },
  space10: { gap: spacingVars.space10 },
  space12: { gap: spacingVars.space12 },
  sectionGap: { gap: spacingRoleVars.sectionGap },
  fieldGap: { gap: spacingRoleVars.fieldGap },
  labelGap: { gap: spacingRoleVars.labelGap },
  inlineGap: { gap: spacingRoleVars.inlineGap },
  textGap: { gap: spacingRoleVars.textGap },
});

const alignStyles = stylex.create({
  start: { alignItems: "start" },
  center: { alignItems: "center" },
  end: { alignItems: "end" },
  stretch: { alignItems: "stretch" },
});

const justifyStyles = stylex.create({
  start: { justifyContent: "start" },
  center: { justifyContent: "center" },
  end: { justifyContent: "end" },
  between: { justifyContent: "space-between" },
});
