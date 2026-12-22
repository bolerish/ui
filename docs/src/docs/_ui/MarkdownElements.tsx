/* oxlint-disable bolerish-ui/prefer-components -- Markdown renderers style each HTML element with the document typography; component styles would conflict. */
import "./props-table.css";
import {
  colorVars,
  radiusVars,
  sizeVars,
  spacingVars,
  typo,
} from "@bolerish/tokens/semantic.stylex";
import * as stylex from "@stylexjs/stylex";
import { Link } from "@tanstack/react-router";
import { createContext, isValidElement, use, type ReactNode, type ComponentProps } from "react";
import type { Components } from "react-markdown";

import { findDocument } from "@/_shared/catalog";
import { documentLink, legacyDocumentPath } from "@/shared/lib/paths";
import { tableHeaders } from "@/shared/lib/table-headers";
import { useLocale } from "@/shared/model/locale";
import { documentStyles } from "@/shared/styles/document";

import { CodeBlock } from "./CodeBlock";
import { InstallCommands } from "./InstallCommands";
import { previewCanvas } from "./preview-canvas";

function DocumentationLink({ href, children, ...props }: ComponentProps<"a">) {
  const locale = useLocale();
  const [path, hash] = (href ?? "").split("#");
  const canonical = legacyDocumentPath(path);
  const [, section, slug] = canonical.replace(/^\/docs\//, "/").split("/");
  const page =
    canonical.startsWith("/docs/") && slug === undefined
      ? findDocument("guide", section)
      : findDocument(section, slug);
  return page ? (
    <Link {...props} {...documentLink(page, locale)} search={{}} hash={hash}>
      {children}
    </Link>
  ) : (
    <a {...props} href={href}>
      {children}
    </a>
  );
}

const ExampleTableContext = createContext(false);

const styles = stylex.create({
  panelCell: { display: "inline-flex", verticalAlign: "top" },
  body: {
    fontFamily: typo.fontFamilyBody,
    fontSize: typo.fontSizeMd,
    fontWeight: typo.fontWeightRegular,
    lineHeight: typo.lineHeightNormal,
  },
  h1: {
    color: colorVars.fgPrimary,
    fontFamily: typo.fontFamilyHeading,
    fontSize: typo.fontSizeXl,
    fontWeight: typo.fontWeightSemibold,
    lineHeight: typo.lineHeightTight,
    marginBlock: spacingVars.space6,
  },
  h2: {
    color: colorVars.fgPrimary,
    fontFamily: typo.fontFamilyHeading,
    fontSize: `calc(${typo.fontSizeXl} * 0.75)`,
    fontWeight: typo.fontWeightSemibold,
    lineHeight: typo.lineHeightTight,
    marginTop: spacingVars.space8,
    marginBottom: spacingVars.space4,
    paddingBottom: spacingVars.space2,
  },
  h3: {
    color: colorVars.fgPrimary,
    fontFamily: typo.fontFamilyHeading,
    fontSize: typo.fontSizeLg,
    lineHeight: typo.lineHeightTight,
    fontWeight: typo.fontWeightSemibold,
    marginTop: spacingVars.space6,
    marginBottom: spacingVars.space3,
  },
  p: { color: colorVars.fgPrimary, margin: 0 },
  list: {
    color: colorVars.fgPrimary,
    fontFamily: typo.fontFamilyBody,
    fontSize: typo.fontSizeMd,
    lineHeight: 1.75,
    paddingInlineStart: spacingVars.space6,
    marginBlock: spacingVars.space3,
  },
  ordered: { listStyleType: "decimal" },
  unordered: { listStyleType: "disc" },
  item: { marginBlock: spacingVars.space2 },
  link: { color: colorVars.fgAction, textDecoration: "underline", textUnderlineOffset: "0.2em" },
  scroll: {
    overflowX: "auto",
    maxWidth: "100%",
    marginBlock: spacingVars.space4,
    ":focus-visible": {
      outlineColor: colorVars.strokeFocus,
      outlineStyle: "solid",
      outlineWidth: sizeVars.focusRing,
    },
  },
  table: {
    borderCollapse: "collapse",
    width: "100%",
    minWidth: sizeVars.contentMd,
    fontSize: typo.fontSizeSm,
    lineHeight: typo.lineHeightNormal,
  },
  propsTable: { minWidth: "44rem" },
  exampleTable: { minWidth: 0, tableLayout: "fixed" },
  examplePanel: {
    marginBlock: spacingVars.space4,
    minWidth: 0,
    "--docs-prop-gap": spacingVars.space4,
  },
  situationColumn: { width: "30%" },
  choiceColumn: { width: "30%" },
  codeColumn: { width: "40%" },
  cell: {
    overflowWrap: "normal",
    color: colorVars.fgPrimary,
    paddingBlock: spacingVars.space3,
    paddingInline: spacingVars.space3,
    textAlign: "start",
    verticalAlign: "top",
  },
  th: {
    backgroundColor: colorVars.bgSubtle,
    fontWeight: typo.fontWeightSemibold,
    whiteSpace: "nowrap",
  },
  code: {
    whiteSpace: "normal",
    overflowWrap: "anywhere",
    fontFamily: "var(--bolerish-font-code)",
    backgroundColor: colorVars.bgSubtle,
    color: colorVars.fgPrimary,
    borderRadius: radiusVars.sm,
    paddingInline: spacingVars.space1,
    fontSize: "0.9em",
  },
  quote: {
    borderInlineStart: `${sizeVars.focusRing} solid ${colorVars.strokeStrong}`,
    color: colorVars.fgSecondary,
    backgroundColor: colorVars.bgSubtle,
    borderRadius: radiusVars.sm,
    paddingInline: spacingVars.space4,
    paddingBlock: spacingVars.space1,
    marginBlock: spacingVars.space4,
    marginInline: 0,
  },
});

export const MarkdownH1: Components["h1"] = ({ node: _node, children, ...props }) => (
  <h1 {...props} {...stylex.props(styles.h1, documentStyles.title)}>
    {children}
  </h1>
);

export const MarkdownH2: Components["h2"] = ({ node: _node, children, ...props }) => (
  <h2 {...props} {...stylex.props(styles.h2, documentStyles.heading)}>
    {children}
  </h2>
);

export const MarkdownH3: Components["h3"] = ({ node: _node, children, ...props }) => (
  <h3 {...props} {...stylex.props(styles.h3, documentStyles.heading)}>
    {children}
  </h3>
);

export const MarkdownP: Components["p"] = ({ node: _node, ...props }) => (
  <p {...props} {...stylex.props(styles.body, styles.p, documentStyles.paragraph)} />
);

export const MarkdownUl: Components["ul"] = ({ node: _node, ...props }) => (
  <ul {...props} {...stylex.props(styles.list, styles.unordered)} />
);

export const MarkdownOl: Components["ol"] = ({ node: _node, ...props }) => (
  <ol {...props} {...stylex.props(styles.list, styles.ordered)} />
);

export const MarkdownLi: Components["li"] = ({ node: _node, ...props }) => (
  <li {...props} {...stylex.props(styles.item)} />
);

export const MarkdownA: Components["a"] = ({ node: _node, children, ...props }) => (
  <DocumentationLink {...props} {...stylex.props(styles.link)}>
    {children}
  </DocumentationLink>
);

export const MarkdownTable: Components["table"] = ({ node: _node, children, ...props }) => {
  const locale = useLocale();
  const headers = tableHeaders(children);
  const isSelectionTable =
    headers.join("|") === "사용 상황|권장 선택|적용 코드" ||
    headers.join("|") === "Situation|Recommended choice|Code";
  const isExampleTable = headers.join("|") === "Value|Preview";
  const isPropsTable =
    headers.join("|") === "속성|기본값|값|용도" ||
    headers.join("|") === "Prop|Default|Values|Meaning";

  return (
    <section
      aria-label={locale === "ko" ? "문서 표" : "Documentation table"}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Keyboard users need to scroll wide tables.
      tabIndex={isExampleTable ? undefined : 0}
      data-docs={isExampleTable ? "props-panel" : undefined}
      {...stylex.props(
        isExampleTable
          ? [previewCanvas.surface, previewCanvas.inset, styles.examplePanel]
          : styles.scroll,
      )}
    >
      <table
        {...props}
        role={isExampleTable ? "table" : undefined}
        data-docs={isExampleTable ? "props-table" : undefined}
        {...stylex.props(
          styles.table,
          isPropsTable && styles.propsTable,
          isExampleTable && styles.exampleTable,
        )}
      >
        {isSelectionTable ? (
          <colgroup>
            <col {...stylex.props(styles.situationColumn)} />
            <col {...stylex.props(styles.choiceColumn)} />
            <col {...stylex.props(styles.codeColumn)} />
          </colgroup>
        ) : null}
        <ExampleTableContext value={isExampleTable}>{children}</ExampleTableContext>
      </table>
    </section>
  );
};

/* oxlint-disable jsx-a11y/no-redundant-roles, jsx-a11y/no-interactive-element-to-noninteractive-role -- CSS lays Value | Preview tables out as cards, which can drop native table semantics, so the roles are stated explicitly. */
export const MarkdownThead = Object.assign(
  (({ node: _node, ...props }) => <thead role="rowgroup" {...props} />) as Components["thead"] &
    object,
  { tag: "thead" },
);

export const MarkdownTbody: Components["tbody"] = ({ node: _node, ...props }) => (
  <tbody role="rowgroup" {...props} />
);

export const MarkdownTr = Object.assign(
  (({ node: _node, ...props }) => <tr role="row" {...props} />) as Components["tr"] & object,
  { tag: "tr" },
);

export const MarkdownTh: Components["th"] = ({ node: _node, ...props }) => (
  <th role="columnheader" {...props} {...stylex.props(styles.cell, styles.th)} />
);

export const MarkdownTd: Components["td"] = ({ node: _node, children, ...props }) => {
  const inExamplePanel = use(ExampleTableContext);
  return (
    <td role="cell" {...props} {...stylex.props(styles.cell)}>
      {inExamplePanel ? (
        <div data-docs="props-cell" {...stylex.props(previewCanvas.cell, styles.panelCell)}>
          {children}
        </div>
      ) : (
        children
      )}
    </td>
  );
};

/* oxlint-enable jsx-a11y/no-redundant-roles, jsx-a11y/no-interactive-element-to-noninteractive-role */

export const MarkdownCode: Components["code"] = ({ node: _node, ...props }) => (
  <code {...props} {...stylex.props(styles.code)} />
);

export const MarkdownBlockquote: Components["blockquote"] = ({ node: _node, ...props }) => (
  <aside {...props} {...stylex.props(styles.quote)} />
);

export const MarkdownPre: Components["pre"] = ({ children }) => {
  if (!isValidElement<{ children?: ReactNode; className?: string }>(children))
    return <pre {...stylex.props(documentStyles.pre)}>{children}</pre>;
  const code = String(children.props.children ?? "").trimEnd();
  if (children.props.className === "language-package-install")
    return <InstallCommands code={code} />;
  const languages: Record<string, "tsx" | "json" | "bash"> = {
    "language-tsx": "tsx",
    "language-json": "json",
    "language-bash": "bash",
  };
  const language = languages[children.props.className ?? ""] ?? "tsx";
  return <CodeBlock code={code} language={language} />;
};
