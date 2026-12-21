import {
  colorVars,
  sizeVars,
  spacingVars,
  radiusVars,
  motionVars,
} from "@bolerish/tokens/semantic.stylex";
import * as stylex from "@stylexjs/stylex";

import { TokenRow } from "@/docs/_ui/TokenRow";
const move = stylex.keyframes({
  "0%": {
    transform: "translateX(0)",
  },
  "50%": {
    transform: "translateX(100%)",
  },
  "100%": {
    transform: "translateX(0)",
  },
});
const styles = stylex.create({
  list: {
    borderBlockStartColor: colorVars.strokeDefault,
    borderBlockStartStyle: "solid",
    borderBlockStartWidth: sizeVars.stroke,
    display: "flex",
    flexDirection: "column",
  },
  motionTrack: {
    backgroundColor: colorVars.bgSubtle,
    borderRadius: radiusVars.full,
    maxWidth: sizeVars.contentSm,
    overflow: "hidden",
    padding: spacingVars.space1,
    width: "100%",
  },
  timing: (animationTimingFunction: string) => ({ animationTimingFunction }),
  enterDot: {
    backgroundColor: colorVars.bgActionPrimary,
    borderRadius: radiusVars.full,
    height: sizeVars.iconMd,
    transform: `scale(${motionVars.scaleEnter})`,
    width: sizeVars.iconMd,
  },
  pressDot: {
    backgroundColor: colorVars.bgActionPrimary,
    borderRadius: radiusVars.full,
    height: sizeVars.iconMd,
    transform: `scale(${motionVars.scalePress})`,
    width: sizeVars.iconMd,
  },
  motionDot: (animationDuration: string) => ({
    animationDuration,
    animationIterationCount: "infinite",
    animationName: move,
    animationTimingFunction: motionVars.easingStandard,
    backgroundColor: colorVars.bgActionPrimary,
    borderRadius: radiusVars.full,
    height: sizeVars.iconMd,
    width: sizeVars.iconMd,
  }),
});
const motionTokens = [
  ["durationLoading", motionVars.durationLoading, "Loading animation cycle"],
  ["durationLoadingReduced", motionVars.durationLoadingReduced, "Reduced loading animation cycle"],
  ["durationInstant", motionVars.durationInstant, "Reduced motion fallback"],
  ["durationQuick", motionVars.durationQuick, "Popup exit, about 70% of its entrance"],
  ["durationFast", motionVars.durationFast, "Feedback, press-in and popup entrance"],
  ["durationNormal", motionVars.durationNormal, "Surface and content transitions"],
  ["durationSlow", motionVars.durationSlow, "Large surface transitions, such as Dialog and Toast"],
  [
    "durationSpring",
    motionVars.durationSpring,
    "Travel on easingSpring: thumbs, indicators, marks",
  ],
  ["durationShimmer", motionVars.durationShimmer, "Skeleton highlight sweep"],
] as const;
export function Motion() {
  return (
    <div {...stylex.props(styles.list)}>
      {motionTokens.map(([name, duration, usage]) => (
        <TokenRow key={name} name={`motionVars.${name}`} usage={usage} value={duration}>
          <div {...stylex.props(styles.motionTrack)}>
            <div {...stylex.props(styles.motionDot(duration))} />
          </div>
        </TokenRow>
      ))}
      <TokenRow
        name="motionVars.easingStandard"
        usage="Default easing for state changes"
        value={motionVars.easingStandard}
      >
        <div {...stylex.props(styles.motionTrack)}>
          <div {...stylex.props(styles.motionDot(motionVars.durationNormal))} />
        </div>
      </TokenRow>
      <TokenRow
        name="motionVars.easingEnter"
        usage="When a new element appears"
        value={motionVars.easingEnter}
      >
        <div {...stylex.props(styles.motionTrack)}>
          <div
            {...stylex.props(
              styles.motionDot(motionVars.durationNormal),
              styles.timing(motionVars.easingEnter),
            )}
          />
        </div>
      </TokenRow>
      <TokenRow
        name="motionVars.easingSpring"
        usage="Critically damped spring for elements that travel"
        value="linear(…)"
      >
        <div {...stylex.props(styles.motionTrack)}>
          <div
            {...stylex.props(
              styles.motionDot(motionVars.durationSpring),
              styles.timing(motionVars.easingSpring),
            )}
          />
        </div>
      </TokenRow>
      <TokenRow
        name="motionVars.easingSpringBounce"
        usage="Spring with about 5% overshoot, only after a flick or throw"
        value="linear(…)"
      >
        <div {...stylex.props(styles.motionTrack)}>
          <div
            {...stylex.props(
              styles.motionDot(motionVars.durationSpring),
              styles.timing(motionVars.easingSpringBounce),
            )}
          />
        </div>
      </TokenRow>
      <TokenRow
        name="motionVars.scaleEnter"
        usage="Start scale of every popup and modal"
        value={motionVars.scaleEnter}
      >
        <div {...stylex.props(styles.motionTrack)}>
          <div {...stylex.props(styles.enterDot)} />
        </div>
      </TokenRow>
      <TokenRow
        name="motionVars.scalePress"
        usage="Scale of a pressed Button or Toggle"
        value={motionVars.scalePress}
      >
        <div {...stylex.props(styles.motionTrack)}>
          <div {...stylex.props(styles.pressDot)} />
        </div>
      </TokenRow>
      <TokenRow
        name="motionVars.easingExit"
        usage="When an element disappears"
        value={motionVars.easingExit}
      >
        <div {...stylex.props(styles.motionTrack)}>
          <div
            {...stylex.props(
              styles.motionDot(motionVars.durationFast),
              styles.timing(motionVars.easingExit),
            )}
          />
        </div>
      </TokenRow>
    </div>
  );
}
