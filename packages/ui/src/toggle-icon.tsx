import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";

import { toggleMarker } from "./styles/toggle-marker.stylex";

// The marked Toggle button carries Base UI's data-pressed, so CSS alone picks the icon.
const styles = stylex.create({
  icon: {
    alignItems: "center",
    display: {
      default: "inline-flex",
      [stylex.when.ancestor("[data-pressed]", toggleMarker)]: "none",
    },
  },
  pressedIcon: {
    alignItems: "center",
    display: {
      default: "none",
      [stylex.when.ancestor("[data-pressed]", toggleMarker)]: "inline-flex",
    },
  },
});

export type ToggleIconProps = {
  /** Shown while the Toggle or ToggleGroupItem is not pressed. */
  icon: ReactNode;
  /** Shown while it is pressed, including when it is also disabled. */
  pressedIcon: ReactNode;
};

/** Swaps two icons with the pressed state of the enclosing Toggle or ToggleGroupItem. */
export function ToggleIcon({ icon, pressedIcon }: ToggleIconProps) {
  return (
    <>
      <span aria-hidden="true" {...stylex.props(styles.icon)}>
        {icon}
      </span>
      <span aria-hidden="true" {...stylex.props(styles.pressedIcon)}>
        {pressedIcon}
      </span>
    </>
  );
}
