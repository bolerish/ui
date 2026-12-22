"use client";

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import {
  colorVars,
  radiusVars,
  sizeVars,
  spacingVars,
  typo,
} from "@bolerish/tokens/semantic.stylex";
import * as stylex from "@stylexjs/stylex";
import { createContext, useContext, type ComponentProps, type ReactNode } from "react";

import type { ControlLayoutStyles, ControlPlacementStyles } from "./styles/control-layout";
import { focusRing } from "./styles/focus-ring";
import { mergeStyles } from "./styles/merge-styles";
import type { StyledProps } from "./styles/merge-styles";
import { motion } from "./styles/motion";
import { surfaceStyles } from "./styles/surface";
import { toggleMarker } from "./styles/toggle-marker.stylex";
import { resolveToggleVariant } from "./toggle";
import type { ToggleSize, ToggleVariant, ToggleVariantInput } from "./toggle";

const styles = stylex.create({
  root: { alignItems: "center", display: "inline-flex", width: "fit-content" },

  outlineItem: {
    borderColor: "transparent",
    borderRadius: 0,
    marginInlineStart: `calc(${sizeVars.stroke} * -1)`,
    ":first-child": {
      borderStartStartRadius: radiusVars.lg,
      borderEndStartRadius: radiusVars.lg,
    },
    ":last-child": {
      borderStartEndRadius: radiusVars.lg,
      borderEndEndRadius: radiusVars.lg,
    },
  },
  item: {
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
      "background-color, border-color, color, opacity, outline-color, outline-offset",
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
  itemPressed: {
    backgroundColor: colorVars.bgSelected,
    color: colorVars.fgPrimary,
  },
  outlinePressed: {
    boxShadow: `inset 0 0 0 ${sizeVars.stroke} ${colorVars.strokeDefault}`,
  },
  unavailable: { backgroundColor: colorVars.interactionDisabled },
  itemDisabled: {
    color: colorVars.fgDisabled,
    cursor: "not-allowed",
  },
});

const variantStyles = stylex.create({
  ghost: { gap: spacingVars.space1 },
  soft: {
    gap: spacingVars.space0_5,
    padding: spacingVars.space0_5,
    backgroundColor: colorVars.bgSubtle,
    borderColor: colorVars.strokeDefault,
    borderStyle: "solid",
    borderWidth: sizeVars.stroke,
    borderRadius: radiusVars.lg,
  },
  outline: {
    backgroundColor: colorVars.bgSurface,
    borderColor: colorVars.strokeDefault,
    borderRadius: radiusVars.lg,
    borderStyle: "solid",
    borderWidth: sizeVars.stroke,
    gap: 0,
  },
});

const itemSizeStyles = stylex.create({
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

const itemVariantStyles = stylex.create({
  ghost: { backgroundColor: "transparent" },
  soft: { backgroundColor: "transparent" },
  outline: { backgroundColor: colorVars.bgSurface, borderColor: colorVars.strokeDefault },
});

type ToggleGroupContextValue = { size: ToggleSize; variant: ToggleVariant };
const ToggleGroupContext = createContext<ToggleGroupContextValue>({
  size: "md",
  variant: "outline",
});

export type ToggleGroupProps = StyledProps<ComponentProps<typeof ToggleGroupPrimitive>> & {
  children: ReactNode;
  size?: ToggleSize;
  /** `ghost` has no border or fill until pressed. `default` is a deprecated alias of `ghost`. */
  variant?: ToggleVariantInput;
  xstyle?: ControlLayoutStyles;
};

export function ToggleGroup({
  className,
  style,
  children,
  size = "md",
  variant: variantProp = "outline",
  xstyle,
  ...props
}: ToggleGroupProps) {
  const variant = resolveToggleVariant(variantProp);
  return (
    <ToggleGroupPrimitive
      {...props}
      {...mergeStyles(
        stylex.props(
          styles.root,
          variantStyles[variant],
          variant === "outline" && surfaceStyles.control,
          xstyle,
        ),
        className,
        style,
      )}
    >
      <ToggleGroupContext value={{ size, variant }}>{children}</ToggleGroupContext>
    </ToggleGroupPrimitive>
  );
}

export type ToggleGroupItemProps = StyledProps<ComponentProps<typeof TogglePrimitive>> & {
  size?: ToggleSize;
  variant?: ToggleVariantInput;
  xstyle?: ControlPlacementStyles;
};

export function ToggleGroupItem({
  className,
  style,
  size,
  variant,
  xstyle,
  ...props
}: ToggleGroupItemProps) {
  const context = useContext(ToggleGroupContext);
  const finalSize = size ?? context.size;
  const finalVariant = variant === undefined ? context.variant : resolveToggleVariant(variant);
  function getToggleStyles(state: TogglePrimitive.State) {
    return mergeStyles(
      stylex.props(
        toggleMarker,
        focusRing.outside,
        styles.item,
        motion.feedback,
        itemSizeStyles[finalSize],
        itemVariantStyles[finalVariant],
        finalVariant === "outline" && !state.pressed && !state.disabled && surfaceStyles.control,
        state.pressed && styles.itemPressed,
        state.pressed && finalVariant === "outline" && styles.outlinePressed,
        state.pressed && finalVariant === "soft" && styles.softPressed,
        state.disabled && !state.pressed && styles.unavailable,
        state.disabled && styles.itemDisabled,
        finalVariant === "outline" && styles.outlineItem,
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
