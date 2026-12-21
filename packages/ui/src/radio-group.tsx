"use client";

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import {
  colorVars,
  opacityVars,
  radiusVars,
  sizeVars,
  spacingVars,
} from "@bolerish/tokens/semantic.stylex";
import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";

import type { ControlLayoutStyles, ControlPlacementStyles } from "./styles/control-layout";
import { focusRing } from "./styles/focus-ring";
import { mergeStyles } from "./styles/merge-styles";
import type { StyledProps } from "./styles/merge-styles";
import { motion } from "./styles/motion";

const styles = stylex.create({
  group: { display: "flex", flexDirection: "column", gap: spacingVars.space3 },
  item: {
    alignItems: "center",
    backgroundColor: colorVars.bgSurface,
    borderColor: colorVars.strokeDefault,
    borderRadius: radiusVars.full,
    borderStyle: "solid",
    borderWidth: sizeVars.stroke,
    cursor: { default: "pointer", ":is([data-disabled])": "not-allowed" },
    display: "inline-flex",
    height: sizeVars.controlXs,
    justifyContent: "center",
    opacity: { default: 1, ":is([data-disabled])": opacityVars.disabled },
    transitionProperty: "border-color, opacity, outline-color, outline-offset",
    width: sizeVars.controlXs,
  },
  indicator: {
    alignItems: "center",
    display: "inline-flex",
    justifyContent: "center",
  },
  dot: {
    backgroundColor: colorVars.bgActionPrimary,
    borderRadius: radiusVars.full,
    height: sizeVars.iconXs,
    width: sizeVars.iconXs,
  },
});

export type RadioGroupProps = StyledProps<ComponentProps<typeof RadioGroupPrimitive>> & {
  xstyle?: ControlLayoutStyles;
};

export function RadioGroup({ className, style, xstyle, ...props }: RadioGroupProps) {
  return (
    <RadioGroupPrimitive
      {...props}
      {...mergeStyles(stylex.props(styles.group, xstyle), className, style)}
    />
  );
}

export type RadioGroupItemProps = StyledProps<ComponentProps<typeof RadioPrimitive.Root>> & {
  xstyle?: ControlPlacementStyles;
};

export function RadioGroupItem({ className, style, xstyle, ...props }: RadioGroupItemProps) {
  return (
    <RadioPrimitive.Root
      {...props}
      {...mergeStyles(
        stylex.props(focusRing.outside, styles.item, motion.feedback, xstyle),
        className,
        style,
      )}
    >
      <RadioPrimitive.Indicator {...stylex.props(styles.indicator, motion.mark)}>
        <span {...stylex.props(styles.dot)} />
      </RadioPrimitive.Indicator>
    </RadioPrimitive.Root>
  );
}
