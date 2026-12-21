"use client";

import { useRender } from "@base-ui/react/use-render";
import { colorVars, radiusVars, sizeVars, typo } from "@bolerish/tokens/semantic.stylex";
import { ArrowUpRightIcon } from "@phosphor-icons/react/ssr";
import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";

import type { ControlPlacementStyles } from "./styles/control-layout";
import { focusRing } from "./styles/focus-ring";
import { mergeStyles } from "./styles/merge-styles";
import type { StyledProps } from "./styles/merge-styles";
import { motion } from "./styles/motion";

const styles = stylex.create({
  externalIcon: { flexShrink: 0 },
  root: {
    alignItems: "center",
    borderRadius: radiusVars.sm,
    display: "inline-flex",
    fontFamily: typo.fontFamilyBody,
    gap: "0.1875em",
    transitionProperty: "color, opacity, text-decoration-color, outline-color, outline-offset",
  },
});

const variantStyles = stylex.create({
  inline: {
    color: colorVars.fgAction,
    textDecorationColor: { default: "transparent", ":hover": "currentColor" },
    textDecorationLine: "underline",
    textDecorationThickness: sizeVars.stroke,
    textUnderlineOffset: "0.15em",
  },
  current: {
    color: "currentColor",
    textDecorationColor: { default: "transparent", ":hover": "currentColor" },
    textDecorationLine: "underline",
    textDecorationThickness: sizeVars.stroke,
    textUnderlineOffset: "0.15em",
  },
  plain: {
    color: colorVars.fgAction,
    textDecorationLine: "none",
    ":hover": { opacity: 0.72 },
  },
});

export type LinkVariant = "current" | "inline" | "plain";

export type LinkProps = StyledProps<useRender.ComponentProps<"a">> & {
  variant?: LinkVariant;
  /** Show an arrow-up-right icon after the label, for links that leave the current context. */
  arrow?: boolean;
  xstyle?: ControlPlacementStyles;
};

function LinkBase({
  className,
  style,
  xstyle,
  ref,
  render,
  variant = "inline",
  arrow = false,
  ...props
}: LinkProps) {
  return useRender({
    defaultTagName: "a",
    props: {
      ...props,
      ...(arrow ? { children: [props.children, <ExternalIcon key="arrow" />] } : null),
      ...mergeStyles(
        stylex.props(focusRing.tight, styles.root, motion.feedback, variantStyles[variant], xstyle),
        className,
        style,
      ),
    },
    ref,
    render,
  });
}

function ExternalIcon({
  className,
  style,
  xstyle,
  ...props
}: StyledProps<ComponentProps<typeof ArrowUpRightIcon>> & {
  xstyle?: ControlPlacementStyles;
}) {
  return (
    <ArrowUpRightIcon
      aria-hidden="true"
      size="0.8em"
      {...props}
      {...mergeStyles(stylex.props(styles.externalIcon, xstyle), className, style)}
    />
  );
}

export const Link = Object.assign(LinkBase, { ExternalIcon });
