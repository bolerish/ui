"use client";

import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import {
  colorVars,
  layerVars,
  radiusVars,
  shadowVars,
  sizeVars,
  spacingVars,
  typo,
} from "@bolerish/tokens/semantic.stylex";
import { CaretDownIcon, CheckIcon, MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react/ssr";
import * as stylex from "@stylexjs/stylex";
import { createContext, useContext } from "react";
import type { ComponentProps, ReactNode } from "react";

import { choiceIndicator } from "./styles/choice-indicator";
import type { ControlLayoutStyles, ControlPlacementStyles } from "./styles/control-layout";
import { focusRing } from "./styles/focus-ring";
import { mergeStyles } from "./styles/merge-styles";
import type { StyledProps } from "./styles/merge-styles";
import { motion } from "./styles/motion";
import { surfaceStyles } from "./styles/surface";

const styles = stylex.create({
  inputGroup: {
    alignItems: "center",
    backgroundColor: colorVars.bgSurface,
    borderColor: colorVars.strokeControl,
    borderRadius: radiusVars.lg,
    borderStyle: "solid",
    borderWidth: sizeVars.stroke,
    display: "flex",
    height: sizeVars.controlMd,
    paddingInlineStart: spacingVars.space3,
    outlineColor: "transparent",
    outlineOffset: 0,
    outlineStyle: "solid",
    outlineWidth: sizeVars.focusRing,
    transitionProperty: "border-color, outline-color, outline-offset",
    width: "14rem",
    ":has(input:disabled, textarea:disabled)": {
      borderColor: colorVars.strokeDefault,
      backgroundColor: colorVars.bgSubtle,
    },
    ":focus-within": {
      borderColor: colorVars.strokeFocus,
      outlineColor: colorVars.strokeFocus,
      outlineOffset: sizeVars.stroke,
    },
    "@media (forced-colors: active)": {
      outlineStyle: { default: "none", ":focus-within": "solid" },
    },
  },
  multiple: {
    alignItems: "flex-start",
    height: "auto",
    maxWidth: "100%",
    minHeight: sizeVars.controlMd,
    paddingBlock: spacingVars.space1,
    paddingInlineStart: spacingVars.space1,
    width: "20rem",
  },
  chips: {
    alignItems: "center",
    display: "flex",
    flex: 1,
    flexWrap: "wrap",
    gap: spacingVars.space1,
    minWidth: 0,
  },
  chip: {
    alignItems: "center",
    backgroundColor: colorVars.bgSubtle,
    borderColor: colorVars.strokeDefault,
    borderRadius: radiusVars.md,
    borderStyle: "solid",
    borderWidth: sizeVars.stroke,
    color: colorVars.fgPrimary,
    display: "inline-flex",
    fontFamily: typo.fontFamilyBody,
    fontSize: typo.fontSizeXs,
    gap: spacingVars.space0_5,
    height: sizeVars.controlSm,
    maxWidth: "100%",
    paddingInlineStart: spacingVars.space2,
    transitionProperty: "outline-color, outline-offset",
  },
  chipDisabled: { color: colorVars.fgDisabled },
  chipRemove: {
    alignItems: "center",
    appearance: "none",
    backgroundColor: "transparent",
    borderRadius: radiusVars.md,
    borderStyle: "none",
    borderWidth: 0,
    color: colorVars.fgSecondary,
    cursor: "pointer",
    display: "inline-flex",
    height: "100%",
    justifyContent: "center",
    paddingInline: spacingVars.space1,
    transitionProperty: "color, outline-color, outline-offset",
    ":hover": { color: colorVars.fgPrimary },
    ":disabled": { color: colorVars.fgDisabled, cursor: "not-allowed" },
  },
  multipleInput: {
    flex: "1 1 4rem",
    height: sizeVars.controlSm,
    minWidth: "4rem",
    paddingInline: spacingVars.space1,
  },
  inline: {
    width: "100%",
    backgroundColor: "transparent",
    borderWidth: 0,
    borderBottomWidth: sizeVars.stroke,
    borderRadius: 0,
    paddingInlineStart: 0,
  },
  searchIcon: { color: colorVars.fgSecondary, flexShrink: 0 },
  input: {
    appearance: "none",
    backgroundColor: "transparent",
    borderStyle: "none",
    borderWidth: 0,
    boxShadow: "none",
    color: colorVars.fgPrimary,
    flex: 1,
    fontFamily: typo.fontFamilyBody,
    fontSize: typo.fontSizeSm,
    height: "100%",
    minWidth: 0,
    outline: "none",
    paddingInline: spacingVars.space2,
    "::placeholder": { color: colorVars.fgTertiary },
  },
  inputDisabled: { color: colorVars.fgDisabled, cursor: "not-allowed" },
  trigger: {
    alignItems: "center",
    alignSelf: "stretch",
    appearance: "none",
    backgroundColor: "transparent",
    borderStyle: "none",
    borderWidth: 0,
    boxShadow: "none",
    color: colorVars.fgSecondary,
    cursor: "pointer",
    display: "inline-flex",
    justifyContent: "center",
    outline: "none",
    transitionProperty: "color",
    width: sizeVars.controlMd,
  },
  triggerDisabled: {
    color: colorVars.fgDisabled,
    cursor: "not-allowed",
    ":hover": { backgroundColor: "transparent" },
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
  },
  item: {
    alignItems: "center",
    borderRadius: radiusVars.md,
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
  empty: {
    color: colorVars.fgSecondary,
    fontSize: typo.fontSizeSm,
    padding: spacingVars.space4,
    textAlign: "center",
    ":empty": { padding: 0 },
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

const ComboboxMultipleContext = createContext(false);

/**
 * With `multiple`, `ComboboxInput` shows the selected values as removable chips before the
 * text field.
 */
export function Combobox<Value, Multiple extends boolean | undefined = false, Item = Value>(
  props: ComboboxPrimitive.Root.Props<Value, Multiple, Item>,
) {
  return (
    <ComboboxMultipleContext value={props.multiple === true}>
      <ComboboxPrimitive.Root {...props} />
    </ComboboxMultipleContext>
  );
}

function chipLabel(value: unknown): string {
  if (typeof value === "object" && value !== null && "label" in value) return String(value.label);
  return String(value);
}

export const ComboboxCollection = ComboboxPrimitive.Collection;
export function ComboboxGroup({
  className,
  style,
  xstyle,
  ...props
}: StyledProps<ComponentProps<typeof ComboboxPrimitive.Group>> & {
  xstyle?: stylex.StyleXStyles;
}) {
  return (
    <ComboboxPrimitive.Group {...props} {...mergeStyles(stylex.props(xstyle), className, style)} />
  );
}

export function ComboboxInput({
  className,
  style,
  xstyle,
  variant = "outline",
  startAddon,
  endAddon,
  triggerLabel = "Open options",
  removeLabel = (label) => `Remove ${label}`,
  ...props
}: StyledProps<ComponentProps<typeof ComboboxPrimitive.Input>> & {
  xstyle?: ControlLayoutStyles;
  variant?: "outline" | "inline";
  startAddon?: ReactNode;
  endAddon?: ReactNode;
  triggerLabel?: string;
  /** Accessible name of a chip's remove button, used with `multiple`. */
  removeLabel?: (label: string) => string;
}) {
  const multiple = useContext(ComboboxMultipleContext);
  function getInputStyles(state: ComboboxPrimitive.Input.State) {
    return stylex.props(
      styles.input,
      multiple && styles.multipleInput,
      state.disabled && styles.inputDisabled,
    );
  }
  function getTriggerStyles(state: ComboboxPrimitive.Trigger.State) {
    return stylex.props(styles.trigger, motion.feedback, state.disabled && styles.triggerDisabled);
  }

  return (
    <ComboboxPrimitive.InputGroup
      {...mergeStyles(
        stylex.props(
          styles.inputGroup,
          motion.feedback,
          variant !== "inline" && surfaceStyles.control,
          variant === "inline" && styles.inline,
          multiple && styles.multiple,
          xstyle,
        ),
        className,
        style,
      )}
    >
      {startAddon === undefined ? (
        multiple ? null : (
          <MagnifyingGlassIcon aria-hidden="true" {...stylex.props(styles.searchIcon)} />
        )
      ) : (
        startAddon
      )}
      {multiple ? (
        <ComboboxPrimitive.Chips {...stylex.props(styles.chips)}>
          <ComboboxPrimitive.Value>
            {(selected: unknown[]) => (
              <>
                {selected.map((value) => {
                  const label = chipLabel(value);
                  return (
                    <ComboboxPrimitive.Chip
                      key={label}
                      className={(state) =>
                        stylex.props(styles.chip, state.disabled && styles.chipDisabled)
                          .className ?? ""
                      }
                      style={(state) =>
                        stylex.props(styles.chip, state.disabled && styles.chipDisabled).style
                      }
                    >
                      {label}
                      <ComboboxPrimitive.ChipRemove
                        aria-label={removeLabel(label)}
                        {...stylex.props(focusRing.inside, styles.chipRemove)}
                      >
                        <XIcon aria-hidden="true" />
                      </ComboboxPrimitive.ChipRemove>
                    </ComboboxPrimitive.Chip>
                  );
                })}
                <ComboboxPrimitive.Input
                  {...props}
                  placeholder={selected.length > 0 ? undefined : props.placeholder}
                  className={(state) => getInputStyles(state).className}
                  style={(state) => getInputStyles(state).style}
                />
              </>
            )}
          </ComboboxPrimitive.Value>
        </ComboboxPrimitive.Chips>
      ) : (
        <ComboboxPrimitive.Input
          {...props}
          className={(state) => getInputStyles(state).className}
          style={(state) => getInputStyles(state).style}
        />
      )}
      {endAddon === undefined ? (
        <ComboboxPrimitive.Trigger
          aria-label={triggerLabel}
          className={(state) => getTriggerStyles(state).className ?? ""}
          style={(state) => getTriggerStyles(state).style}
        >
          <CaretDownIcon aria-hidden="true" />
        </ComboboxPrimitive.Trigger>
      ) : (
        endAddon
      )}
    </ComboboxPrimitive.InputGroup>
  );
}

type ComboboxPopupProps = StyledProps<ComponentProps<typeof ComboboxPrimitive.Popup>> &
  Pick<ComponentProps<typeof ComboboxPrimitive.Positioner>, "align" | "side" | "sideOffset"> & {
    children: ReactNode;
    xstyle?: stylex.StyleXStyles;
  };

export function ComboboxPopup({
  className,
  style,
  xstyle,
  align = "start",
  children,
  side = "bottom",
  sideOffset = 4,
  ...props
}: ComboboxPopupProps) {
  function getPopupStyles(state: ComboboxPrimitive.Popup.State) {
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
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        align={align}
        side={side}
        sideOffset={sideOffset}
        {...stylex.props(styles.positioner)}
      >
        <ComboboxPrimitive.Popup
          {...props}
          className={(state) => getPopupStyles(state).className}
          style={(state) => getPopupStyles(state).style}
        >
          {children}
        </ComboboxPrimitive.Popup>
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  );
}

export function ComboboxItem({
  className,
  style,
  xstyle,
  children,
  ...props
}: StyledProps<ComponentProps<typeof ComboboxPrimitive.Item>> & {
  xstyle?: ControlLayoutStyles;
}) {
  function getItemStyles(state: ComboboxPrimitive.Item.State) {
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
    <ComboboxPrimitive.Item
      {...props}
      className={(state) => getItemStyles(state).className}
      style={(state) => getItemStyles(state).style}
    >
      {children}
      <span {...stylex.props(choiceIndicator.slot)}>
        <ComboboxPrimitive.ItemIndicator>
          <CheckIcon aria-hidden="true" />
        </ComboboxPrimitive.ItemIndicator>
      </span>
    </ComboboxPrimitive.Item>
  );
}

export function ComboboxEmpty({
  className,
  style,
  xstyle,
  ...props
}: StyledProps<ComponentProps<typeof ComboboxPrimitive.Empty>> & {
  xstyle?: stylex.StyleXStyles;
}) {
  return (
    <ComboboxPrimitive.Empty
      {...props}
      {...mergeStyles(stylex.props(styles.empty, xstyle), className, style)}
    />
  );
}

export function ComboboxLabel({
  className,
  style,
  xstyle,
  ...props
}: StyledProps<ComponentProps<typeof ComboboxPrimitive.GroupLabel>> & {
  xstyle?: ControlPlacementStyles;
}) {
  return (
    <ComboboxPrimitive.GroupLabel
      {...props}
      {...mergeStyles(stylex.props(styles.label, xstyle), className, style)}
    />
  );
}

export function ComboboxSeparator({
  className,
  style,
  xstyle,
  ...props
}: StyledProps<ComponentProps<typeof ComboboxPrimitive.Separator>> & {
  xstyle?: ControlPlacementStyles;
}) {
  return (
    <ComboboxPrimitive.Separator
      {...props}
      {...mergeStyles(stylex.props(styles.separator, xstyle), className, style)}
    />
  );
}

export function ComboboxList({
  className,
  style,
  xstyle,
  ...props
}: StyledProps<ComponentProps<typeof ComboboxPrimitive.List>> & {
  xstyle?: stylex.StyleXStyles;
}) {
  return (
    <ComboboxPrimitive.List
      {...props}
      {...mergeStyles(stylex.props(styles.list, xstyle), className, style)}
    />
  );
}
