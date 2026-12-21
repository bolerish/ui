"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import {
  colorVars,
  radiusVars,
  shadowVars,
  sizeVars,
  spacingVars,
  typo,
} from "@bolerish/tokens/semantic.stylex";
import * as stylex from "@stylexjs/stylex";
import { createContext, type ComponentProps, useContext, useMemo } from "react";

import type { ControlLayoutStyles } from "./styles/control-layout";
import { focusRing } from "./styles/focus-ring";
import { mergeStyles } from "./styles/merge-styles";
import type { StyledProps } from "./styles/merge-styles";
import { motion } from "./styles/motion";

const styles = stylex.create({
  root: { minWidth: 0, width: "100%" },
  list: {
    alignItems: "stretch",
    display: "inline-flex",
    maxWidth: "100%",
    overflowX: "auto",
    position: "relative",
  },

  trigger: {
    alignItems: "center",
    appearance: "none",
    backgroundColor: "transparent",
    borderStyle: "none",
    borderWidth: 0,
    color: colorVars.fgSecondary,
    cursor: "pointer",
    display: "inline-flex",
    flexShrink: 0,
    fontFamily: typo.fontFamilyBody,
    fontSize: typo.fontSizeSm,
    fontWeight: typo.fontWeightMedium,
    justifyContent: "center",
    position: "relative",
    transitionProperty: "background-color, color, box-shadow, outline-color, outline-offset",
    whiteSpace: "nowrap",
    zIndex: 1,
    ":hover": { color: colorVars.fgPrimary },
  },

  triggerActive: { color: colorVars.fgPrimary },
  triggerDisabled: {
    backgroundColor: "transparent",
    color: colorVars.fgDisabled,
    cursor: "not-allowed",
    ":hover": { backgroundColor: "transparent", color: colorVars.fgDisabled },
  },
  indicator: {
    left: 0,
    position: "absolute",
    transform: "translateX(var(--active-tab-left))",
    transitionProperty: "transform, width, height",
    width: "var(--active-tab-width)",
    zIndex: 0,
  },

  panel: {
    color: colorVars.fgPrimary,
    fontSize: typo.fontSizeSm,
    lineHeight: typo.lineHeightNormal,
    marginTop: spacingVars.space3,
    minWidth: 0,
    transitionProperty: "outline-color, outline-offset",
    width: "100%",
  },
});

const listVariantStyles = stylex.create({
  segmented: {
    backgroundColor: colorVars.bgSubtle,
    borderColor: colorVars.strokeDefault,
    borderRadius: radiusVars.lg,
    borderStyle: "solid",
    borderWidth: sizeVars.stroke,
    minHeight: sizeVars.controlMd,
    padding: spacingVars.space0_5,
  },
  underline: {
    borderBottomColor: colorVars.strokeDefault,
    borderBottomStyle: "solid",
    borderBottomWidth: sizeVars.stroke,
    gap: spacingVars.space2,
    minHeight: sizeVars.controlMd,
  },
});

const triggerVariantStyles = stylex.create({
  segmented: {
    borderRadius: radiusVars.md,
    height: sizeVars.controlSm,
    paddingInline: spacingVars.space3,
  },
  underline: {
    borderRadius: radiusVars.md,
    height: sizeVars.controlMd,
    paddingInline: spacingVars.space2,
    ":hover": { backgroundColor: colorVars.interactionHover, color: colorVars.fgPrimary },
  },
});

const segmentedPill = {
  backgroundColor: colorVars.interactionSelected,
  boxShadow: `inset 0 0 0 ${sizeVars.stroke} ${colorVars.strokeDefault}, ${shadowVars.subtle}`,
} as const;
const underlineMark = {
  boxShadow: `inset 0 calc(${sizeVars.focusRing} * -1) 0 ${colorVars.fgAction}`,
} as const;

const selectedFade = stylex.create({
  segmented: segmentedPill,
  underline: underlineMark,
});

const selectedSlide = stylex.create({
  segmented: {
    backgroundColor: {
      default: "transparent",
      ":not(:has(~ [data-bolerish-tabs-indicator]:not([hidden])))": segmentedPill.backgroundColor,
    },
    boxShadow: {
      default: null,
      ":not(:has(~ [data-bolerish-tabs-indicator]:not([hidden])))": segmentedPill.boxShadow,
    },
  },
  underline: {
    boxShadow: {
      default: null,
      ":not(:has(~ [data-bolerish-tabs-indicator]:not([hidden])))": underlineMark.boxShadow,
    },
  },
});

const indicatorVariantStyles = stylex.create({
  segmented: {
    backgroundColor: colorVars.interactionSelected,
    borderRadius: radiusVars.md,
    boxShadow: `inset 0 0 0 ${sizeVars.stroke} ${colorVars.strokeDefault}, ${shadowVars.subtle}`,
    height: "var(--active-tab-height)",
    top: "var(--active-tab-top)",
  },
  underline: {
    backgroundColor: colorVars.fgAction,
    bottom: 0,
    height: sizeVars.focusRing,
  },
});

export type TabsVariant = "segmented" | "underline";
export type TabsProps = StyledProps<ComponentProps<typeof TabsPrimitive.Root>> & {
  variant?: TabsVariant;
  /**
   * Move one indicator from the old tab to the new one. Pass `false` to change the colors
   * of the two tabs in place instead. Defaults to `true`.
   */
  slide?: boolean;
  xstyle?: stylex.StyleXStyles;
};

type TabsContextValue = { variant: TabsVariant; slide: boolean };
const TabsContext = createContext<TabsContextValue>({
  variant: "segmented",
  slide: true,
});

export function Tabs({
  className,
  style,
  xstyle,
  variant = "segmented",
  slide = true,
  ...props
}: TabsProps) {
  const context = useMemo(() => ({ variant, slide }), [variant, slide]);
  return (
    <TabsContext.Provider value={context}>
      <TabsPrimitive.Root
        {...props}
        {...mergeStyles(stylex.props(styles.root, xstyle), className, style)}
      />
    </TabsContext.Provider>
  );
}

export function TabsList({
  className,
  style,
  xstyle,
  children,
  ...props
}: StyledProps<ComponentProps<typeof TabsPrimitive.List>> & {
  xstyle?: stylex.StyleXStyles;
}) {
  const { variant, slide } = useContext(TabsContext);

  return (
    <TabsPrimitive.List
      {...props}
      {...mergeStyles(
        stylex.props(styles.list, listVariantStyles[variant], xstyle),
        className,
        style,
      )}
    >
      {children}
      {slide ? (
        <TabsPrimitive.Indicator
          data-bolerish-tabs-indicator=""
          {...stylex.props(styles.indicator, motion.travel, indicatorVariantStyles[variant])}
        />
      ) : null}
    </TabsPrimitive.List>
  );
}

export function TabsTrigger({
  className,
  style,
  xstyle,
  ...props
}: StyledProps<ComponentProps<typeof TabsPrimitive.Tab>> & {
  xstyle?: ControlLayoutStyles;
}) {
  const { variant, slide } = useContext(TabsContext);

  function getTabStyles(state: TabsPrimitive.Tab.State) {
    return mergeStyles(
      stylex.props(
        focusRing.inside,
        styles.trigger,
        motion.feedback,
        triggerVariantStyles[variant],
        state.active && styles.triggerActive,
        state.active && (slide ? selectedSlide[variant] : selectedFade[variant]),
        state.disabled && styles.triggerDisabled,
        xstyle,
      ),
      className,
      style,
    );
  }
  return (
    <TabsPrimitive.Tab
      {...props}
      className={(state) => getTabStyles(state).className}
      style={(state) => getTabStyles(state).style}
    />
  );
}

export function TabsContent({
  className,
  style,
  xstyle,
  ...props
}: StyledProps<ComponentProps<typeof TabsPrimitive.Panel>> & {
  xstyle?: stylex.StyleXStyles;
}) {
  return (
    <TabsPrimitive.Panel
      {...props}
      {...mergeStyles(
        stylex.props(focusRing.outside, styles.panel, motion.feedback, xstyle),
        className,
        style,
      )}
    />
  );
}
