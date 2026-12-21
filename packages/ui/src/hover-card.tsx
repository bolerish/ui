"use client";

import { PreviewCard } from "@base-ui/react/preview-card";
import {
  colorVars,
  layerVars,
  radiusVars,
  shadowVars,
  sizeVars,
  spacingVars,
  typo,
} from "@bolerish/tokens/semantic.stylex";
import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";

import { mergeStyles } from "./styles/merge-styles";
import type { StyledProps } from "./styles/merge-styles";
import { motion } from "./styles/motion";
import { surfaceStyles } from "./styles/surface";

const styles = stylex.create({
  popup: {
    backgroundColor: colorVars.bgRaised,
    borderColor: colorVars.strokeDefault,
    borderRadius: radiusVars.lg,
    borderStyle: "solid",
    borderWidth: sizeVars.stroke,
    boxShadow: shadowVars.floating,
    color: colorVars.fgPrimary,
    fontSize: typo.fontSizeSm,
    maxWidth: "20rem",
    outline: "none",
    padding: spacingVars.space4,
    zIndex: layerVars.popup,
  },
  trigger: {
    color: colorVars.fgPrimary,
    textDecorationLine: "none",
    textDecorationThickness: sizeVars.stroke,
    textUnderlineOffset: "0.25em",
    transitionProperty: "text-decoration-color",
    ":focus-visible": { textDecorationLine: "underline" },
    ":hover": { textDecorationLine: "underline" },
  },
});

export const HoverCard = PreviewCard.Root;

export type HoverCardTriggerProps = StyledProps<ComponentProps<typeof PreviewCard.Trigger>> & {
  xstyle?: stylex.StyleXStyles;
};

export function HoverCardTrigger({
  className,
  style,
  xstyle,
  delay = 150,
  ...props
}: HoverCardTriggerProps) {
  return (
    <PreviewCard.Trigger
      {...props}
      delay={delay}
      {...mergeStyles(stylex.props(styles.trigger, motion.feedback, xstyle), className, style)}
    />
  );
}

export type HoverCardContentProps = StyledProps<ComponentProps<typeof PreviewCard.Popup>> & {
  align?: StyledProps<ComponentProps<typeof PreviewCard.Positioner>>["align"];
  side?: StyledProps<ComponentProps<typeof PreviewCard.Positioner>>["side"];
  sideOffset?: number;
  xstyle?: stylex.StyleXStyles;
};

export function HoverCardContent({
  className,
  style,
  align = "center",
  side = "bottom",
  sideOffset = 6,
  xstyle,
  ...props
}: HoverCardContentProps) {
  function getPopupStyles(state: PreviewCard.Popup.State) {
    return mergeStyles(
      stylex.props(
        styles.popup,
        motion.popup,
        surfaceStyles.edge,
        surfaceStyles.floating,
        (state.transitionStatus === "starting" || state.transitionStatus === "ending") &&
          motion.popupHidden,
        state.transitionStatus === "ending" && motion.popupExit,
        xstyle,
      ),
      className,
      style,
    );
  }

  return (
    <PreviewCard.Portal>
      <PreviewCard.Positioner align={align} side={side} sideOffset={sideOffset}>
        <PreviewCard.Popup
          {...props}
          className={(state) => getPopupStyles(state).className}
          style={(state) => getPopupStyles(state).style}
        />
      </PreviewCard.Positioner>
    </PreviewCard.Portal>
  );
}
