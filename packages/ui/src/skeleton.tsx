import { colorVars, motionVars, radiusVars } from "@bolerish/tokens/semantic.stylex";
import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";

import { mergeStyles } from "./styles/merge-styles";
import type { StyledProps } from "./styles/merge-styles";

const sweep = stylex.keyframes({
  from: { transform: "translateX(-100%)" },
  to: { transform: "translateX(100%)" },
});

const breathe = stylex.keyframes({ "0%, 100%": { opacity: 1 }, "50%": { opacity: 0.6 } });

const styles = stylex.create({
  root: {
    backgroundColor: colorVars.bgSkeleton,
    borderRadius: radiusVars.sm,
    isolation: "isolate",
    overflow: "hidden",
    position: "relative",
    "::after": {
      animationDuration: motionVars.durationShimmer,
      animationIterationCount: "infinite",
      animationName: {
        default: sweep,
        "@media (prefers-reduced-motion: reduce)": {
          default: sweep,
          ":not(:root[data-bolerish-motion='on'] *)": "none",
        },
      },
      animationTimingFunction: motionVars.easingStandard,
      backgroundImage: `linear-gradient(90deg, transparent, ${colorVars.bgSkeletonHighlight}, transparent)`,
      content: '""',
      inset: 0,
      pointerEvents: "none",
      position: "absolute",
    },
    "@media (prefers-reduced-motion: reduce)": {
      ":not(:root[data-bolerish-motion='on'] *)": {
        animationDuration: motionVars.durationLoadingReduced,
        animationIterationCount: "infinite",
        animationName: breathe,
        animationTimingFunction: motionVars.easingStandard,
      },
    },
  },
});

export type SkeletonProps = StyledProps<ComponentProps<"div">> & {
  xstyle?: stylex.StyleXStyles;
};

export function Skeleton({ className, style, xstyle, ...props }: SkeletonProps) {
  return (
    <div
      {...props}
      aria-hidden="true"
      {...mergeStyles(stylex.props(styles.root, xstyle), className, style)}
    />
  );
}
