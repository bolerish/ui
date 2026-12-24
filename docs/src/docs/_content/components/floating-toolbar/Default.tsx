import { colorVars, radiusVars, sizeVars } from "@bolerish/tokens/semantic.stylex";
import {
  FloatingToolbar,
  FloatingToolbarButton,
  FloatingToolbarGroup,
  FloatingToolbarSeparator,
  FloatingToolbarToggle,
} from "@bolerish/ui/floating-toolbar";
import { LinkIcon, TextBIcon, TextItalicIcon, TextUnderlineIcon } from "@phosphor-icons/react/ssr";
import * as stylex from "@stylexjs/stylex";

const layout = stylex.create({
  area: {
    borderColor: colorVars.strokeDefault,
    borderRadius: radiusVars.lg,
    borderStyle: "dashed",
    borderWidth: sizeVars.stroke,
    height: "10rem",
    maxWidth: "28rem",
    position: "relative",
    width: "100%",
  },
});

export default function Default() {
  return (
    <div {...stylex.props(layout.area)}>
      {/* @example-start */}
      <FloatingToolbar aria-label="Text formatting" position="absolute">
        <FloatingToolbarGroup aria-label="Style">
          <FloatingToolbarToggle aria-label="Bold">
            <TextBIcon />
          </FloatingToolbarToggle>
          <FloatingToolbarToggle aria-label="Italic">
            <TextItalicIcon />
          </FloatingToolbarToggle>
          <FloatingToolbarToggle aria-label="Underline">
            <TextUnderlineIcon />
          </FloatingToolbarToggle>
        </FloatingToolbarGroup>
        <FloatingToolbarSeparator />
        <FloatingToolbarButton aria-label="Add link">
          <LinkIcon />
        </FloatingToolbarButton>
        <FloatingToolbarButton>Share</FloatingToolbarButton>
      </FloatingToolbar>
      {/* @example-end */}
    </div>
  );
}
