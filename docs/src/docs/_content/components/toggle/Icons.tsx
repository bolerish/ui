import { spacingVars } from "@bolerish/tokens/semantic.stylex";
import { Toggle } from "@bolerish/ui/toggle";
import { ToggleIcon } from "@bolerish/ui/toggle-icon";
import { BookmarkSimpleIcon, HeartIcon } from "@phosphor-icons/react/ssr";
import * as stylex from "@stylexjs/stylex";

const styles = stylex.create({
  row: {
    alignItems: "center",
    display: "flex",
    flexWrap: "wrap",
    gap: spacingVars.space3,
  },
});

export default function Icons() {
  return (
    <div {...stylex.props(styles.row)}>
      {/* @example-start */}
      <Toggle aria-label="Favorite">
        <ToggleIcon icon={<HeartIcon />} pressedIcon={<HeartIcon weight="fill" />} />
      </Toggle>
      <Toggle defaultPressed>
        <ToggleIcon
          icon={<BookmarkSimpleIcon />}
          pressedIcon={<BookmarkSimpleIcon weight="fill" />}
        />
        Saved
      </Toggle>
      {/* @example-end */}
    </div>
  );
}
