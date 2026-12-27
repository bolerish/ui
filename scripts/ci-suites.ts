import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative } from "node:path";

/** What can be selected in the browser jobs. Read from the working tree by `readSuites`. */
export type Suites = {
  /** Public UI module names, from `packages/ui/src/<name>.tsx`. */
  uiModules: readonly string[];
  /** UI browser spec paths relative to `packages/ui`, such as `src/select.browser.spec.ts`. */
  uiSpecs: readonly string[];
  /** Docs browser spec paths relative to `docs`, mapped to the component pages they open by path. */
  docsSpecs: ReadonlyMap<string, readonly string[]>;
  /** UI modules the visual sheets render: each spec's `src/<name>.tsx`, and the theme. */
  visualModules: readonly string[];
  /** Fixture names mapped to the UI specs that open them with a literal `fixture=<name>`. */
  fixtureSpecs?: ReadonlyMap<string, readonly string[]>;
};

export const DOCS_WIDTHS = [320, 390, 768, 1024, 1440];
/** The UI spec that runs the accessibility audit of each documented example. */
export const EXAMPLE_AUDIT = "src/documentation.browser.spec.ts";
export const COMPONENT_EXAMPLES = "test/component-examples.browser.spec.ts";
const BROWSER_SPEC = ".browser.spec.ts";
const VISUAL_SPECS = "packages/ui/test/visual/specs.ts";
/** The visual harness applies this module's classes to the document behind every sheet. */
const VISUAL_SHELL = ["theme"];

export function readSuites(root: string): Suites {
  const ui = join(root, "packages/ui/src");
  const uiModules: string[] = [];
  const uiSpecs: string[] = [];
  const walk = (directory: string) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith(BROWSER_SPEC))
        uiSpecs.push(relative(join(root, "packages/ui"), path));
      else if (
        directory === ui &&
        /^[a-z0-9.-]+\.tsx?$/.test(entry.name) &&
        !/\.(?:test|spec)\.|\.d\.ts$/.test(entry.name)
      )
        uiModules.push(entry.name.replace(/\.tsx?$/, ""));
    }
  };
  if (existsSync(ui)) walk(ui);

  const components = join(root, "docs/src/docs/_content/components");
  const slugs = existsSync(components) ? readdirSync(components) : [];
  const docsSpecs = new Map<string, string[]>();
  const tests = join(root, "docs/test");
  for (const name of existsSync(tests) ? readdirSync(tests) : []) {
    if (!name.endsWith(BROWSER_SPEC)) continue;
    const text = readFileSync(join(tests, name), "utf8");
    // Match page paths only. Bare names such as "button" or "link" are also ARIA roles.
    docsSpecs.set(
      `test/${name}`,
      slugs.filter((slug) => new RegExp(`/docs/components/${slug}(?![a-z0-9-])`).test(text)),
    );
  }
  // The specs are plain data, so loading them needs no installed dependencies.
  const visual = join(root, VISUAL_SPECS);
  const visualSpecs: readonly { name: string }[] = existsSync(visual)
    ? createRequire(import.meta.url)(visual).specs
    : [];
  const visualModules = [...VISUAL_SHELL, ...visualSpecs.map(({ name }) => name)].sort();
  const fixtureSpecs = new Map<string, string[]>();
  for (const spec of uiSpecs.sort()) {
    const text = readFileSync(join(root, "packages/ui", spec), "utf8");
    for (const [, name] of text.matchAll(/fixture=([a-z0-9-]+)/g))
      fixtureSpecs.set(name, [...new Set([...(fixtureSpecs.get(name) ?? []), spec])]);
  }
  return { uiModules: uiModules.sort(), uiSpecs, docsSpecs, visualModules, fixtureSpecs };
}

/** The module a spec exercises (longest name prefix), or undefined for a cross-cutting spec. */
function moduleOf(spec: string, modules: readonly string[]) {
  if (spec.startsWith("src/styles/")) return undefined;
  const base = spec.slice("src/".length, -BROWSER_SPEC.length);
  return modules
    .filter((name) => base === name || base.startsWith(`${name}-`))
    .sort((a, b) => b.length - a.length)[0];
}

/**
 * Specs for the affected modules plus every cross-cutting spec, which exercise shared behavior such
 * as focus rings, surfaces and motion across components.
 */
export function uiSpecsFor(modules: ReadonlySet<string>, suites: Suites) {
  return suites.uiSpecs.filter((spec) => {
    const owner = moduleOf(spec, suites.uiModules);
    return owner === undefined || modules.has(owner);
  });
}

/** `component-examples` loops over component pages, so it always runs; the rest run when they open an affected page. */
export function docsSpecsFor(slugs: ReadonlySet<string>, suites: Suites) {
  return [...suites.docsSpecs]
    .filter(
      ([spec, visited]) => spec === COMPONENT_EXAMPLES || visited.some((slug) => slugs.has(slug)),
    )
    .map(([spec]) => spec)
    .sort();
}

export type DocsGroup = {
  name: string;
  project: "chromium" | "mobile-webkit";
  static?: "1";
  grep?: string;
  invert?: string;
  files?: string;
  /** Playwright `--shard` value for a group split across runners. */
  shard?: string;
};

/**
 * The docs browser jobs. A page audit per viewport width only pays for its own runner when every
 * route is audited; a narrowed run audits all widths on one. `specs` of null runs every spec.
 */
export function docsMatrix(
  routes: readonly string[],
  specs: readonly string[] | null,
): DocsGroup[] {
  const audits: DocsGroup[] =
    routes.length === 0
      ? DOCS_WIDTHS.map((width) => ({
          name: `width ${width}`,
          project: "chromium",
          static: "1",
          grep: `all pages ${width}/`,
        }))
      : [{ name: "page audits", project: "chromium", static: "1", grep: "all pages " }];
  if (specs?.length === 0) return audits;
  const files = specs ? { files: specs.join(" ") } : {};
  const groups: DocsGroup[] = [
    {
      name: "other",
      project: "chromium",
      invert: specs ? "all pages" : `all pages (${DOCS_WIDTHS.join("|")})/`,
      ...files,
    },
    { name: "mobile webkit", project: "mobile-webkit", ...files },
  ];
  if (specs) return [...audits, ...groups];
  // A full run of either group is the slowest docs job. Its tests are short, so splitting by count
  // balances them. These counts match the longest UI browser shard, and leave room under the 20 jobs
  // that GitHub runs at once.
  const runners = { chromium: 3, "mobile-webkit": 2 };
  return [
    ...audits,
    ...groups.flatMap((group) =>
      Array.from({ length: runners[group.project] }, (_, index) => {
        const shard = `${index + 1}/${runners[group.project]}`;
        return { ...group, name: `${group.name} ${shard}`, shard };
      }),
    ),
  ];
}
