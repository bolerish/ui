"use client";

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import {
  colorVars,
  radiusVars,
  sizeVars,
  spacingVars,
  typo,
} from "@bolerish/tokens/semantic.stylex";
import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";

import type { ControlLayoutStyles } from "./styles/control-layout";
import { focusRing } from "./styles/focus-ring";
import { mergeStyles } from "./styles/merge-styles";
import type { StyledProps } from "./styles/merge-styles";
import { motion } from "./styles/motion";
import { surfaceStyles } from "./styles/surface";
import { toggleMarker } from "./styles/toggle-marker.stylex";

const styles = stylex.create({
  root: {
    alignItems: "center",
    borderColor: "transparent",
    borderRadius: radiusVars.md,
    borderStyle: "solid",
    borderWidth: sizeVars.stroke,
    color: colorVars.fgPrimary,
    cursor: "pointer",
    display: "inline-flex",
    fontSize: typo.fontSizeSm,
    fontWeight: typo.fontWeightMedium,
    gap: spacingVars.space1,
    justifyContent: "center",
    isolation: "isolate",
    position: "relative",
    transitionProperty:
      "background-color, border-color, color, opacity, transform, outline-color, outline-offset",
    "::after": {
      backgroundColor: {
        default: colorVars.interactionDefault,
        ":not(:disabled):hover": colorVars.interactionHover,
        ":not(:disabled):active": colorVars.interactionPressed,
      },
      borderRadius: "inherit",
      content: '""',
      inset: 0,
      pointerEvents: "none",
      position: "absolute",
      transitionProperty: "background-color",
      zIndex: -1,
    },
    ":disabled": { cursor: "not-allowed" },
  },

  softPressed: {
    backgroundColor: colorVars.interactionSelected,
  },
  pressed: {
    backgroundColor: colorVars.bgSelected,
    color: colorVars.fgPrimary,
  },
  unavailable: { backgroundColor: colorVars.interactionDisabled },
  disabled: {
    color: colorVars.fgDisabled,
    cursor: "not-allowed",
  },
});

const sizeStyles = stylex.create({
  sm: {
    height: sizeVars.controlSm,
    minWidth: sizeVars.controlSm,
    paddingInline: spacingVars.space2,
  },
  md: {
    height: sizeVars.controlMd,
    minWidth: sizeVars.controlMd,
    paddingInline: spacingVars.space3,
  },
  lg: {
    height: sizeVars.controlLg,
    minWidth: sizeVars.controlLg,
    paddingInline: spacingVars.space4,
  },
});

const variantStyles = stylex.create({
  ghost: { backgroundColor: "transparent" },
  soft: { backgroundColor: colorVars.bgSubtle },
  outline: { backgroundColor: colorVars.bgSurface, borderColor: colorVars.strokeDefault },
});

export type ToggleSize = "lg" | "md" | "sm";
export type ToggleVariant = "ghost" | "outline" | "soft";
/** `"default"` is the former name of `"ghost"` and is kept so existing code keeps working. */
export type ToggleVariantInput = ToggleVariant | "default";

export function resolveToggleVariant(variant: ToggleVariantInput): ToggleVariant {
  return variant === "default" ? "ghost" : variant;
}

export type ToggleProps = StyledProps<ComponentProps<typeof TogglePrimitive>> & {
  size?: ToggleSize;
  /** `ghost` has no border or fill until pressed. `default` is a deprecated alias of `ghost`. */
  variant?: ToggleVariantInput;
  xstyle?: ControlLayoutStyles;
};

export function Toggle({
  className,
  style,
  size = "md",
  variant: variantProp = "outline",
  xstyle,
  ...props
}: ToggleProps) {
  const variant = resolveToggleVariant(variantProp);
  function getToggleStyles(state: TogglePrimitive.State) {
    return mergeStyles(
      stylex.props(
        toggleMarker,
        focusRing.outside,
        styles.root,
        motion.pressable,
        sizeStyles[size],
        variantStyles[variant],
        variant === "outline" && !state.pressed && !state.disabled && surfaceStyles.control,
        state.pressed && styles.pressed,
        state.pressed && variant === "soft" && styles.softPressed,
        state.disabled && !state.pressed && styles.unavailable,
        state.disabled && styles.disabled,
        xstyle,
      ),
      className,
      style,
    );
  }
  return (
    <TogglePrimitive
      {...props}
      className={(state) => getToggleStyles(state).className}
      style={(state) => getToggleStyles(state).style}
    />
  );
}
