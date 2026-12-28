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
  /** Playwright `--workers` value, when the group can use more than the configured count. */
  workers?: string;
};

/**
 * The docs browser jobs. The page audits only pay for several runners when every route is audited; a
 * narrowed run audits all widths on one. `specs` of null runs every spec.
 */
export function docsMatrix(
  routes: readonly string[],
  specs: readonly string[] | null,
): DocsGroup[] {
  const split = (group: DocsGroup, runners: number): DocsGroup[] =>
    Array.from({ length: runners }, (_, index) => {
      const shard = `${index + 1}/${runners}`;
      return { ...group, name: `${group.name} ${shard}`, shard };
    });
  const audit: DocsGroup = {
    name: "page audits",
    project: "chromium",
    static: "1",
    grep: "all pages ",
  };
  // Ten long audits: three at most on each runner, all at the same time.
  const audits = routes.length === 0 ? split({ ...audit, workers: "3" }, 4) : [audit];
  if (specs?.length === 0) return audits;
  const files = specs ? { files: specs.join(" ") } : {};
  const other: DocsGroup = { name: "other", project: "chromium", invert: "all pages ", ...files };
  const webkit: DocsGroup = { name: "mobile webkit", project: "mobile-webkit", ...files };
  if (specs) return [...audits, other, webkit];
  // A full run of either group is among the slowest jobs. Its tests are short, so splitting by count
  // balances them. With these counts a full run uses the 20 jobs that GitHub runs at once.
  return [...audits, ...split(other, 4), ...split(webkit, 3)];
}
