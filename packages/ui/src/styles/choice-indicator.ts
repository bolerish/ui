import { sizeVars } from "@bolerish/tokens/semantic.stylex";
import * as stylex from "@stylexjs/stylex";

/**
 * The trailing slot that shows a selected mark (check or dot) in menus and listboxes.
 * The slot always takes its width, so the row keeps its size and the label keeps its place
 * while the mark appears and disappears.
 */
export const choiceIndicator = stylex.create({
  slot: {
    alignItems: "center",
    display: "inline-flex",
    flexShrink: 0,
    height: sizeVars.iconSm,
    justifyContent: "center",
    marginInlineStart: "auto",
    width: sizeVars.iconSm,
  },
});
