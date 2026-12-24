import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { buildImpact, readSources } from "./ci-impact.ts";
import { browserScope } from "./ci-scope.ts";

const content = "docs/src/docs/_content";
const ui = "packages/ui/src";

/** A small repo: Header (the shared shell) renders Button, and Card/Combobox build on Button/Select. */
function repo(extra: Record<string, string> = {}) {
  return new Map(
    Object.entries({
      [`${ui}/styles/focus-ring.ts`]: "export const focusRing = {};",
      [`${ui}/button.tsx`]: 'import { focusRing } from "./styles/focus-ring";',
      [`${ui}/card.tsx`]: 'import { Button } from "./button";',
      [`${ui}/styles/popup.ts`]: "export const popup = {};",
      [`${ui}/select.tsx`]:
        'import { focusRing } from "./styles/focus-ring";\nimport { popup } from "./styles/popup";',
      [`${ui}/combobox.tsx`]: 'import { Select } from "./select";',
      [`${ui}/primitives.ts`]: "export {};",
      "docs/src/docs/_ui/Header.tsx": 'import { Button } from "@bolerish/ui/button";',
      "docs/src/_shared/catalog.ts":
        'import order from "@/docs/_content/foundations/order/data.ts";',
      [`${content}/components/select/docs.mdx`]: 'import Source from "./Default.tsx?raw";',
      [`${content}/components/select/Default.tsx`]: 'import { Select } from "@bolerish/ui/select";',
      [`${content}/components/combobox/Default.tsx`]:
        'import { Combobox } from "@bolerish/ui/combobox";',
      [`${content}/components/card/Default.tsx`]: 'import { Card } from "@bolerish/ui/card";',
      [`${content}/foundations/color/docs.mdx`]: "# Color",
      [`${content}/foundations/color/Swatch.tsx`]: "export const Swatch = 1;",
      [`${content}/foundations/state/docs.mdx`]: 'import { Swatch } from "../color/Swatch.tsx";',
      [`${content}/foundations/order/data.ts`]: "export default [];",
      [`${content}/guides/styling.mdx`]: "# Styling",
      ...extra,
    }),
  );
}

const select = "/docs/components/select";
const combobox = "/docs/components/combobox";
const card = "/docs/components/card";

test("a UI file impacts the pages of every public module that builds on it", () => {
  const impact = buildImpact(repo());
  assert.deepEqual(impact(`${ui}/select.tsx`), [combobox, select]);
  assert.deepEqual(impact(`${ui}/card.tsx`), [card]);
  assert.deepEqual(impact(`${ui}/combobox.tsx`), [combobox]);
  // Two hops: popup.ts -> select.tsx -> combobox.tsx.
  assert.deepEqual(impact(`${ui}/styles/popup.ts`), [combobox, select]);
});

test("a shell component audits one page per layout and the pages that use it", () => {
  const impact = buildImpact(repo());
  assert.deepEqual(impact(`${ui}/button.tsx`), [
    "/",
    "/docs/components/button",
    card,
    "/docs/foundations/color",
    "/docs/installation",
  ]);
  assert.equal(impact.shell?.(`${ui}/button.tsx`), true);
  assert.equal(impact.shell?.(`${ui}/select.tsx`), false);
});

test("shared styles and appearance modules in the shell impact every page", () => {
  const impact = buildImpact(
    repo({
      [`${ui}/theme.ts`]: "export {};",
      "docs/src/docs/_ui/Theme.tsx": 'import "@bolerish/ui/theme";',
    }),
  );
  assert.equal(impact(`${ui}/styles/focus-ring.ts`), "all");
  assert.equal(impact(`${ui}/theme.ts`), "all");
});

test("a UI file no page renders impacts no page", () => {
  assert.deepEqual(buildImpact(repo())(`${ui}/primitives.ts`), []);
});

test("an import of the UI package that names no module cannot be bounded", () => {
  const impact = buildImpact(
    repo({ [`${content}/components/card/Extra.tsx`]: 'import "@bolerish/ui";' }),
  );
  assert.equal(impact(`${ui}/select.tsx`), "all");
});

test("import lines in MDX prose and code fences are examples, not dependencies", () => {
  const fence = "```";
  const impact = buildImpact(
    repo({
      [`${content}/guides/installation.mdx`]: [
        'import { Select } from "@bolerish/ui/select";',
        "",
        `${fence}ts`,
        'import { Button } from "@bolerish/ui";',
        fence,
        "",
        'Use `import { Button } from "@bolerish/ui"` in your app.',
      ].join("\n"),
    }),
  );
  assert.deepEqual(impact(`${ui}/select.tsx`), ["/docs/installation", combobox, select].sort());
});

test("a docs content file impacts its page and any page that imports it", () => {
  const impact = buildImpact(repo());
  assert.deepEqual(impact(`${content}/components/select/Default.tsx`), [select]);
  assert.deepEqual(impact(`${content}/components/select/docs.mdx`), [select]);
  assert.deepEqual(impact(`${content}/foundations/color/Swatch.tsx`), [
    "/docs/foundations/color",
    "/docs/foundations/state",
  ]);
  assert.deepEqual(impact(`${content}/guides/styling.mdx`), ["/docs/styling"]);
});

test("a docs content file the shared shell imports impacts every page", () => {
  assert.equal(buildImpact(repo())(`${content}/foundations/order/data.ts`), "all");
});

test("files outside the graph are not covered, so callers keep their conservative rule", () => {
  const impact = buildImpact(repo());
  assert.equal(impact(`${ui}/styles/global.css`), undefined);
  assert.equal(impact("docs/src/docs/_ui/Unlisted.tsx"), undefined);
  assert.equal(impact("pnpm-lock.yaml"), undefined);
});

test("scope narrows routes by impact and falls back to every route for anything unbounded", () => {
  const impact = buildImpact(repo());
  const scope = (...files: string[]) => browserScope(files, impact);
  assert.deepEqual(scope(`${ui}/select.tsx`), {
    ui: true,
    docs: true,
    lint: false,
    routes: [combobox, select],
  });
  assert.deepEqual(scope(`${ui}/select.tsx`, `${ui}/card.tsx`).routes, [card, combobox, select]);
  assert.deepEqual(scope(`${content}/components/select/Default.tsx`).routes, [select]);
  // No page is affected, but an empty list would mean "every route".
  assert.deepEqual(scope(`${ui}/primitives.ts`).routes, ["/"]);
  assert.deepEqual(scope(`${ui}/styles/focus-ring.ts`).routes, []);
  assert.deepEqual(scope(`${ui}/select.tsx`, "packages/tokens/src/color.ts").routes, []);
  assert.deepEqual(scope(`${ui}/select.tsx`, `${ui}/styles/global.css`).routes, []);
});

test("without an impact graph the scope is unchanged", () => {
  assert.deepEqual(browserScope([`${ui}/select.tsx`]).routes, []);
});

test("verification workflows run every job but audit only the home page", () => {
  const impact = buildImpact(repo());
  for (const file of [".github/workflows/verify.yml", ".github/actions/setup/action.yml"])
    assert.deepEqual(browserScope([file], impact), {
      ui: true,
      docs: true,
      lint: true,
      routes: ["/"],
    });
});

test("pull requests skip jobs a file cannot affect, and pushes keep the coarse rules", () => {
  const impact = buildImpact(repo());
  const none = { ui: false, docs: false, lint: false, routes: [] };
  for (const file of [
    ".gitignore",
    "lefthook.yml",
    ".github/workflows/metadata.yml",
    ".github/workflows/publish.yml",
    ".github/CODEOWNERS",
  ])
    assert.deepEqual(browserScope([file], impact), none, file);
  for (const file of [".oxlintrc.json", "scripts/ci-scope.ts", "scripts/ci-impact.test.ts"])
    assert.deepEqual(browserScope([file], impact), { ...none, lint: true }, file);
  for (const file of ["docs/test/navigation.browser.spec.ts", "docs/test/dev.test.ts"])
    assert.deepEqual(browserScope([file], impact), { ...none, docs: true, routes: ["/"] }, file);
  // Changing the audits, their routes or their server must re-run every route and the UI jobs.
  for (const file of [
    "docs/test/responsive.browser.spec.ts",
    "docs/test/responsive-routes.ts",
    "docs/test/static-server.ts",
    "docs/playwright.config.ts",
  ])
    assert.deepEqual(browserScope([file], impact).routes, [], file);
  // Without a graph (pushes to main) none of this applies.
  assert.deepEqual(browserScope(["lefthook.yml"]), {
    ui: true,
    docs: true,
    lint: true,
    routes: [],
  });
});

test("specs beside the UI sources run only the UI browser job", () => {
  const impact = buildImpact(repo());
  for (const file of [`${ui}/select.browser.spec.ts`, `${ui}/styles/surface.browser.spec.ts`]) {
    assert.deepEqual(browserScope([file], impact), {
      ui: true,
      docs: false,
      lint: false,
      routes: [],
    });
  }
  assert.deepEqual(browserScope([`${ui}/button.test.ts`, `${ui}/select.tsx`], impact).docs, true);
});

test("changeset entries alone need no browser jobs", () => {
  assert.deepEqual(browserScope([".changeset/quiet-pens-sing.md"]), {
    ui: false,
    docs: false,
    lint: false,
    routes: [],
  });
});

test("the real repository graph bounds components and not shared styles", () => {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const impact = buildImpact(readSources(root));
  const collapsible = impact(`${ui}/collapsible.tsx`);
  assert.ok(Array.isArray(collapsible), "a leaf component is bounded");
  assert.ok(collapsible.includes("/docs/components/collapsible"));
  assert.ok(collapsible.length < 10, `collapsible reaches ${collapsible.length} pages`);
  assert.equal(impact(`${ui}/styles/merge-styles.ts`), "all");
  const button = impact(`${ui}/button.tsx`);
  assert.ok(Array.isArray(button), "a shell component is sampled");
  assert.ok(button.includes("/docs/installation"), "the sample covers a guide layout");
  assert.equal(impact.shell?.(`${ui}/button.tsx`), true);
});
