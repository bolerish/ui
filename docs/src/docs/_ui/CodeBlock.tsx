import {
  colorVars,
  radiusVars,
  sizeVars,
  spacingVars,
  typo,
} from "@bolerish/tokens/semantic.stylex";
import { Button } from "@bolerish/ui/button";
import { CheckIcon, CopyIcon } from "@phosphor-icons/react/ssr";
import * as stylex from "@stylexjs/stylex";
import { Highlight } from "prism-react-renderer";
import { useEffect, useState } from "react";

import { ui } from "@/shared/model/locale";
import { documentStyles } from "@/shared/styles/document";

import { syntaxStyles } from "./code-syntax";

const styles = stylex.create({
  root: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) auto",
    minWidth: 0,
    backgroundColor: colorVars.bgSubtle,
    color: colorVars.fgPrimary,
    borderColor: colorVars.strokeDefault,
    borderStyle: "solid",
    borderWidth: sizeVars.stroke,
    borderRadius: radiusVars.md,
    marginBlock: spacingVars.space4,
    overflow: "hidden",
    position: "relative",
  },
  toolbar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    alignSelf: "start",
    gridColumn: 2,
    gridRow: 1,
    paddingBlock: spacingVars.space2,
    paddingInlineEnd: spacingVars.space2,
    gap: spacingVars.space2,
  },
  content: {
    paddingBlock: spacingVars.space6,
    paddingInline: spacingVars.space6,
    minWidth: 0,
    gridColumn: 1,
    gridRow: 1,
    fontSize: typo.fontSizeSm,
    lineHeight: typo.lineHeightNormal,
    overflowX: "auto",
  },
  line: { display: "flex", minHeight: "1lh" },
  lineNumber: {
    color: colorVars.fgSecondary,
    display: "inline-block",
    flexShrink: 0,
    minWidth: "3ch",
    paddingInlineEnd: spacingVars.space6,
    textAlign: "right",
    userSelect: "none",
    fontVariantNumeric: "tabular-nums",
  },
  lineContent: { flex: 1 },
  code: { fontFamily: "inherit" },
  status: { color: colorVars.fgSecondary, fontSize: typo.fontSizeXs },
});

export function CodeBlock({ code, language = "tsx" }: { code: string; language?: string }) {
  const [status, setStatus] = useState<"copied" | "failed" | null>(null);
  useEffect(() => {
    if (!status) return;
    const timeout = window.setTimeout(() => setStatus(null), 2000);
    return () => window.clearTimeout(timeout);
  }, [status]);

  const statusMessages = { copied: ui.copied, failed: ui.copyFailed };

  return (
    <div {...stylex.props(styles.root)} data-docs="codeblock">
      <div {...stylex.props(styles.toolbar)}>
        <output {...stylex.props(styles.status)}>{status ? statusMessages[status] : ""}</output>
        <Button
          size="icon"
          variant="ghost"
          aria-label={ui.copy}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
              setStatus("copied");
            } catch {
              setStatus("failed");
            }
          }}
        >
          {status === "copied" ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
        </Button>
      </div>
      <div {...stylex.props(styles.content)}>
        <Highlight code={code} language={language} theme={{ plain: {}, styles: [] }}>
          {({ tokens }) => (
            <pre {...stylex.props(documentStyles.pre)}>
              <code {...stylex.props(styles.code)}>
                {tokens.map((line, index) => (
                  <div key={index} {...stylex.props(styles.line)}>
                    <span
                      aria-hidden="true"
                      data-code-line-number=""
                      {...stylex.props(styles.lineNumber)}
                    >
                      {index + 1}
                    </span>
                    <span {...stylex.props(styles.lineContent)}>
                      {line.map((token, tokenIndex) => (
                        <span
                          data-code-token=""
                          key={tokenIndex}
                          {...stylex.props(...token.types.map((type) => syntaxStyles[type]))}
                        >
                          {token.empty ? "" : token.content}
                        </span>
                      ))}
                    </span>
                  </div>
                ))}
              </code>
            </pre>
          )}
        </Highlight>
      </div>
    </div>
  );
}
