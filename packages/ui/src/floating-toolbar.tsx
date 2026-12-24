"use client";

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { Toolbar as ToolbarPrimitive } from "@base-ui/react/toolbar";
import {
  colorVars,
  layerVars,
  radiusVars,
  sizeVars,
  spacingVars,
  typo,
} from "@bolerish/tokens/semantic.stylex";
import * as stylex from "@stylexjs/stylex";
import { Children, type ComponentProps, type ReactNode } from "react";

import { focusRing } from "./styles/focus-ring";
import { mergeStyles } from "./styles/merge-styles";
import type { StyledProps } from "./styles/merge-styles";
import { motion } from "./styles/motion";
import { surfaceStyles } from "./styles/surface";

const inset = `calc(${spacingVars.space1} + ${spacingVars.space0_5})`;

const styles = stylex.create({
  root: {
    alignItems: "center",
    // Concentric with the controls inside.
    borderRadius: `calc(${radiusVars.md} + ${inset})`,
    borderStyle: "solid",
    borderWidth: sizeVars.stroke,
    color: colorVars.fgPrimary,
    display: "flex",
    fontFamily: typo.fontFamilyBody,
    gap: spacingVars.space1,
    insetInline: 0,
    marginInline: "auto",
    maxWidth: `calc(100% - ${spacingVars.space4} * 2)`,
    overflowX: "auto",
    padding: inset,
    scrollbarWidth: "thin",
    width: "fit-content",
    zIndex: `calc(${layerVars.modalBackdrop} - 1)`,
  },
  group: { display: "flex", flexShrink: 0, gap: spacingVars.space1 },
  control: {
    alignItems: "center",
    appearance: "none",
    backgroundColor: {
      default: colorVars.interactionDefault,
      // A pressed or disabled control keeps its own fill under the pointer.
      ':hover:not([aria-pressed="true"], [aria-disabled="true"], :disabled)':
        colorVars.interactionHover,
      ':active:not([aria-pressed="true"], [aria-disabled="true"], :disabled)':
        colorVars.interactionPressed,
      ':is([aria-pressed="true"])': colorVars.bgSelected,
    },
    borderRadius: radiusVars.md,
    borderStyle: "none",
    color: {
      default: colorVars.fgPrimary,
      ':is([aria-disabled="true"], :disabled)': colorVars.fgDisabled,
    },
    cursor: { default: "pointer", ':is([aria-disabled="true"], :disabled)': "not-allowed" },
    display: "inline-flex",
    flexShrink: 0,
    fontFamily: typo.fontFamilyBody,
    fontWeight: typo.fontWeightMedium,
    gap: spacingVars.space2,
    height: sizeVars.controlMd,
    justifyContent: "center",
    lineHeight: 1,
    minWidth: sizeVars.controlMd,
    paddingBlock: 0,
    paddingInline: spacingVars.space2,
    transitionProperty: "background-color, color, outline-color, outline-offset",
    whiteSpace: "nowrap",
  },
  // Icons follow the font size, so a control without text gets a larger one.
  icon: { fontSize: typo.fontSizeLg },
  label: { fontSize: typo.fontSizeSm, paddingInline: spacingVars.space3 },
  separator: {
    backgroundColor: colorVars.strokeDefault,
    flexShrink: 0,
    height: sizeVars.iconMd,
    marginInline: spacingVars.space1,
    width: sizeVars.stroke,
  },
});

const positionStyles = stylex.create({
  fixed: { position: "fixed" },
  absolute: { position: "absolute" },
});

const sideStyles = stylex.create({
  top: { top: `calc(${spacingVars.space4} + env(safe-area-inset-top, 0px))` },
  bottom: { bottom: `calc(${spacingVars.space4} + env(safe-area-inset-bottom, 0px))` },
});

export type FloatingToolbarProps = StyledProps<
  Omit<ComponentProps<typeof ToolbarPrimitive.Root>, "orientation">
> & {
  /** `fixed` floats over the viewport. `absolute` floats inside the nearest positioned parent. */
  position?: "fixed" | "absolute";
  side?: "top" | "bottom";
  xstyle?: stylex.StyleXStyles;
};

export function FloatingToolbar({
  className,
  style,
  xstyle,
  position = "fixed",
  side = "bottom",
  ...props
}: FloatingToolbarProps) {
  return (
    <ToolbarPrimitive.Root
      {...props}
      {...mergeStyles(
        stylex.props(
          styles.root,
          surfaceStyles.floating,
          surfaceStyles.edge,
          positionStyles[position],
          sideStyles[side],
          xstyle,
        ),
        className,
        style,
      )}
    />
  );
}

function getControlProps(
  children: ReactNode,
  className: string | undefined,
  style: ComponentProps<"button">["style"],
) {
  const hasText = Children.toArray(children).some((child) => typeof child === "string");
  return mergeStyles(
    stylex.props(
      focusRing.inside,
      styles.control,
      motion.feedback,
      hasText ? styles.label : styles.icon,
    ),
    className,
    style,
  );
}

export type FloatingToolbarButtonProps = StyledProps<
  ComponentProps<typeof ToolbarPrimitive.Button>
>;

/** An action. Pass `render` with an unstyled trigger to open a popup from it. */
export function FloatingToolbarButton({
  children,
  className,
  style,
  ...props
}: FloatingToolbarButtonProps) {
  return (
    <ToolbarPrimitive.Button {...props} {...getControlProps(children, className, style)}>
      {children}
    </ToolbarPrimitive.Button>
  );
}

export type FloatingToolbarToggleProps = StyledProps<ComponentProps<typeof TogglePrimitive>>;

/** An on and off control, such as bold text. */
export function FloatingToolbarToggle({
  children,
  className,
  style,
  disabled,
  ...props
}: FloatingToolbarToggleProps) {
  return (
    <ToolbarPrimitive.Button
      disabled={disabled}
      render={<TogglePrimitive {...props} />}
      {...getControlProps(children, className, style)}
    >
      {children}
    </ToolbarPrimitive.Button>
  );
}

export function FloatingToolbarGroup({
  className,
  style,
  xstyle,
  ...props
}: StyledProps<ComponentProps<typeof ToolbarPrimitive.Group>> & {
  xstyle?: stylex.StyleXStyles;
}) {
  return (
    <ToolbarPrimitive.Group
      {...props}
      {...mergeStyles(stylex.props(styles.group, xstyle), className, style)}
    />
  );
}

export function FloatingToolbarSeparator({
  className,
  style,
  xstyle,
  ...props
}: StyledProps<ComponentProps<typeof ToolbarPrimitive.Separator>> & {
  xstyle?: stylex.StyleXStyles;
}) {
  return (
    <ToolbarPrimitive.Separator
      {...props}
      {...mergeStyles(stylex.props(styles.separator, xstyle), className, style)}
    />
  );
}
