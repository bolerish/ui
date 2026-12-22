import { colorVars, radiusVars, sizeVars, spacingVars } from "@bolerish/tokens/semantic.stylex";
import * as stylex from "@stylexjs/stylex";

export const previewCanvas = stylex.create({
  surface: {
    backgroundColor: "var(--docs-background)",
    borderColor: colorVars.strokeDefault,
    borderStyle: "solid",
    borderWidth: sizeVars.stroke,
    borderRadius: radiusVars.lg,
  },
  cell: {
    alignItems: "center",
    display: "flex",
    flexWrap: "wrap",
    gap: spacingVars.space3,
    justifyContent: "center",
    maxWidth: "100%",
    minWidth: 0,
  },
  inset: {
    padding: { default: spacingVars.space6, "@media (max-width: 760px)": spacingVars.space3 },
  },
});
