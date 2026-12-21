"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import {
  colorVars,
  layerVars,
  radiusVars,
  shadowVars,
  sizeVars,
  spacingVars,
  typo,
} from "@bolerish/tokens/semantic.stylex";
import { XIcon } from "@phosphor-icons/react/ssr";
import * as stylex from "@stylexjs/stylex";
import { createContext, useContext } from "react";
import type { ComponentProps, ReactNode } from "react";

import type { ControlPlacementStyles } from "./styles/control-layout";
import { focusRing } from "./styles/focus-ring";
import { mergeStyles } from "./styles/merge-styles";
import type { StyledProps } from "./styles/merge-styles";
import { modalBackdropStyles } from "./styles/modal-backdrop";
import { motion } from "./styles/motion";
import { surfaceStyles } from "./styles/surface";

const styles = stylex.create({
  backdrop: {
    inset: 0,
    position: "fixed",
    zIndex: layerVars.modalBackdrop,
  },
  viewport: {
    alignItems: "center",
    display: "flex",
    inset: 0,
    justifyContent: "center",
    padding: spacingVars.space4,
    pointerEvents: "none",
    position: "fixed",
    zIndex: layerVars.modal,
  },
  popup: {
    pointerEvents: "auto",
    backgroundColor: colorVars.bgRaised,
    borderColor: colorVars.strokeDefault,
    borderRadius: radiusVars.xl,
    borderStyle: "solid",
    borderWidth: sizeVars.stroke,
    boxShadow: shadowVars.overlay,
    display: "flex",
    flexDirection: "column",
    gap: spacingVars.space4,
    maxHeight: "calc(100dvh - 2rem)",
    maxWidth: sizeVars.contentMd,
    outline: "none",
    overflow: "auto",
    padding: spacingVars.space6,
    position: "relative",
    width: "100%",
  },
  close: {
    alignItems: "center",
    appearance: "none",
    backgroundColor: "transparent",
    borderStyle: "none",
    borderWidth: 0,
    borderRadius: radiusVars.md,
    color: colorVars.fgSecondary,
    cursor: "pointer",
    display: "inline-flex",
    height: sizeVars.touchTarget,
    justifyContent: "center",
    position: "absolute",
    right: spacingVars.space3,
    top: spacingVars.space3,
    transitionProperty: "background-color, color, outline-color, outline-offset",
    width: sizeVars.touchTarget,
    ":hover": { backgroundColor: colorVars.interactionHover, color: colorVars.fgPrimary },
  },
  header: {
    display: "flex",
    flexDirection: "column",
    gap: spacingVars.space2,
    paddingInlineEnd: spacingVars.space8,
  },
  footer: {
    alignItems: "center",
    display: "flex",
    flexWrap: "wrap",
    gap: spacingVars.space2,
    justifyContent: "flex-end",
  },
  title: {
    color: colorVars.fgPrimary,
    fontSize: typo.fontSizeLg,
    fontWeight: typo.fontWeightSemibold,
    lineHeight: typo.lineHeightNormal,
    margin: 0,
  },
  description: {
    color: colorVars.fgSecondary,
    fontSize: typo.fontSizeSm,
    lineHeight: typo.lineHeightNormal,
    margin: 0,
  },
});

const DialogModalContext = createContext<boolean | "trap-focus">(true);

/**
 * `modal` decides how much of the page the dialog takes over: `true` dims and blocks it,
 * `"trap-focus"` and `false` leave it visible and usable.
 */
export function Dialog<Payload = unknown>(props: DialogPrimitive.Root.Props<Payload>) {
  return (
    <DialogModalContext value={props.modal ?? true}>
      <DialogPrimitive.Root {...props} />
    </DialogModalContext>
  );
}
export function DialogTrigger({
  className,
  style,
  xstyle,
  ...props
}: StyledProps<ComponentProps<typeof DialogPrimitive.Trigger>> & {
  xstyle?: stylex.StyleXStyles;
}) {
  return (
    <DialogPrimitive.Trigger {...props} {...mergeStyles(stylex.props(xstyle), className, style)} />
  );
}
export function DialogClose({
  className,
  style,
  xstyle,
  ...props
}: StyledProps<ComponentProps<typeof DialogPrimitive.Close>> & {
  xstyle?: stylex.StyleXStyles;
}) {
  return (
    <DialogPrimitive.Close {...props} {...mergeStyles(stylex.props(xstyle), className, style)} />
  );
}

type DialogContentProps = StyledProps<ComponentProps<typeof DialogPrimitive.Popup>> & {
  portalContainer?: ComponentProps<typeof DialogPrimitive.Portal>["container"];
  children: ReactNode;
  /** Accessible name for the optional close button. @default "Close" */
  closeLabel?: string;
  showCloseButton?: boolean;
  xstyle?: stylex.StyleXStyles;
};

export function DialogContent({
  className,
  style,
  children,
  portalContainer,
  closeLabel = "Close",
  showCloseButton = true,
  xstyle,
  ...props
}: DialogContentProps) {
  const modal = useContext(DialogModalContext);
  return (
    <DialogPrimitive.Portal container={portalContainer}>
      {modal === true ? (
        <DialogPrimitive.Backdrop
          data-bolerish-modal-backdrop=""
          {...stylex.props(styles.backdrop, motion.modalBackdrop, modalBackdropStyles.root)}
        />
      ) : null}
      <DialogPrimitive.Viewport {...stylex.props(styles.viewport)}>
        <DialogPrimitive.Popup
          {...props}
          data-bolerish-modal-popup="visible"
          {...mergeStyles(
            stylex.props(
              styles.popup,
              motion.modalSurface,
              motion.modalScale,
              surfaceStyles.raised,
              surfaceStyles.edge,
              xstyle,
            ),
            className,
            style,
          )}
        >
          {children}
          {showCloseButton ? (
            <DialogPrimitive.Close
              aria-label={closeLabel}
              {...stylex.props(focusRing.tight, styles.close, motion.feedback)}
            >
              <XIcon aria-hidden="true" />
            </DialogPrimitive.Close>
          ) : null}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Viewport>
    </DialogPrimitive.Portal>
  );
}

export function DialogHeader({
  className,
  style,
  xstyle,
  ...props
}: StyledProps<ComponentProps<"div">> & { xstyle?: stylex.StyleXStyles }) {
  return <div {...props} {...mergeStyles(stylex.props(styles.header, xstyle), className, style)} />;
}

export function DialogFooter({
  className,
  style,
  xstyle,
  ...props
}: StyledProps<ComponentProps<"div">> & { xstyle?: stylex.StyleXStyles }) {
  return <div {...props} {...mergeStyles(stylex.props(styles.footer, xstyle), className, style)} />;
}

export function DialogTitle({
  className,
  style,
  xstyle,
  ...props
}: StyledProps<ComponentProps<typeof DialogPrimitive.Title>> & {
  xstyle?: ControlPlacementStyles;
}) {
  return (
    <DialogPrimitive.Title
      {...props}
      {...mergeStyles(stylex.props(styles.title, xstyle), className, style)}
    />
  );
}

export function DialogDescription({
  className,
  style,
  xstyle,
  ...props
}: StyledProps<ComponentProps<typeof DialogPrimitive.Description>> & {
  xstyle?: ControlPlacementStyles;
}) {
  return (
    <DialogPrimitive.Description
      {...props}
      {...mergeStyles(stylex.props(styles.description, xstyle), className, style)}
    />
  );
}
