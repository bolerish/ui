"use client";

import {
  colorVars,
  radiusVars,
  sizeVars,
  spacingVars,
  typo,
} from "@bolerish/tokens/semantic.stylex";
import { CalendarBlankIcon } from "@phosphor-icons/react/ssr";
import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { Calendar } from "./calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { focusRing, focusRingOpen } from "./styles/focus-ring";
import { motion } from "./styles/motion";
import { surfaceStyles } from "./styles/surface";

const styles = stylex.create({
  root: { display: "inline-flex", minWidth: "13rem" },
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
    fontWeight: typo.fontWeightRegular,
    height: sizeVars.controlMd,
    paddingInline: spacingVars.space3,
    textAlign: "left",
    justifyContent: "space-between",
    gap: spacingVars.space2,
    transitionProperty: "background-color, border-color, color, outline-color, outline-offset",
    width: "100%",
    ":focus-visible": {
      borderColor: colorVars.strokeFocus,
    },
    ":disabled": {
      backgroundColor: colorVars.bgSubtle,
      borderColor: colorVars.strokeDefault,
      color: colorVars.fgDisabled,
      cursor: "not-allowed",
    },
  },
  triggerOpen: { borderColor: colorVars.strokeFocus },
  placeholder: { color: colorVars.fgSecondary },
  calendar: { padding: 0, width: "var(--anchor-width)" },
  calendarContent: { width: "100%" },
  icon: { flexShrink: 0, width: sizeVars.iconSm, height: sizeVars.iconSm },
  value: { fontWeight: typo.fontWeightRegular },
});

export type DatePickerProps = {
  defaultValue?: Date;
  disabled?: boolean;
  format?: (date: Date) => string;
  onValueChange?: (date: Date | undefined) => void;
  placeholder?: string;
  value?: Date;
  xstyle?: stylex.StyleXStyles;
};

function defaultFormat(date: Date) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

export function DatePicker(props: DatePickerProps) {
  const {
    defaultValue,
    disabled,
    format = defaultFormat,
    onValueChange,
    placeholder = "Pick a date",
    value,
    xstyle,
  } = props;
  const [open, setOpen] = useState(false);
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const isControlled = Object.hasOwn(props, "value");
  const selectedValue = isControlled ? value : uncontrolledValue;

  function handleSelect(date: Date | undefined) {
    if (!isControlled) setUncontrolledValue(date);
    onValueChange?.(date);
    setOpen(false);
  }

  return (
    <span {...stylex.props(styles.root, xstyle)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <button
              disabled={disabled}
              type="button"
              {...stylex.props(
                focusRing.tight,
                styles.trigger,
                motion.feedback,
                !disabled && surfaceStyles.control,
                open && focusRingOpen.tight,
                open && styles.triggerOpen,
              )}
            >
              {selectedValue ? (
                <span {...stylex.props(styles.value)}>{format(selectedValue)}</span>
              ) : (
                <span {...stylex.props(styles.placeholder)}>{placeholder}</span>
              )}
              <CalendarBlankIcon aria-hidden="true" {...stylex.props(styles.icon)} />
            </button>
          }
        />
        <PopoverContent xstyle={styles.calendar}>
          <Calendar
            defaultMonth={selectedValue}
            mode="single"
            onSelect={handleSelect}
            selected={selectedValue}
            xstyle={styles.calendarContent}
          />
        </PopoverContent>
      </Popover>
    </span>
  );
}
