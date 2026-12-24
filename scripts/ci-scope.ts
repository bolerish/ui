import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

import { NO_PAGE_EFFECT, buildImpact, isUiTest, readSources, type Impact } from "./ci-impact.ts";
import {
  COMPONENT_EXAMPLES,
  EXAMPLE_AUDIT,
  RELEASE_SPEC,
  docsMatrix,
  docsSpecsFor,
  readSuites,
  uiSpecsFor,
  type Suites,
} from "./ci-suites.ts";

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
/** Paths the visual page never loads. It serves `docs/public` and no other docs or app file. */
const NO_VISUAL_EFFECT = /^(?:docs\/(?!public\/)|apps\/)|\.md$/;

export type Scope = {
  ui: boolean;
  docs: boolean;
  lint: boolean;
  /** Whether a change can alter a visual regression sheet. */
  visual: boolean;
  /** Pages to audit; empty means every page. */
  routes: string[];
  /** UI browser spec paths to run, or null for all of them. */
  uiSpecs: string[] | null;
  /** Component examples whose accessibility audit runs, when `uiSpecs` is a list. */
  uiExamples: string[];
  /** Docs browser spec paths to run in the non-audit jobs, or null for all of them. */
  docsSpecs: string[] | null;
  /** Component pages the looping docs specs visit, or null for every page. */
  components: string[] | null;
};

/** The browser harness serves only UI browser specs and visual sheets; docs never load it. */
const UI_HARNESS = "packages/ui/test/browser/";
const UI_FIXTURE = /^packages\/ui\/test\/browser\/fixtures\/([a-z0-9-]+)\.tsx$/;
const PACKAGE_CHANGELOG = /^packages\/[a-z-]+\/CHANGELOG\.md$/;
const PACKAGE_MANIFEST = /^packages\/[a-z-]+\/package\.json$/;

/** A manifest without what `changeset version` rewrites: its version and workspace peer ranges. */
function withoutVersions(text: string) {
  const manifest = JSON.parse(text);
  delete manifest.version;
  for (const field of ["dependencies", "peerDependencies"])
    for (const name of Object.keys(manifest[field] ?? {}))
      if (name.startsWith("@bolerish/")) manifest[field][name] = "";
  return JSON.stringify(manifest);
}

/** Whether a change to `file` only records a release. `read` returns undefined for a missing side. */
export function isReleaseMetadata(
  file: string,
  read: (side: "base" | "head") => string | undefined,
) {
  if (PACKAGE_CHANGELOG.test(file)) return true;
  if (!PACKAGE_MANIFEST.test(file)) return false;
  const [base, head] = [read("base"), read("head")];
  if (base === undefined || head === undefined) return false;
  return withoutVersions(base) === withoutVersions(head);
}

const COMPONENT_PAGE = /^\/docs\/components\/([a-z0-9-]+)$/;
const COMPONENT_FILE = /^docs\/src\/docs\/_content\/components\/([a-z0-9-]+)\/[^/]+\.tsx?$/;

export function scopeOf(
  files: readonly string[],
  impact?: Impact,
  suites?: Suites,
  releaseFiles: ReadonlySet<string> = new Set(),
): Scope {
  let ui = false;
  let docs = false;
  let lint = false;
  let visual = false;
  let allRoutes = false;
  let allUi = false;
  const routes = new Set<string>();
  const modules = new Set<string>();
  let sourceChanged = false;
  const examples = new Set<string>();
  const uiSpecs = new Set<string>();
  const docsSpecs = new Set<string>();
  let pageChanged = false;
  let allDocsSpecs = false;
  for (const file of files) {
    if (
      file === ".oxfmtrc.json" ||
      file === "README.md" ||
      file === "docs/README.md" ||
      (file.startsWith("skills/") && file.endsWith(".md")) ||
      (file.startsWith(".changeset/") && file.endsWith(".md"))
    )
      continue;
    if (impact) {
      if (isUiTest(file)) {
        // Unit tests run in the static job. Browser specs run in the UI browser job and nowhere else.
        if (file.endsWith(".browser.spec.ts")) {
          ui = true;
          uiSpecs.add(file.slice("packages/ui/".length));
        }
        continue;
      }
      if (releaseFiles.has(file)) {
        // Docs read the UI version: the static contracts and the New badge follow it.
        docs = true;
        routes.add("/");
        docsSpecs.add(RELEASE_SPEC);
        continue;
      }
      if (file.startsWith(UI_HARNESS)) {
        ui = true;
        const fixture = file.match(UI_FIXTURE)?.[1];
        const specs = fixture ? suites?.fixtureSpecs?.get(fixture) : undefined;
        if (specs) for (const spec of specs) uiSpecs.add(spec);
        else allUi = true;
        // The visual sheets render through the shared harness, never through a fixture.
        if (!fixture) visual = true;
        continue;
      }
      if (NO_JOBS.some((pattern) => pattern.test(file))) continue;
      if (LINT_ONLY.some((pattern) => pattern.test(file))) {
        lint = true;
        continue;
      }
      if (DOCS_SPEC.test(file)) {
        docs = true;
        routes.add("/");
        if (file.endsWith(".browser.spec.ts")) docsSpecs.add(file.slice("docs/".length));
        continue;
      }
    }
    const document = file.match(
      /^docs\/src\/docs\/_content\/(components|foundations|api)\/([a-z0-9-]+)\/docs\.mdx$/,
    );
    const guide = file.match(/^docs\/src\/docs\/_content\/guides\/([a-z0-9-]+)\.mdx$/);
    const affected = impact?.(file);
    // Navigation, search and settings specs exercise the shell on whichever page they open.
    if (impact?.shell?.(file)) allDocsSpecs = true;
    if (affected === "all") allRoutes = true;
    // An empty list means "every route" downstream, so a change with no page impact keeps "/".
    else if (affected) for (const route of affected.length ? affected : ["/"]) routes.add(route);
    else if (document) routes.add(`/docs/${document[1]}/${document[2]}`);
    else if (guide) routes.add(`/docs/${guide[1]}`);
    else allRoutes = true;
    if (affected?.length || (!affected && (document || guide))) pageChanged = true;
    // The verification workflows are what runs the specs, so a change to them runs every spec.
    if (NO_PAGE_EFFECT.some((pattern) => pattern.test(file))) allDocsSpecs = true;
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
      const reached = impact?.modules?.(file);
      // A UI source changes a sheet only when it reaches a module the sheets render.
      if (
        !impact ||
        (reached
          ? !suites || suites.visualModules.some((name) => reached.has(name))
          : !NO_VISUAL_EFFECT.test(file))
      )
        visual = true;
      const pages = impact?.pages?.(file);
      const example = impact && file.match(COMPONENT_FILE)?.[1];
      if (reached && pages) {
        sourceChanged = true;
        for (const name of reached) modules.add(name);
        for (const page of pages) {
          const slug = page.match(COMPONENT_PAGE)?.[1];
          if (slug) examples.add(slug);
        }
      } else if (example) examples.add(example);
      else allUi = true;
    }
  }
  const sorted = [...routes].sort();
  const slugs = new Set(
    sorted.map((route) => route.match(COMPONENT_PAGE)?.[1]).filter(Boolean) as string[],
  );
  const narrowUi = impact && suites && !allUi;
  const narrowDocs = impact && suites && !allRoutes && !allDocsSpecs;
  return {
    ui,
    docs,
    lint,
    visual,
    routes: allRoutes ? [] : sorted,
    uiSpecs: !ui
      ? []
      : narrowUi
        ? [
            ...new Set([
              ...uiSpecs,
              ...(sourceChanged ? uiSpecsFor(modules, suites) : []),
              ...(examples.size && suites.uiSpecs.includes(EXAMPLE_AUDIT) ? [EXAMPLE_AUDIT] : []),
            ]),
          ].sort()
        : null,
    uiExamples: narrowUi && ui ? [...examples].sort() : [],
    // A changed component-examples spec must run its loops in full.
    components: narrowDocs && !docsSpecs.has(COMPONENT_EXAMPLES) ? [...slugs].sort() : null,
    docsSpecs: !docs
      ? []
      : narrowDocs
        ? [...new Set([...(pageChanged ? docsSpecsFor(slugs, suites) : []), ...docsSpecs])].sort()
        : null,
  };
}

/** Flags and routes only. See `scopeOf` for the browser job selection. */
export function browserScope(files: readonly string[], impact?: Impact) {
  const { ui, docs, lint, routes } = scopeOf(files, impact);
  return { ui, docs, lint, routes };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  let scope: Scope = {
    ui: true,
    docs: true,
    lint: true,
    visual: true,
    routes: [],
    uiSpecs: null,
    uiExamples: [],
    docsSpecs: null,
    components: null,
  };
  let formatOnly = false;
  const event = process.env.EVENT_NAME;
  const base = process.env.BASE_SHA;
  const head = process.env.HEAD_SHA;
  if (event === "pull_request" || (event === "push" && base && !/^0+$/.test(base))) {
    if (!base || !head) throw new Error("Change scope requires BASE_SHA and HEAD_SHA");
    const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" });
    const files = git(
      "diff",
      "--name-only",
      "--no-renames",
      "-z",
      event === "pull_request" ? `${base}...${head}` : `${base}..${head}`,
    )
      .split("\0")
      .filter(Boolean);
    // Pull requests narrow routes and browser specs by import impact. Pushes to main keep the
    // coarse rules, so a dependency edge the graph missed is still caught there before release.
    const pullRequest = event === "pull_request";
    const mergeBase = pullRequest ? git("merge-base", base, head).trim() : base;
    const readAt = (commit: string, file: string) => {
      try {
        return git("show", `${commit}:${file}`);
      } catch {
        return undefined;
      }
    };
    const releaseFiles = new Set(
      pullRequest
        ? files.filter((file) =>
            isReleaseMetadata(file, (side) => readAt(side === "base" ? mergeBase : head, file)),
          )
        : [],
    );
    scope = scopeOf(
      files,
      pullRequest ? buildImpact(readSources(process.cwd())) : undefined,
      pullRequest ? readSuites(process.cwd()) : undefined,
      releaseFiles,
    );
    formatOnly = files.length > 0 && files.every((file) => file === ".oxfmtrc.json");
  }
  console.log(`format_only=${formatOnly}`);
  const { uiSpecs, uiExamples, docsSpecs, components, ...flags } = scope;
  for (const [name, value] of Object.entries(flags))
    console.log(`${name}=${JSON.stringify(value)}`);
  console.log(`ui_specs=${JSON.stringify(uiSpecs)}`);
  console.log(`ui_examples=${JSON.stringify(uiExamples)}`);
  console.log(`components=${JSON.stringify(components)}`);
  console.log(`docs_matrix=${JSON.stringify(docsMatrix(scope.routes, docsSpecs))}`);
}
