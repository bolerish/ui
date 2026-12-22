import {
  colorVars,
  motionVars,
  radiusVars,
  sizeVars,
  spacingVars,
  typo,
} from "@bolerish/tokens/semantic.stylex";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react/ssr";
import * as stylex from "@stylexjs/stylex";
import { Link as RouterLink } from "@tanstack/react-router";

import { adjacentDocuments } from "@/_shared/catalog";
import { documentLink } from "@/shared/lib/paths";
import { useLocale } from "@/shared/model/locale";

const labels = {
  en: { navigation: "Previous and next pages", previous: "Previous page", next: "Next page" },
  ko: { navigation: "이전·다음 문서", previous: "이전 문서", next: "다음 문서" },
} as const;

export function DocumentPager({ page }: { page: { section: string; slug: string } }) {
  const locale = useLocale();
  const text = labels[locale];
  const pages = adjacentDocuments(page);
  return (
    <nav aria-label={text.navigation} {...stylex.props(styles.root)} data-docs="document-pager">
      <div {...stylex.props(styles.grid)}>
        {(["previous", "next"] as const).map((direction) => {
          const target = pages[direction];
          if (!target) return null;
          const Caret = direction === "previous" ? CaretLeftIcon : CaretRightIcon;
          return (
            <RouterLink
              key={direction}
              {...documentLink(target, locale)}
              search={{}}
              rel={direction === "previous" ? "prev" : "next"}
              {...stylex.props(styles.card, direction === "next" && styles.next)}
            >
              <span {...stylex.props(styles.label, direction === "next" && styles.labelNext)}>
                <Caret aria-hidden="true" {...stylex.props(styles.caret)} />
                {text[direction]}
              </span>
              <span {...stylex.props(styles.title)}>{target.title}</span>
            </RouterLink>
          );
        })}
      </div>
    </nav>
  );
}

const stacked = "@container (max-width: 30rem)";

// No DS component renders a whole card as a link: Card and Item are plain divs, and Link's plain
// variant dims on hover and accepts only placement styles. The card mirrors PaginationLink's
// interaction layers and the focusRing.outside recipe from the same tokens.
const styles = stylex.create({
  root: {
    containerType: "inline-size",
    marginTop: spacingVars.space12,
    paddingTop: spacingVars.space6,
    borderTopColor: colorVars.strokeDefault,
    borderTopStyle: "solid",
    borderTopWidth: sizeVars.stroke,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: { default: "repeat(2, minmax(0, 1fr))", [stacked]: "minmax(0, 1fr)" },
    gap: spacingVars.space4,
  },
  card: {
    display: "flex",
    flexDirection: "column",
    gap: spacingVars.space1,
    minWidth: 0,
    paddingBlock: spacingVars.space4,
    paddingInline: spacingVars.space5,
    backgroundColor: {
      default: colorVars.interactionDefault,
      ":hover": colorVars.interactionHover,
      ":active": colorVars.interactionPressed,
    },
    borderColor: colorVars.strokeDefault,
    borderRadius: radiusVars.lg,
    borderStyle: "solid",
    borderWidth: sizeVars.stroke,
    textDecoration: "none",
    outlineColor: {
      default: "transparent",
      ":focus-visible": `var(--bolerish-focus-color, ${colorVars.strokeFocus})`,
    },
    outlineOffset: { default: 0, ":focus-visible": sizeVars.focusRing },
    outlineStyle: "solid",
    outlineWidth: sizeVars.focusRing,
    "@media (forced-colors: active)": {
      outlineStyle: { default: "none", ":focus-visible": "solid" },
    },
    transitionDuration: motionVars.durationFast,
    transitionProperty: "background-color, outline-color, outline-offset",
    transitionTimingFunction: motionVars.easingStandard,
  },
  next: { gridColumn: { default: 2, [stacked]: 1 }, textAlign: "end" },
  label: {
    display: "flex",
    alignItems: "center",
    gap: spacingVars.space1,
    color: colorVars.fgSecondary,
    fontSize: typo.fontSizeSm,
    lineHeight: typo.lineHeightNormal,
  },
  labelNext: { flexDirection: "row-reverse", justifyContent: "flex-start" },
  caret: { flexShrink: 0 },
  title: {
    color: colorVars.fgAction,
    fontSize: typo.fontSizeMd,
    fontWeight: typo.fontWeightSemibold,
    lineHeight: typo.lineHeightNormal,
    overflowWrap: "anywhere",
  },
});
