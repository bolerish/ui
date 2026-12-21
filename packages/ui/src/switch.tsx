"use client";

import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { colorVars, radiusVars, sizeVars, spacingVars } from "@bolerish/tokens/semantic.stylex";
import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";

import type { ControlPlacementStyles } from "./styles/control-layout";
import { focusRing } from "./styles/focus-ring";
import { mergeStyles } from "./styles/merge-styles";
import type { StyledProps } from "./styles/merge-styles";
import { motion } from "./styles/motion";

const styles = stylex.create({
  root: {
    alignItems: "center",
    appearance: "none",
    backgroundColor: {
      default: colorVars.strokeControl,
      ":is([data-checked])": colorVars.bgActionPrimary,
      ":is([data-disabled])": colorVars.interactionDisabled,
    },
    borderStyle: "none",
    borderWidth: 0,
    borderRadius: radiusVars.full,
    cursor: { default: "pointer", ":is([data-disabled])": "not-allowed" },
    display: "inline-flex",
    flexShrink: 0,
    padding: spacingVars.space0_5,
    transitionProperty: "background-color, opacity, outline-color, outline-offset",
  },
  thumb: {
    backgroundColor: {
      default: colorVars.fgOnActionPrimary,
      ":is([data-disabled] *)": colorVars.fgDisabled,
    },
    borderRadius: radiusVars.full,
    display: "block",
    transitionProperty: "transform",
  },
});

const sizeStyles = stylex.create({
  sm: { height: sizeVars.controlXs, width: sizeVars.controlSm },
  md: { height: sizeVars.controlXs, width: sizeVars.controlLg },
});

const thumbSizeStyles = stylex.create({
  sm: {
    height: sizeVars.iconMd,
    transform: {
      default: "translateX(0)",
      ":is([data-checked] *)": `translateX(${spacingVars.space3})`,
    },
    width: sizeVars.iconMd,
  },
  md: {
    height: sizeVars.iconLg,
    transform: {
      default: "translateX(0)",
      ":is([data-checked] *)": `translateX(${spacingVars.space4})`,
    },
    width: sizeVars.iconLg,
  },
});

export type SwitchProps = StyledProps<ComponentProps<typeof SwitchPrimitive.Root>> & {
  size?: "md" | "sm";
  xstyle?: ControlPlacementStyles;
};

export function Switch({ className, style, size = "md", xstyle, ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      {...props}
      {...mergeStyles(
        stylex.props(focusRing.outside, styles.root, motion.feedback, sizeStyles[size], xstyle),
        className,
        style,
      )}
    >
      <SwitchPrimitive.Thumb
        {...stylex.props(styles.thumb, motion.travel, thumbSizeStyles[size])}
      />
    </SwitchPrimitive.Root>
  );
}
