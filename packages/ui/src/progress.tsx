"use client";

import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import { colorVars, radiusVars, sizeVars } from "@bolerish/tokens/semantic.stylex";
import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";

import type { ControlLayoutStyles } from "./styles/control-layout";
import { mergeStyles } from "./styles/merge-styles";
import type { StyledProps } from "./styles/merge-styles";
import { motion } from "./styles/motion";

const styles = stylex.create({
  root: {
    backgroundColor: colorVars.bgSubtle,
    borderRadius: radiusVars.full,
    height: sizeVars.trackMd,
    overflow: "hidden",
    width: "100%",
  },
  indicator: {
    backgroundColor: colorVars.bgActionPrimary,
    height: "100%",
    transitionProperty: "width",
  },
});

export type ProgressProps = StyledProps<ComponentProps<typeof ProgressPrimitive.Root>> & {
  xstyle?: ControlLayoutStyles;
};

export function Progress({ className, style, xstyle, ...props }: ProgressProps) {
  return (
    <ProgressPrimitive.Root
      {...props}
      {...mergeStyles(stylex.props(styles.root, xstyle), className, style)}
    >
      <ProgressPrimitive.Indicator {...stylex.props(styles.indicator, motion.expand)} />
    </ProgressPrimitive.Root>
  );
}
