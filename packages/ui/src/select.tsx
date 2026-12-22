"use client";

import { Select as SelectPrimitive } from "@base-ui/react/select";
import {
  colorVars,
  layerVars,
  radiusVars,
  shadowVars,
  sizeVars,
  spacingVars,
  typo,
} from "@bolerish/tokens/semantic.stylex";
import { CaretDownIcon, CheckIcon } from "@phosphor-icons/react/ssr";
import * as stylex from "@stylexjs/stylex";
import type { ComponentProps, ReactNode } from "react";

import { choiceIndicator } from "./styles/choice-indicator";
import type { ControlLayoutStyles, ControlPlacementStyles } from "./styles/control-layout";
import { focusRing, focusRingOpen } from "./styles/focus-ring";
import { mergeStyles } from "./styles/merge-styles";
import type { StyledProps } from "./styles/merge-styles";
import { motion } from "./styles/motion";
import { surfaceStyles } from "./styles/surface";

const styles = stylex.create({
  trigger: {
    alignItems: "center",
    appearance: "none",
    backgroundColor: colorVars.bgSurface,
    borderColor: colorVars.strokeControl,
    borderRadius: radiusVars.lg,
    borderStyle: "solid",
    borderWidth: sizeVars.stroke,
    color: colorVars.fgPrimary,
    cursor: "pointer",
    display: "inline-flex",
    fontFamily: typo.fontFamilyBody,
    fontSize: typo.fontSizeSm,
    gap: spacingVars.space2,
    height: sizeVars.controlMd,
    justifyContent: "space-between",
    width: "11rem",
    paddingInline: spacingVars.space3,
    transitionProperty: "background-color, border-color, color, outline-color, outline-offset",
    ":hover": { backgroundColor: colorVars.bgSurfacePressed },
    ":focus-visible": {
      borderColor: colorVars.strokeFocus,
    },
    ":disabled": { cursor: "not-allowed" },
  },
  triggerOpen: { borderColor: colorVars.strokeFocus },
  triggerDisabled: {
    backgroundColor: colorVars.bgSubtle,
    borderColor: colorVars.strokeDefault,
    color: colorVars.fgDisabled,
    cursor: "not-allowed",
    ":hover": { backgroundColor: colorVars.bgSubtle },
  },
  triggerIcon: {
    alignItems: "center",
    color: colorVars.fgSecondary,
    display: "inline-flex",
    flexShrink: 0,
  },
  positioner: { zIndex: layerVars.popup },
  popup: {
    backgroundColor: colorVars.bgRaised,
    borderColor: colorVars.strokeDefault,
    borderRadius: radiusVars.lg,
    borderStyle: "solid",
    borderWidth: sizeVars.stroke,
    boxShadow: shadowVars.floating,
    color: colorVars.fgPrimary,
    maxHeight: "min(20rem, var(--available-height))",
    display: "flex",
    flexDirection: "column",
    minWidth: "var(--anchor-width)",
    outline: "none",
    overflow: "hidden",
    padding: spacingVars.space1,
  },
  list: {
    overflowX: "hidden",
    minWidth: 0,
    minHeight: 0,
    overflowY: "auto",
    overscrollBehavior: "contain",
    padding: 0,
  },
  item: {
    alignItems: "center",
    borderRadius: radiusVars.md,
    color: colorVars.fgPrimary,
    cursor: "default",
    display: "flex",
    fontSize: typo.fontSizeSm,
    gap: spacingVars.space2,
    minHeight: sizeVars.controlMd,
    outline: "none",
    paddingInline: spacingVars.space3,
    position: "relative",
    userSelect: "none",
  },
  itemHighlighted: {
    backgroundColor: colorVars.interactionHover,
    "@media (forced-colors: active)": {
      outline: "2px solid Highlight",
      outlineOffset: "-2px",
    },
  },
  itemDisabled: {
    backgroundColor: "transparent",
    color: colorVars.fgDisabled,
    cursor: "not-allowed",
  },
  label: {
    color: colorVars.fgSecondary,
    fontSize: typo.fontSizeXs,
    fontWeight: typo.fontWeightMedium,
    paddingBlock: spacingVars.space2,
    paddingInline: spacingVars.space3,
  },
  separator: {
    backgroundColor: colorVars.strokeDefault,
    height: sizeVars.stroke,
    marginBlock: spacingVars.space1,
    marginInline: `calc(${spacingVars.space1} * -1)`,
  },
});

export const Select = SelectPrimitive.Root;
export function SelectValue({
  className,
  style,
  xstyle,
  ...props
}: StyledProps<ComponentProps<typeof SelectPrimitive.Value>> & {
  xstyle?: stylex.StyleXStyles;
}) {
  return (
    <SelectPrimitive.Value {...props} {...mergeStyles(stylex.props(xstyle), className, style)} />
  );
}
export function SelectGroup({
  className,
  style,
  xstyle,
  ...props
}: StyledProps<ComponentProps<typeof SelectPrimitive.Group>> & {
  xstyle?: stylex.StyleXStyles;
}) {
  return (
    <SelectPrimitive.Group {...props} {...mergeStyles(stylex.props(xstyle), className, style)} />
  );
}

export function SelectTrigger({
  className,
  style,
  xstyle,
  children,
  ...props
}: StyledProps<ComponentProps<typeof SelectPrimitive.Trigger>> & {
  xstyle?: ControlLayoutStyles;
}) {
  function getTriggerStyles(state: SelectPrimitive.Trigger.State) {
    return mergeStyles(
      stylex.props(
        focusRing.tight,
        styles.trigger,
        motion.feedback,
        !state.disabled && surfaceStyles.control,
        state.open && focusRingOpen.tight,
        state.open && styles.triggerOpen,
        state.disabled && styles.triggerDisabled,
        xstyle,
      ),
      className,
      style,
    );
  }
  return (
    <SelectPrimitive.Trigger
      {...props}
      className={(state) => getTriggerStyles(state).className}
      style={(state) => getTriggerStyles(state).style}
    >
      {children}
      <SelectPrimitive.Icon {...stylex.props(styles.triggerIcon)}>
        <CaretDownIcon aria-hidden="true" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

type SelectPopupProps = StyledProps<ComponentProps<typeof SelectPrimitive.Popup>> &
  Pick<
    ComponentProps<typeof SelectPrimitive.Positioner>,
    "align" | "alignItemWithTrigger" | "side" | "sideOffset"
  > & { children: ReactNode } & {
    xstyle?: stylex.StyleXStyles;
  };

export function SelectPopup({
  className,
  style,
  xstyle,
  align = "start",
  alignItemWithTrigger = false,
  children,
  side = "bottom",
  sideOffset = 4,
  ...props
}: SelectPopupProps) {
  function getPopupStyles(state: SelectPrimitive.Popup.State) {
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
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        align={align}
        alignItemWithTrigger={alignItemWithTrigger}
        side={side}
        sideOffset={sideOffset}
        {...stylex.props(styles.positioner)}
      >
        <SelectPrimitive.Popup
          {...props}
          className={(state) => getPopupStyles(state).className}
          style={(state) => getPopupStyles(state).style}
        >
          {children}
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  );
}

export function SelectItem({
  className,
  style,
  xstyle,
  children,
  ...props
}: StyledProps<ComponentProps<typeof SelectPrimitive.Item>> & {
  xstyle?: ControlLayoutStyles;
}) {
  function getItemStyles(state: SelectPrimitive.Item.State) {
    return mergeStyles(
      stylex.props(
        styles.item,
        state.highlighted && styles.itemHighlighted,
        state.disabled && styles.itemDisabled,
        xstyle,
      ),
      className,
      style,
    );
  }
  return (
    <SelectPrimitive.Item
      {...props}
      className={(state) => getItemStyles(state).className}
      style={(state) => getItemStyles(state).style}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <span {...stylex.props(choiceIndicator.slot)}>
        <SelectPrimitive.ItemIndicator>
          <CheckIcon aria-hidden="true" />
        </SelectPrimitive.ItemIndicator>
      </span>
    </SelectPrimitive.Item>
  );
}

export function SelectLabel({
  className,
  style,
  xstyle,
  ...props
}: StyledProps<ComponentProps<typeof SelectPrimitive.GroupLabel>> & {
  xstyle?: ControlPlacementStyles;
}) {
  return (
    <SelectPrimitive.GroupLabel
      {...props}
      {...mergeStyles(stylex.props(styles.label, xstyle), className, style)}
    />
  );
}

export function SelectSeparator({
  className,
  style,
  xstyle,
  ...props
}: StyledProps<ComponentProps<typeof SelectPrimitive.Separator>> & {
  xstyle?: ControlPlacementStyles;
}) {
  return (
    <SelectPrimitive.Separator
      {...props}
      {...mergeStyles(stylex.props(styles.separator, xstyle), className, style)}
    />
  );
}

export function SelectList({
  className,
  style,
  xstyle,
  ...props
}: StyledProps<ComponentProps<typeof SelectPrimitive.List>> & {
  xstyle?: stylex.StyleXStyles;
}) {
  return (
    <SelectPrimitive.List
      {...props}
      {...mergeStyles(stylex.props(styles.list, xstyle), className, style)}
    />
  );
}
