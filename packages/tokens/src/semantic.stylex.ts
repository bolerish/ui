import * as stylex from "@stylexjs/stylex";

import { colorPalette } from "./color-palette.stylex";

export const colorVars = stylex.defineVars({
  bgCanvas: colorPalette.white,
  bgSurface: colorPalette.white,
  bgSurfacePressed: colorPalette.neutral100,
  bgInverse: colorPalette.carbon,
  /** Neutral grouping surface; does not indicate selection. */
  bgSubtle: colorPalette.primaryWeak,
  bgRaised: colorPalette.white,
  bgRaisedPressed: colorPalette.neutral100,
  /** Flat persistent selection. Pair with fgPrimary and a check or boundary. */
  bgSelected: colorPalette.neutral150,
  /** Area that will receive a dragged item; not an insertion marker. */
  bgDropTarget: colorPalette.neutral150,
  bgCurrent: colorPalette.alphaBlack6,
  bgOverlay: colorPalette.alphaBlack40,
  bgSkeleton: colorPalette.fog,
  /** Moving highlight band over bgSkeleton. */
  bgSkeletonHighlight: colorPalette.alphaWhite50,
  bgActionPrimaryHover: colorPalette.primaryMuted,
  bgActionPrimary: colorPalette.primarySolid,
  bgActionDestructive: "oklch(62.5565% 0.19334 23.0261 / 12%)",
  bgFeedbackInfo: `color-mix(in srgb, ${colorPalette.blueSolidDark} 12%, transparent)`,
  bgFeedbackSuccess: `color-mix(in srgb, ${colorPalette.greenSolidDark} 12%, transparent)`,
  bgFeedbackWarning: `color-mix(in srgb, ${colorPalette.yellowSolidDark} 12%, transparent)`,
  bgFeedbackError: "oklch(62.5565% 0.19334 23.0261 / 12%)",
  fgPrimary: colorPalette.graphite,
  fgSecondary: colorPalette.neutral550,
  fgTertiary: colorPalette.steel,
  fgDisabled: colorPalette.silver,
  fgInverse: colorPalette.chalk,
  fgOnActionPrimary: colorPalette.white,
  fgOnActionDestructive: "oklch(62.5565% 0.19334 23.0261)",
  fgAction: colorPalette.carbon,
  fgFeedbackInfo: colorPalette.blueSolid,
  fgFeedbackSuccess: colorPalette.greenSolid,
  fgFeedbackWarning: colorPalette.yellowSolid,
  fgFeedbackError: colorPalette.redFeedback,
  strokeDefault: colorPalette.alphaBlack10,
  /** Active form fields and essential control boundaries. */
  strokeControl: colorPalette.neutral450,
  strokeStrong: colorPalette.steel,
  /** Exact insertion position during drag; pair with a position label. */
  strokeDropIndicator: colorPalette.carbon,
  strokeFocus: colorPalette.iron,
  strokeAction: colorPalette.primarySolid,
  strokeFeedbackInfo: colorPalette.blueSolid,
  strokeFeedbackSuccess: colorPalette.greenSolid,
  strokeFeedbackWarning: colorPalette.yellowSolid,
  strokeFeedbackError: colorPalette.redFeedback,
  interactionDefault: "transparent",
  interactionHover: colorPalette.alphaBlack6,
  // Translucent state layers preserve the underlying surface; press is stronger than hover.
  interactionPressed: colorPalette.alphaBlack10,
  interactionSolidHover: colorPalette.alphaWhite10,
  interactionSolidPressed: colorPalette.alphaWhite20,
  /** Raised selection inside bgSubtle; pair with fgPrimary and shadowVars.subtle. */
  interactionSelected: colorPalette.white,
  interactionDisabled: colorPalette.alphaBlack8,
  interactionFocus: colorPalette.iron,
});

export const spacingVars = stylex.defineVars({
  space0: "0",
  space0_5: "calc(0.125 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  space1: "calc(0.25 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  space2: "calc(0.5 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  space3: "calc(0.75 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  space4: "calc(1 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  space5: "calc(1.25 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  space6: "calc(1.5 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  space8: "calc(2 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  space10: "calc(2.5 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  space12: "calc(3 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
});

export const spacingRoleVars = stylex.defineVars({
  /** Page inline padding; safe-area insets belong to the app. */
  pageGutter: spacingVars.space4,
  /** Padding inside a card or panel. */
  panelPadding: spacingVars.space4,
  /** Independent sections. */
  sectionGap: spacingVars.space8,
  /** Related fields. */
  fieldGap: spacingVars.space4,
  /** A label and its control, or help text. */
  labelGap: spacingVars.space2,
  /** Related elements in one row. */
  inlineGap: spacingVars.space2,
  /** A title and its description. */
  textGap: spacingVars.space1,
});

export const layoutVars = stylex.defineVars({
  contentMaxWidth: "calc(65 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
});

export const sizeVars = stylex.defineVars({
  controlXs: "1.5rem",
  controlSm: "calc(2 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  controlMd: "calc(2.25 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  controlLg: "calc(2.5 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  controlXl: "calc(3 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  iconXs: "calc(0.75 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  iconSm: "calc(0.875 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  iconMd: "calc(1 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  iconLg: "calc(1.25 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  contentXs: "calc(18 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  contentSm: "calc(24 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  contentMd: "calc(32 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  trackSm: "calc(0.375 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  trackMd: "calc(0.5 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  touchTarget: "2.75rem",
  stroke: "0.0625rem",
  focusRing: "0.125rem",
});

export const radiusVars = stylex.defineVars({
  sm: "0.25rem",
  md: "0.5rem",
  lg: "0.75rem",
  xl: "1rem",
  full: "9999px",
});

export const shadowVars = stylex.defineVars({
  subtle: "0 1px 2px oklch(0% 0 0 / 6%), 0 2px 4px oklch(0% 0 0 / 4%)",
  floating: "0 2px 4px oklch(0% 0 0 / 8%), 0 8px 20px oklch(0% 0 0 / 6%)",
  overlay: "0 4px 8px oklch(0% 0 0 / 10%), 0 16px 40px oklch(0% 0 0 / 8%)",
});

export const layerVars = stylex.defineVars({
  modalBackdrop: "50",
  modal: "51",
  popup: "60",
  notification: "70",
});

export const typo = stylex.defineVars({
  /** @deprecated Use fontFamilyBody or fontFamilyHeading instead. */
  fontFamily:
    'var(--bolerish-font-body, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif)',
  fontFamilyBody:
    'var(--bolerish-font-body, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif)',
  fontFamilyHeading:
    'var(--bolerish-font-heading, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif)',
  fontSizeXs: "calc(0.75 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  fontSizeSm: "calc(0.875 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  fontSizeMd: "calc(1 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  fontSizeLg: "calc(1.25 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  fontSizeXl: "calc(2 * var(--bolerish-unit, 1rem) * var(--bolerish-density, 1))",
  lineHeightTight: "1.25",
  lineHeightNormal: "1.5",
  fontWeightRegular: "400",
  fontWeightMedium: "500",
  fontWeightSemibold: "600",
});

export const opacityVars = stylex.defineVars({
  disabled: "0.6",
});

export const motionVars = stylex.defineVars({
  durationInstant: "0.01ms",
  durationQuick: "80ms",
  durationFast: "120ms",
  durationNormal: "180ms",
  durationSlow: "240ms",
  durationSpring: "320ms",
  durationLoading: "700ms",
  durationLoadingReduced: "1.5s",
  durationShimmer: "1.6s",
  easingStandard: "cubic-bezier(0.2, 0, 0, 1)",
  easingEnter: "cubic-bezier(0.16, 1, 0.3, 1)",
  easingExit: "cubic-bezier(0.4, 0, 1, 1)",
  /**
   * Critically damped spring (damping ratio 1, no overshoot) sampled as CSS `linear()`.
   * Pair with `durationSpring`. Unlike a Bezier it keeps a long, soft tail.
   */
  easingSpring:
    "linear(0, 0.0196, 0.0684, 0.1344, 0.2093, 0.2872, 0.3643, 0.438, 0.5068, 0.5698, 0.6268, 0.6777, 0.7228, 0.7625, 0.7971, 0.8272, 0.8532, 0.8755, 0.8947, 0.9111, 0.9251, 0.937, 0.9471, 0.9556, 0.9628, 0.9689, 0.974, 0.9783, 0.9819, 0.9849, 0.9874, 0.9895, 0.9913, 0.9928, 0.994, 0.995, 0.9959, 0.9966, 0.9972, 0.9977, 1)",
  /**
   * Under-damped spring (damping ratio 0.7, about 4.6% overshoot) as CSS `linear()`.
   * Only for motion that follows a flick or throw. Never on colors or opacity.
   */
  easingSpringBounce:
    "linear(0, 0.0204, 0.0737, 0.1493, 0.2386, 0.3345, 0.4316, 0.5259, 0.6143, 0.695, 0.7668, 0.8292, 0.8822, 0.9261, 0.9616, 0.9895, 1.0106, 1.0259, 1.0362, 1.0424, 1.0454, 1.0459, 1.0445, 1.0416, 1.0379, 1.0337, 1.0293, 1.0248, 1.0206, 1.0166, 1.013, 1.0098, 1.0071, 1.0048, 1.0029, 1.0013, 1.0002, 0.9993, 0.9986, 0.9982, 1)",
  /** Scale applied while a control is pressed. */
  scalePress: "0.97",
  /** Scale a surface grows from as it appears. One value for every popup and modal. */
  scaleEnter: "0.96",
});

/** Compatibility export; new code uses typo. */
export { typo as typographyVars };
