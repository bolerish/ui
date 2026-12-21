import { motionVars } from "@bolerish/tokens/semantic.stylex";
import * as stylex from "@stylexjs/stylex";

/**
 * Motion roles. A component picks the role that describes what is happening, never a
 * duration or easing. Each role owns its timing and its reduced-motion behavior, so the
 * rules live in one place. See the Motion foundation for when to use which role.
 *
 * A role sets duration and easing only. The component still names `transitionProperty`.
 * Exits run at about 70% of the entrance so nobody waits for a surface to leave.
 */
export const motion = stylex.create({
  /** Hover, focus and color or border changes. */
  feedback: {
    transitionDuration: motionVars.durationFast,
    transitionTimingFunction: motionVars.easingStandard,
    "::after": {
      transitionDuration: motionVars.durationFast,
      transitionTimingFunction: motionVars.easingStandard,
    },
  },

  /**
   * Standalone button-shaped controls. Press-in is quick and direct, release settles on a
   * spring. Set `transitionProperty` to include `transform`, last in the list.
   * The press scale is dropped for reduced motion and `data-bolerish-motion="off"`.
   */
  pressable: {
    transform: {
      default: "scale(1)",
      ":not(:disabled):not([aria-disabled='true']):active:not(:root[data-bolerish-motion='off'] *)":
        {
          default: `scale(${motionVars.scalePress})`,
          "@media (prefers-reduced-motion: reduce)": {
            default: "scale(1)",
            ":is(:root[data-bolerish-motion='on'] *)": `scale(${motionVars.scalePress})`,
          },
        },
    },
    transitionDuration: {
      default: `${motionVars.durationFast}, ${motionVars.durationFast}, ${motionVars.durationFast}, ${motionVars.durationFast}, ${motionVars.durationSpring}`,
      ":not(:disabled):active": motionVars.durationFast,
    },
    transitionTimingFunction: {
      default: `${motionVars.easingStandard}, ${motionVars.easingStandard}, ${motionVars.easingStandard}, ${motionVars.easingStandard}, ${motionVars.easingSpring}`,
      ":not(:disabled):active": motionVars.easingStandard,
    },
    "::after": {
      transitionDuration: motionVars.durationFast,
      transitionTimingFunction: motionVars.easingStandard,
    },
  },

  /** A region that opens or closes in place: Accordion, Collapsible, Sidebar, Progress. */
  expand: {
    transitionDuration: motionVars.durationNormal,
    transitionTimingFunction: motionVars.easingStandard,
    "@media (prefers-reduced-motion: reduce)": {
      ":not(:root[data-bolerish-motion='on'] *)": {
        transitionDuration: motionVars.durationInstant,
      },
    },
  },

  /** Something moves to a new place: Switch thumb, Tabs indicator, check marks, digits. */
  travel: {
    transitionDuration: motionVars.durationSpring,
    transitionTimingFunction: motionVars.easingSpring,
    "@media (prefers-reduced-motion: reduce)": {
      ":not(:root[data-bolerish-motion='on'] *)": {
        transitionDuration: motionVars.durationInstant,
      },
    },
  },

  /** A check mark or radio dot that scales in and out as its control toggles. */
  mark: {
    opacity: { default: 1, ":is([data-starting-style], [data-ending-style])": 0 },
    transform: {
      default: "scale(1)",
      ":is([data-starting-style], [data-ending-style])": "scale(0.5)",
    },
    transitionDuration: motionVars.durationSpring,
    transitionProperty: "transform, opacity",
    transitionTimingFunction: motionVars.easingSpring,
    "@media (prefers-reduced-motion: reduce)": {
      ":not(:root[data-bolerish-motion='on'] *)": {
        transform: "none",
        transitionDuration: motionVars.durationInstant,
      },
    },
  },

  /**
   * A stack of surfaces that rearrange as items arrive and leave, for example toasts.
   * Position travels slowly on the enter curve; fades and height changes are quicker.
   * Add `data-swiping` to follow the finger with no delay.
   */
  stack: {
    transition: `transform ${motionVars.durationSlow} ${motionVars.easingEnter}, opacity ${motionVars.durationNormal} ${motionVars.easingStandard}, height ${motionVars.durationNormal} ${motionVars.easingStandard}, left ${motionVars.durationSlow} ${motionVars.easingEnter}, right ${motionVars.durationSlow} ${motionVars.easingEnter}, outline-color ${motionVars.durationFast} ${motionVars.easingStandard}, outline-offset ${motionVars.durationFast} ${motionVars.easingStandard}`,
    ":is([data-swiping])": { transitionDuration: "0ms" },
    "@media (prefers-reduced-motion: reduce)": {
      ":not(:root[data-bolerish-motion='on'] *)": {
        transitionDuration: motionVars.durationInstant,
      },
    },
  },

  /** A small surface anchored to its trigger. Pair with `popupHidden` while it starts or ends. */
  popup: {
    transform: "scale(1)",
    transformOrigin: "var(--transform-origin)",
    transitionDuration: motionVars.durationFast,
    transitionProperty: "opacity, transform",
    transitionTimingFunction: motionVars.easingEnter,
    "@media (prefers-reduced-motion: reduce)": {
      ":not(:root[data-bolerish-motion='on'] *)": {
        transform: "none",
        transitionDuration: motionVars.durationInstant,
      },
    },
  },
  popupHidden: { opacity: 0, transform: `scale(${motionVars.scaleEnter})` },
  popupExit: {
    transitionDuration: motionVars.durationQuick,
    transitionTimingFunction: motionVars.easingExit,
    "@media (prefers-reduced-motion: reduce)": {
      ":not(:root[data-bolerish-motion='on'] *)": {
        transitionDuration: motionVars.durationInstant,
      },
    },
  },

  /** Dimming behind a modal. The element needs `data-starting-style` and `data-ending-style`. */
  modalBackdrop: {
    transitionDuration: motionVars.durationSlow,
    transitionProperty: "opacity",
    transitionTimingFunction: motionVars.easingEnter,
    ":is([data-starting-style])": { opacity: 0 },
    ":is([data-ending-style])": {
      opacity: 0,
      transitionDuration: motionVars.durationNormal,
      transitionTimingFunction: motionVars.easingExit,
    },
    "@media (prefers-reduced-motion: reduce)": {
      ":not(:root[data-bolerish-motion='on'] *)": {
        transitionDuration: motionVars.durationInstant,
        ":is([data-ending-style])": { transitionDuration: motionVars.durationInstant },
      },
    },
  },
  /**
   * Dialog, AlertDialog and Drawer panels. The component supplies the starting and ending
   * shape: `modalScale` for a surface that grows, or its own translate for one that slides.
   */
  modalSurface: {
    transitionDuration: motionVars.durationSlow,
    transitionProperty: "opacity, transform",
    transitionTimingFunction: motionVars.easingEnter,
    ":is([data-ending-style])": {
      transitionDuration: motionVars.durationNormal,
      transitionTimingFunction: motionVars.easingExit,
    },
    "@media (prefers-reduced-motion: reduce)": {
      ":not(:root[data-bolerish-motion='on'] *)": {
        transitionDuration: motionVars.durationInstant,
        ":is([data-ending-style])": { transitionDuration: motionVars.durationInstant },
      },
    },
  },
  modalScale: {
    ":is([data-starting-style], [data-ending-style])": {
      opacity: 0,
      transform: `scale(${motionVars.scaleEnter})`,
    },
    "@media (prefers-reduced-motion: reduce)": {
      ":not(:root[data-bolerish-motion='on'] *)": {
        ":is([data-starting-style], [data-ending-style])": { transform: "scale(1)" },
      },
    },
  },

  /** An indeterminate loop, for example a spinner. Set `animationName` in the component. */
  spin: {
    animationDuration: motionVars.durationLoading,
    animationIterationCount: "infinite",
    animationTimingFunction: "linear",
    "@media (prefers-reduced-motion: reduce)": {
      ":not(:root[data-bolerish-motion='on'] *)": {
        animationDuration: motionVars.durationLoadingReduced,
      },
    },
  },
});
