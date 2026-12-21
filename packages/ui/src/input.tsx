"use client";

import { Input as InputPrimitive } from "@base-ui/react/input";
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

const styles = stylex.create({
  root: {
    appearance: "none",
    backgroundColor: colorVars.bgSurface,
    borderColor: colorVars.strokeControl,
    borderRadius: radiusVars.lg,
    borderStyle: "solid",
    borderWidth: sizeVars.stroke,
    color: colorVars.fgPrimary,
    fontSize: typo.fontSizeSm,
    fontFamily: typo.fontFamilyBody,
    height: sizeVars.controlMd,
    lineHeight: typo.lineHeightNormal,
    minWidth: 0,
    paddingInline: spacingVars.space3,
    transitionProperty: "border-color, opacity, outline-color, outline-offset",
    width: "100%",
    "::placeholder": {
      color: colorVars.fgTertiary,
    },
    ":hover:not(:disabled):not([aria-invalid='true']):not(:user-invalid):not(:focus-visible)": {
      borderColor: colorVars.strokeControl,
    },
    ":disabled": {
      backgroundColor: colorVars.bgSubtle,
      borderColor: colorVars.strokeDefault,
      color: colorVars.fgDisabled,
      cursor: "not-allowed",
      ":hover": { borderColor: colorVars.strokeDefault },
    },
    ":user-invalid": {
      "--bolerish-focus-color": colorVars.strokeFeedbackError,
      borderColor: colorVars.strokeFeedbackError,
    },
  },
  inline: {
    backgroundColor: "transparent",
    borderWidth: 0,
    borderRadius: 0,
    paddingInline: spacingVars.space1,
    paddingBlock: 0,
    fontSize: "inherit",
    fontWeight: "inherit",
    lineHeight: "inherit",
    color: "inherit",
  },
  none: {
    backgroundColor: "transparent",
    borderWidth: 0,
    ":is([aria-invalid='true'],:user-invalid)": {
      outlineColor: colorVars.strokeFeedbackError,
      outlineOffset: sizeVars.stroke,
      outlineStyle: "solid",
      outlineWidth: sizeVars.stroke,
      ":focus-visible": { outlineWidth: sizeVars.focusRing },
    },
  },
  underline: {
    backgroundColor: "transparent",
    borderRadius: 0,
    borderWidth: 0,
    borderBottomWidth: sizeVars.stroke,
    ":focus-visible": {
      borderBottomColor: `var(--bolerish-focus-color, ${colorVars.strokeFocus})`,
      boxShadow: `0 ${sizeVars.stroke} 0 var(--bolerish-focus-color, ${colorVars.strokeFocus})`,
      outlineStyle: "none",
      "@media (forced-colors: active)": {
        borderBottomWidth: sizeVars.focusRing,
        boxShadow: "none",
      },
    },
  },
  invalid: {
    "--bolerish-focus-color": colorVars.strokeFeedbackError,
    borderColor: colorVars.strokeFeedbackError,
  },
});

export type InputProps = StyledProps<ComponentProps<typeof InputPrimitive>> & {
  xstyle?: ControlLayoutStyles;
  variant?: "outline" | "inline" | "none" | "underline";
};

export function Input({
  className,
  style,
  "aria-invalid": ariaInvalid,
  variant = "outline",
  xstyle,
  ...props
}: InputProps) {
  const isInvalid = ariaInvalid === true || ariaInvalid === "true";
  return (
    <InputPrimitive
      {...props}
      aria-invalid={ariaInvalid}
      {...mergeStyles(
        stylex.props(
          variant !== "underline" && focusRing.tight,
          styles.root,
          motion.feedback,
          variant === "outline" && !props.disabled && surfaceStyles.control,
          variant === "inline" && styles.inline,
          variant === "none" && styles.none,
          variant === "underline" && styles.underline,
          isInvalid && styles.invalid,
          xstyle,
        ),
        className,
        style,
      )}
    />
  );
}
