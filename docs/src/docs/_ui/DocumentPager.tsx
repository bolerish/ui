import { colorVars, sizeVars, spacingVars, typo } from "@bolerish/tokens/semantic.stylex";
import { Link } from "@bolerish/ui/link";
import * as stylex from "@stylexjs/stylex";
import { Link as RouterLink } from "@tanstack/react-router";

import { adjacentDocuments } from "@/_shared/catalog";
import { documentLink } from "@/shared/lib/paths";
import { useLocale } from "@/shared/model/locale";

const labels = {
  en: { navigation: "Previous and next pages", previous: "Previous", next: "Next" },
  ko: { navigation: "이전·다음 문서", previous: "이전", next: "다음" },
} as const;

export function DocumentPager({ page }: { page: { section: string; slug: string } }) {
  const locale = useLocale();
  const text = labels[locale];
  const pages = adjacentDocuments(page);
  return (
    <nav aria-label={text.navigation} {...stylex.props(styles.root)} data-docs="document-pager">
      {(["previous", "next"] as const).map((direction) => {
        const target = pages[direction];
        if (!target) return null;
        return (
          <div key={direction} {...stylex.props(styles.side, direction === "next" && styles.next)}>
            <Link
              variant="plain"
              rel={direction === "previous" ? "prev" : "next"}
              render={<RouterLink {...documentLink(target, locale)} search={{}} />}
            >
              <span {...stylex.props(styles.direction)}>{text[direction]}</span>
              <span {...stylex.props(styles.title)}>{target.title}</span>
            </Link>
          </div>
        );
      })}
    </nav>
  );
}

const styles = stylex.create({
  root: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: spacingVars.space4,
    marginTop: spacingVars.space12,
    paddingTop: spacingVars.space6,
    borderTopColor: colorVars.strokeDefault,
    borderTopStyle: "solid",
    borderTopWidth: sizeVars.stroke,
  },
  side: { minWidth: 0 },
  next: { gridColumn: 2, textAlign: "end" },
  direction: { color: colorVars.fgSecondary, fontSize: typo.fontSizeSm },
  title: {
    color: colorVars.fgPrimary,
    fontSize: typo.fontSizeMd,
    fontWeight: typo.fontWeightSemibold,
    overflowWrap: "anywhere",
  },
});
