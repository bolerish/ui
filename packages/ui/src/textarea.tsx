import {
  colorVars,
  radiusVars,
  sizeVars,
  spacingVars,
  typo,
} from "@bolerish/tokens/semantic.stylex";
import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";

import type { ControlFieldStyles } from "./styles/control-layout";
import { focusRing } from "./styles/focus-ring";
import { mergeStyles } from "./styles/merge-styles";
import type { StyledProps } from "./styles/merge-styles";
import { motion } from "./styles/motion";
import { surfaceStyles } from "./styles/surface";

const styles = stylex.create({
  root: {
    backgroundColor: colorVars.bgSurface,
    borderColor: colorVars.strokeControl,
    borderRadius: radiusVars.lg,
    borderStyle: "solid",
    borderWidth: sizeVars.stroke,
    color: colorVars.fgPrimary,
    fontFamily: typo.fontFamilyBody,
    fontSize: typo.fontSizeSm,
    lineHeight: typo.lineHeightNormal,
    minHeight: "5rem",
    padding: spacingVars.space3,
    resize: "vertical",
    transitionProperty: "border-color, opacity, outline-color, outline-offset",
    width: "100%",
    "::placeholder": { color: colorVars.fgTertiary },
    ":hover:not(:disabled):not([aria-invalid='true']):not(:user-invalid):not(:focus-visible)": {
      borderColor: colorVars.strokeControl,
    },
    ":focus-visible": {
      borderColor: colorVars.strokeFocus,
    },
    ":disabled": {
      backgroundColor: colorVars.bgSubtle,
      borderColor: colorVars.strokeDefault,
      color: colorVars.fgDisabled,
      cursor: "not-allowed",
      resize: "none",
      ":hover": { borderColor: colorVars.strokeDefault },
    },
    ":user-invalid": {
      "--bolerish-focus-color": colorVars.strokeFeedbackError,
      borderColor: colorVars.strokeFeedbackError,
      ":focus-visible": {
        borderColor: colorVars.strokeFeedbackError,
      },
    },
  },
  invalid: {
    "--bolerish-focus-color": colorVars.strokeFeedbackError,
    borderColor: colorVars.strokeFeedbackError,
    ":focus-visible": {
      borderColor: colorVars.strokeFeedbackError,
    },
  },
});

export type TextareaProps = StyledProps<ComponentProps<"textarea">> & {
  xstyle?: ControlFieldStyles;
};

export function Textarea({
  className,
  style,
  "aria-invalid": ariaInvalid,
  xstyle,
  ...props
}: TextareaProps) {
  const isInvalid = ariaInvalid === true || ariaInvalid === "true";
  return (
    <textarea
      {...props}
      aria-invalid={ariaInvalid}
      {...mergeStyles(
        stylex.props(
          focusRing.tight,
          styles.root,
          motion.feedback,
          !props.disabled && surfaceStyles.control,
          isInvalid && styles.invalid,
          xstyle,
        ),
        className,
        style,
      )}
    />
  );
}
