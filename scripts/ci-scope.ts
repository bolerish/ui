import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

import { buildImpact, isUiTest, readSources, type Impact } from "./ci-impact.ts";

/**
 * Pull-request rules for files that cannot change a build or what a page renders. Pushes to main
 * ignore them and keep the coarse rules below.
 */
const NO_JOBS = [
  /^\.gitignore$/,
  /^lefthook\.yml$/,
  /^design\//,
  // Workflows that do not define the verification jobs, and GitHub metadata.
  /^\.github\/(?!workflows\/verify|actions\/)/,
];
/** Tooling that only changes lint configuration or the scope rules themselves. */
const LINT_ONLY = [/^\.oxlintrc\.json$/, /^scripts\/ci-[a-z-]+(?:\.test)?\.ts$/];
/** Browser specs other than the page audits run in the docs jobs and nowhere else. */
const DOCS_SPEC = /^docs\/test\/(?!responsive|static-server)[^/]+$/;

export function browserScope(files: readonly string[], impact?: Impact) {
  let ui = false;
  let docs = false;
  let lint = false;
  let allRoutes = false;
  const routes = new Set<string>();
  for (const file of files) {
    if (
      file === ".oxfmtrc.json" ||
      file === "README.md" ||
      (file.startsWith("skills/") && file.endsWith(".md")) ||
      (file.startsWith(".changeset/") && file.endsWith(".md"))
    )
      continue;
    if (isUiTest(file)) {
      // Specs beside the UI sources run in the UI browser job and nowhere else.
      ui = true;
      continue;
    }
    if (impact) {
      if (NO_JOBS.some((pattern) => pattern.test(file))) continue;
      if (LINT_ONLY.some((pattern) => pattern.test(file))) {
        lint = true;
        continue;
      }
      if (DOCS_SPEC.test(file)) {
        docs = true;
        routes.add("/");
        continue;
      }
    }
    const document = file.match(
      /^docs\/src\/docs\/_content\/(components|foundations|api)\/([a-z0-9-]+)\/docs\.mdx$/,
    );
    const guide = file.match(/^docs\/src\/docs\/_content\/guides\/([a-z0-9-]+)\.mdx$/);
    const affected = impact?.(file);
    if (affected === "all") allRoutes = true;
    // An empty list means "every route" downstream, so a change with no page impact keeps "/".
    else if (affected) for (const route of affected.length ? affected : ["/"]) routes.add(route);
    else if (document) routes.add(`/docs/${document[1]}/${document[2]}`);
    else if (guide) routes.add(`/docs/${guide[1]}`);
    else allRoutes = true;
    if (file.startsWith("docs/") && /\.mdx?$/.test(file)) {
      docs = true;
    } else if (file.startsWith("packages/ui-lint/") || file.startsWith("packages/docs-mcp/")) {
      // Docs consume the shared CSS diagnostics and agent references.
      docs = true;
      if (file.startsWith("packages/ui-lint/")) lint = true;
    } else {
      // Shared packages, tooling and unknown paths require full coverage.
      ui = true;
      docs = true;
      // Root tooling, the lockfile, workflows and unknown paths can change the lint engines.
      if (!/^(?:docs|apps|packages)\//.test(file)) lint = true;
    }
  }
  return { ui, docs, lint, routes: allRoutes ? [] : [...routes].sort() };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  let scope: ReturnType<typeof browserScope> = { ui: true, docs: true, lint: true, routes: [] };
  let formatOnly = false;
  const event = process.env.EVENT_NAME;
  const base = process.env.BASE_SHA;
  const head = process.env.HEAD_SHA;
  if (event === "pull_request" || (event === "push" && base && !/^0+$/.test(base))) {
    if (!base || !head) throw new Error("Change scope requires BASE_SHA and HEAD_SHA");
    const files = execFileSync(
      "git",
      [
        "diff",
        "--name-only",
        "--no-renames",
        "-z",
        event === "pull_request" ? `${base}...${head}` : `${base}..${head}`,
      ],
      { encoding: "utf8" },
    )
      .split("\0")
      .filter(Boolean);
    // Pull requests narrow routes by import impact. Pushes to main keep the coarse rules, so a
    // dependency edge the graph missed is still caught there before release.
    scope = browserScope(
      files,
      event === "pull_request" ? buildImpact(readSources(process.cwd())) : undefined,
    );
    formatOnly = files.length > 0 && files.every((file) => file === ".oxfmtrc.json");
  }
  console.log(`format_only=${formatOnly}`);
  for (const [name, value] of Object.entries(scope))
    console.log(`${name}=${JSON.stringify(value)}`);
}
