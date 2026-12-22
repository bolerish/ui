import { colorVars, sizeVars } from "@bolerish/tokens/semantic.stylex";
import * as stylex from "@stylexjs/stylex";

/**
 * Keyboard focus ring. Outline style is never animatable, so the ring is always laid out as a
 * solid, transparent outline and focus only changes its color and offset. That lets the ring
 * fade in and settle outward instead of appearing at once.
 *
 * The component must list `outline-color, outline-offset` in `transitionProperty` and take its
 * duration and easing from a motion role. Apply this fragment before the component's own
 * styles so a variant can override the color with `--bolerish-focus-color`.
 *
 * In forced colors the ring is drawn only while focused, because the system turns a transparent
 * outline into a visible one.
 */
const ring = (focusedOffset: string) =>
  ({
    outlineColor: {
      default: "transparent",
      ":focus-visible": `var(--bolerish-focus-color, ${colorVars.strokeFocus})`,
    },
    outlineOffset: { default: 0, ":focus-visible": focusedOffset },
    outlineStyle: "solid",
    outlineWidth: sizeVars.focusRing,
    "@media (forced-colors: active)": {
      outlineStyle: { default: "none", ":focus-visible": "solid" },
    },
  }) as const;

/**
 * A trigger hands keyboard focus to its popup while it is open. Apply this after `focusRing.tight`
 * to keep the ring on the trigger for as long as the popup is open, so a mouse user sees the same
 * focused field a keyboard user does.
 */
export const focusRingOpen = stylex.create({
  tight: {
    outlineColor: `var(--bolerish-focus-color, ${colorVars.strokeFocus})`,
    outlineOffset: sizeVars.stroke,
    "@media (forced-colors: active)": { outlineStyle: "solid" },
  },
});

export const focusRing = stylex.create({
  /** Standalone controls: the ring sits clear of the edge. */
  outside: ring(sizeVars.focusRing),
  /** Fields: the ring hugs the border. */
  tight: ring(sizeVars.stroke),
  /** Items inside a clipped list or group: the ring is drawn inside the edge. */
  inside: ring(`calc(${sizeVars.stroke} * -1)`),
});
