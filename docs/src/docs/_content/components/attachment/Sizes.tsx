import { spacingVars, typo } from "@bolerish/tokens/semantic.stylex";
import { Attachment } from "@bolerish/ui/attachment";
import * as stylex from "@stylexjs/stylex";
const layout = stylex.create({
  preview: {
    alignItems: "stretch",
    display: "flex",
    flexDirection: "column",
    fontSize: typo.fontSizeSm,
    gap: spacingVars.space3,
    lineHeight: typo.lineHeightNormal,
    maxWidth: "28rem",
    width: "100%",
  },
});
export default function Sizes() {
  return (
    <div {...stylex.props(layout.preview)}>
      {/* @example-start */}
      <Attachment size="xs">Extra small attachment</Attachment>
      <Attachment size="sm">Small attachment</Attachment>
      <Attachment>Default attachment</Attachment>
      {/* @example-end */}
    </div>
  );
}
