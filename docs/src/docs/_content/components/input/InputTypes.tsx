import { sizeVars, spacingVars, typo } from "@bolerish/tokens/semantic.stylex";
import { Input } from "@bolerish/ui/input";
import { Label } from "@bolerish/ui/label";
import * as stylex from "@stylexjs/stylex";

/* @example-start */
const layout = stylex.create({
  preview: {
    alignItems: "center",
    display: "flex",
    flexWrap: "wrap",
    fontSize: typo.fontSizeSm,
    gap: spacingVars.space3,
    lineHeight: typo.lineHeightNormal,
    justifyContent: "center",
    width: "100%",
  },
  column: {
    alignItems: "stretch",
    flexDirection: "column",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: spacingVars.space2,
  },
  formWidth: {
    maxWidth: sizeVars.contentSm,
    width: "100%",
  },
  stack: {
    display: "flex",
    flexDirection: "column",
    gap: spacingVars.space3,
  },
});
/* @example-end */

export default function InputTypes() {
  return (
    <div {...stylex.props(layout.preview, layout.column)}>
      <div {...stylex.props(layout.stack, layout.formWidth)}>
        {/* @example-start */}
        <div {...stylex.props(layout.field)}>
          <Label htmlFor="input-email">Email</Label>
          <Input id="input-email" type="email" placeholder="hello@example.com" />
        </div>
        <div {...stylex.props(layout.field)}>
          <Label htmlFor="input-password">Password</Label>
          <Input id="input-password" type="password" defaultValue="password" />
        </div>
        {/* @example-end */}
      </div>
    </div>
  );
}
