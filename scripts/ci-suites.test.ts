import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { specs } from "../packages/ui/test/visual/specs.ts";
import { buildImpact, readSources } from "./ci-impact.ts";
import { scopeOf } from "./ci-scope.ts";
import { docsMatrix, docsSpecsFor, readSuites, uiSpecsFor } from "./ci-suites.ts";
import type { Suites } from "./ci-suites.ts";

const content = "docs/src/docs/_content";
const ui = "packages/ui/src";

const suites: Suites = {
  uiModules: ["button", "card", "combobox", "select"],
  uiSpecs: [
    "src/button-secondary.browser.spec.ts",
    "src/combobox.browser.spec.ts",
    "src/documentation.browser.spec.ts",
    "src/select.browser.spec.ts",
    "src/styles/surface.browser.spec.ts",
  ],
  docsSpecs: new Map([
    ["test/component-examples.browser.spec.ts", ["select"]],
    ["test/drawer-calendar.browser.spec.ts", ["drawer", "calendar"]],
    ["test/hydration.browser.spec.ts", ["toggle"]],
    ["test/navigation.browser.spec.ts", []],
  ]),
  visualModules: [],
};

const sources = new Map(
  Object.entries({
    [`${ui}/styles/popup.ts`]: "export const popup = {};",
    [`${ui}/button.tsx`]: "export {};",
    [`${ui}/card.tsx`]: 'import { Button } from "./button";',
    [`${ui}/select.tsx`]: 'import { popup } from "./styles/popup";',
    [`${ui}/combobox.tsx`]: 'import { Select } from "./select";',
    "docs/src/docs/_ui/Header.tsx": 'import { Button } from "@bolerish/ui/button";',
    [`${content}/components/select/Default.tsx`]: 'import { Select } from "@bolerish/ui/select";',
    [`${content}/components/combobox/Default.tsx`]:
      'import { Combobox } from "@bolerish/ui/combobox";',
    [`${content}/components/card/Default.tsx`]: 'import { Card } from "@bolerish/ui/card";',
  }),
);
const impact = buildImpact(sources);

test("a module's own specs run with the cross-cutting ones, and no one else's", () => {
  assert.deepEqual(uiSpecsFor(new Set(["select"]), suites), [
    "src/documentation.browser.spec.ts",
    "src/select.browser.spec.ts",
    "src/styles/surface.browser.spec.ts",
  ]);
  // A spec named after a module with a suffix belongs to that module.
  assert.ok(
    uiSpecsFor(new Set(["button"]), suites).includes("src/button-secondary.browser.spec.ts"),
  );
  assert.ok(
    !uiSpecsFor(new Set(["card"]), suites).includes("src/button-secondary.browser.spec.ts"),
  );
});

test("specs are found in nested folders and linked to every fixture they open", () => {
  const root = mkdtempSync(join(tmpdir(), "bolerish-ci-suites-"));
  try {
    for (const [file, text] of Object.entries({
      [`${ui}/button.browser.spec.ts`]: 'page.goto("/?fixture=press");',
      [`${ui}/styles/surface.browser.spec.ts`]: 'page.goto("/?fixture=press");',
    })) {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      writeFileSync(join(root, file), text);
    }
    const found = readSuites(root);
    const specPaths = ["src/button.browser.spec.ts", "src/styles/surface.browser.spec.ts"];
    assert.deepEqual(found.uiSpecs, specPaths);
    const fixtureChange = scopeOf(["packages/ui/test/browser/fixtures/press.tsx"], impact, found);
    assert.deepEqual(fixtureChange.uiSpecs, specPaths);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("docs specs run when they open an affected page, and the component loop always runs", () => {
  assert.deepEqual(docsSpecsFor(new Set(["calendar"]), suites), [
    "test/component-examples.browser.spec.ts",
    "test/drawer-calendar.browser.spec.ts",
  ]);
  assert.deepEqual(docsSpecsFor(new Set(), suites), ["test/component-examples.browser.spec.ts"]);
});

test("a leaf UI change selects the specs, examples and pages of the modules built on it", () => {
  const scope = scopeOf([`${ui}/select.tsx`], impact, suites);
  assert.deepEqual(scope.routes, ["/docs/components/combobox", "/docs/components/select"]);
  assert.deepEqual(scope.uiSpecs, [
    "src/combobox.browser.spec.ts",
    "src/documentation.browser.spec.ts",
    "src/select.browser.spec.ts",
    "src/styles/surface.browser.spec.ts",
  ]);
  assert.deepEqual(scope.uiExamples, ["combobox", "select"]);
  assert.deepEqual(scope.components, ["combobox", "select"]);
  assert.deepEqual(scope.docsSpecs, ["test/component-examples.browser.spec.ts"]);
});

test("a change to the shared shell still bounds the UI specs but audits every page", () => {
  const scope = scopeOf([`${ui}/button.tsx`], impact, suites);
  assert.deepEqual(scope.routes, []);
  assert.equal(scope.docsSpecs, null);
  assert.deepEqual(scope.uiExamples, ["card"]);
  assert.ok(scope.uiSpecs?.includes("src/button-secondary.browser.spec.ts"));
  assert.ok(!scope.uiSpecs?.includes("src/select.browser.spec.ts"));
});

test("anything the graph cannot bound runs every browser spec", () => {
  for (const file of ["pnpm-lock.yaml", "packages/tokens/src/color.ts", `${ui}/unknown-new.tsx`]) {
    const scope = scopeOf([file], impact, suites);
    assert.equal(scope.uiSpecs, null, file);
    assert.equal(scope.docsSpecs, null, file);
  }
});

test("a changed browser spec runs by itself plus nothing else it does not need", () => {
  const scope = scopeOf([`${ui}/select.browser.spec.ts`], impact, suites);
  assert.equal(scope.ui, true);
  assert.deepEqual(scope.uiSpecs, ["src/select.browser.spec.ts"]);
  assert.equal(scope.docs, false);
  assert.deepEqual(scope.docsSpecs, []);
  const docsSpec = scopeOf(["docs/test/hydration.browser.spec.ts"], impact, suites);
  assert.deepEqual(docsSpec.docsSpecs, ["test/hydration.browser.spec.ts"]);
  assert.deepEqual(docsSpec.uiSpecs, []);
});

test("changing the verification workflows runs every spec", () => {
  const scope = scopeOf([".github/workflows/verify-docs.yml"], impact, suites);
  assert.equal(scope.uiSpecs, null);
  assert.equal(scope.docsSpecs, null);
  assert.equal(scope.components, null);
  assert.deepEqual(scope.routes, ["/"]);
});

test("a component example selects its own page and accessibility audit", () => {
  const scope = scopeOf([`${content}/components/select/Default.tsx`], impact, suites);
  assert.deepEqual(scope.routes, ["/docs/components/select"]);
  assert.deepEqual(scope.uiExamples, ["select"]);
  assert.deepEqual(scope.uiSpecs, ["src/documentation.browser.spec.ts"]);
});

test("without a graph or suites every browser spec runs", () => {
  const scope = scopeOf([`${ui}/select.tsx`]);
  assert.equal(scope.uiSpecs, null);
  assert.equal(scope.docsSpecs, null);
});

test("a full run splits each group into complete shards, and a narrowed run audits on one runner", () => {
  const all = docsMatrix([], null);
  // A shard missing from a group would leave its tests without a runner.
  for (const name of ["page audits", "other", "mobile webkit"]) {
    const shards = all.filter((group) => group.name.startsWith(name)).map(({ shard }) => shard);
    assert.ok(shards.length > 0);
    assert.deepEqual(
      shards,
      shards.map((_, index) => `${index + 1}/${shards.length}`),
    );
  }
  // The audits and the other tests share a project, so one pattern must separate them.
  const audits = all.filter((group) => group.static);
  const others = all.filter((group) => group.project === "chromium" && !group.static);
  assert.deepEqual(
    new Set(audits.map((group) => group.grep)),
    new Set(others.map((group) => group.invert)),
  );
  const narrowed = docsMatrix(["/docs/components/select"], ["test/hydration.browser.spec.ts"]);
  assert.deepEqual(
    narrowed.map((group) => group.name),
    ["page audits", "other", "mobile webkit"],
  );
  assert.equal(narrowed[1]?.files, "test/hydration.browser.spec.ts");
  assert.equal(narrowed[1]?.invert, narrowed[0]?.grep);
  assert.ok(narrowed.every((group) => !group.shard));
  // No spec needed: only the audits remain.
  assert.deepEqual(
    docsMatrix(["/"], []).map((group) => group.name),
    ["page audits"],
  );
});

test("the real repository partitions widths and specs the way the workflows run them", () => {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const real = readSuites(root);
  assert.ok(real.docsSpecs.has("test/component-examples.browser.spec.ts"));
  assert.deepEqual(real.docsSpecs.get("test/hydration.browser.spec.ts"), ["button", "toggle"]);
  const scope = scopeOf(["packages/ui/src/collapsible.tsx"], buildImpact(readSources(root)), real);
  assert.ok(scope.uiSpecs && scope.uiSpecs.length < real.uiSpecs.length);
  assert.ok(scope.uiSpecs.includes("src/documentation.browser.spec.ts"));
});

test("every visual spec names a UI module, and the real graph scopes the visual sheets", () => {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const real = readSuites(root);
  assert.ok(specs.length > 0);
  for (const { name } of specs) {
    // The scope maps a spec to its component by this file name.
    assert.ok(existsSync(join(root, `packages/ui/src/${name}.tsx`)), `src/${name}.tsx`);
    assert.ok(real.visualModules.includes(name), name);
  }
  const graph = buildImpact(readSources(root));
  const visual = (file: string) => scopeOf([file], graph, real).visual;
  // Button, Toggle and Switch import the shared focus ring.
  assert.equal(visual("packages/ui/src/styles/focus-ring.ts"), true);
  assert.equal(visual("packages/ui/src/theme.ts"), true);
});
