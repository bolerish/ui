---
"@bolerish/tokens": minor
---

Add the motion primitives the new roles use: `motionVars.durationQuick`, `durationSpring`, `durationShimmer`, `easingSpring`, `easingSpringBounce`, `scalePress` and `scaleEnter`, plus `colorVars.bgSkeletonHighlight`. The spring easings are CSS `linear()` samples of a critically damped (ratio 1) and an under-damped (ratio 0.7) spring. Themes may override `bgSkeletonHighlight`; those that do not keep the built-in translucent white highlight. Existing tokens are unchanged. The Motion foundation documents which role uses which token.
