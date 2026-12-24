import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

/** Repo-relative path to file text, for the UI and docs source trees only. */
export type Sources = ReadonlyMap<string, string>;

/** The routes a change can affect, or "all" when it cannot be bounded. */
export type RouteImpact = readonly string[] | "all";

/**
 * `undefined` means the file is not covered here, so the caller keeps its conservative rule.
 * `modules` and `pages` describe a UI source file independently of the shared docs shell: the
 * public modules that include it and the component pages that render any of them.
 */
export type Impact = {
  (file: string): RouteImpact | undefined;
  /** Whether the shared docs shell renders this component, so every page shows the same copy. */
  shell?(file: string): boolean;
  modules?(file: string): ReadonlySet<string> | undefined;
  pages?(file: string): readonly string[] | undefined;
};

const UI_SRC = "packages/ui/src/";
const DOCS_SRC = "docs/src/";
const CONTENT = "docs/src/docs/_content/";
const SOURCE_FILE = /\.(?:tsx?|mdx)$/;
const TEST_FILE = /\.(?:test|spec)\.[tj]sx?$|\.d\.ts$/;
const IMPORT = /(?:from\s*|import\s*\(?\s*)["']([^"']+)["']/g;
const UI_MODULE = /^[a-z0-9.-]+$/;
/** A component file. Theme, token and shared style modules are `.ts` and can repaint any page. */
const UI_COMPONENT = /^packages\/ui\/src\/([a-z0-9-]+)\.tsx$/;
/** One page per docs layout. Auditing them covers the shell that every other page repeats. */
export const SHELL_PAGES = [
  "/",
  "/docs/components/button",
  "/docs/foundations/color",
  "/docs/installation",
];

/**
 * Verification workflows and setup actions change how checks run, not what a page renders, so they
 * run every job but need no page audit beyond the home page.
 */
export const NO_PAGE_EFFECT = [/^\.github\/(?:workflows\/verify[^/]*\.yml|actions\/)/];

/** Unit and browser specs beside the UI sources only exercise the UI package. */
export const isUiTest = (file: string) => file.startsWith(UI_SRC) && TEST_FILE.test(file);

export function readSources(root: string): Sources {
  const sources = new Map<string, string>();
  const walk = (directory: string) => {
    // A missing tree gives an empty graph, which falls back to the conservative scope.
    if (!existsSync(join(root, directory))) return;
    for (const entry of readdirSync(join(root, directory), { withFileTypes: true })) {
      const path = `${directory}${entry.name}`;
      if (entry.isDirectory()) {
        if (entry.name !== "node_modules" && entry.name !== "dist") walk(`${path}/`);
      } else if (SOURCE_FILE.test(entry.name) && !TEST_FILE.test(entry.name)) {
        sources.set(path, readFileSync(join(root, path), "utf8"));
      }
    }
  };
  walk(UI_SRC);
  walk(DOCS_SRC);
  return sources;
}

/** MDX prose and code fences show `import` lines as examples; only top-level statements count. */
const mdxImports = (text: string) => [
  ...text.replace(/^(```|~~~)[\s\S]*?^\1.*$/gm, "").matchAll(/^import\b[^;]*?["']([^"']+)["']/gm),
];

const specifiers = (file: string, text: string) =>
  (file.endsWith(".mdx") ? mdxImports(text) : [...text.matchAll(IMPORT)]).map((match) =>
    match[1].replace(/\?.*$/, ""),
  );

function resolve(from: string, specifier: string, known: ReadonlySet<string>) {
  const base = specifier.startsWith("@/")
    ? `${DOCS_SRC}${specifier.slice(2)}`
    : specifier.startsWith(".")
      ? normalize(join(dirname(from), specifier))
      : undefined;
  if (!base) return undefined;
  return [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`].find((path) =>
    known.has(path),
  );
}

/** `_content/<section>/<slug>/…` renders `/docs/<section>/<slug>`; `_content/guides/<slug>.mdx` renders `/docs/<slug>`. */
function contentRoute(file: string) {
  if (!file.startsWith(CONTENT)) return undefined;
  const [section, slug, ...rest] = file.slice(CONTENT.length).split("/");
  if (section === "guides" && rest.length === 0) return `/docs/${slug.replace(/\.mdx$/, "")}`;
  return rest.length > 0 ? `/docs/${section}/${slug}` : undefined;
}

const group = <K, V>(map: Map<K, Set<V>>, key: K) =>
  map.get(key) ?? map.set(key, new Set<V>()).get(key)!;

/**
 * Builds a conservative impact map. Anything not understood, and anything that reaches the shared
 * docs shell, impacts "all" routes, so a missed edge costs time and never coverage.
 */
export function buildImpact(sources: Sources): Impact {
  const known = new Set(sources.keys());

  // UI file -> UI files that import it.
  const dependents = new Map<string, Set<string>>();
  for (const [file, text] of sources) {
    if (!file.startsWith(UI_SRC)) continue;
    for (const specifier of specifiers(file, text)) {
      const target = resolve(file, specifier, known);
      if (target) group(dependents, target).add(file);
    }
  }
  const moduleName = (file: string) => file.match(/^packages\/ui\/src\/([^/]+)\.tsx?$/)?.[1];
  const modulesReaching = (file: string) => {
    const seen = new Set([file]);
    for (const next of seen) for (const user of dependents.get(next) ?? []) seen.add(user);
    return new Set([...seen].map(moduleName).filter((name): name is string => name !== undefined));
  };

  // Which `@bolerish/ui/<module>` each page and the shared shell render.
  const pageModules = new Map<string, Set<string>>();
  const shellModules = new Set<string>();
  const importedBy = new Map<string, Set<string>>(); // page -> other pages or "*" (shell) using its files
  let unbounded = false; // an import of the UI package that names no single module
  for (const [file, text] of sources) {
    if (!file.startsWith(DOCS_SRC)) continue;
    const route = contentRoute(file);
    for (const specifier of specifiers(file, text)) {
      const ui = specifier.match(/^@bolerish\/ui(?:\/(.*))?$/);
      if (ui) {
        if (ui[1] === undefined || !UI_MODULE.test(ui[1])) unbounded = true;
        else if (route) group(pageModules, route).add(ui[1]);
        else shellModules.add(ui[1]);
        continue;
      }
      const target = resolve(file, specifier, known);
      const owner = target && contentRoute(target);
      if (owner && owner !== route) group(importedBy, owner).add(route ?? "*");
    }
  }

  const isUiSource = (file: string) => file.startsWith(UI_SRC) && sources.has(file);
  const pagesReaching = (reached: ReadonlySet<string>) =>
    [...pageModules]
      .filter(([, used]) => [...reached].some((name) => used.has(name)))
      .map(([route]) => route)
      .sort();

  const inShell = (file: string) =>
    [...modulesReaching(file)].some((name) => shellModules.has(name));
  const isShellComponent = (file: string) => {
    const name = file.match(UI_COMPONENT)?.[1];
    return !unbounded && !!name && inShell(file);
  };

  const impact: Impact = (file) => {
    if (NO_PAGE_EFFECT.some((pattern) => pattern.test(file))) return [];
    if (!sources.has(file)) return undefined;
    if (file.startsWith(UI_SRC)) {
      if (unbounded) return "all";
      const reached = modulesReaching(file);
      if (isShellComponent(file))
        return [...new Set([...SHELL_PAGES, ...pagesReaching(reached)])].sort();
      // Shared styles and appearance modules in the shell can repaint any page differently.
      return inShell(file) ? "all" : pagesReaching(reached);
    }
    const route = contentRoute(file);
    if (!route) return undefined;
    const users = importedBy.get(route) ?? new Set<string>();
    return users.has("*") ? "all" : [route, ...users].sort();
  };
  impact.shell = (file) => isUiSource(file) && isShellComponent(file);
  impact.modules = (file) => (isUiSource(file) ? modulesReaching(file) : undefined);
  impact.pages = (file) =>
    isUiSource(file) && !unbounded ? pagesReaching(modulesReaching(file)) : undefined;
  return impact;
}
