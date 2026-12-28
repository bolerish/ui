import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { buildImpact } from "./ci-impact.ts";
import { browserScope, changesVersion, scopeOf } from "./ci-scope.ts";
import type { Suites } from "./ci-suites.ts";

test("docs and lint changes omit only UI browsers; shared and unknown changes run both", () => {
  for (const [file, lint] of [
    ["docs/src/page.mdx", false],
    ["packages/ui-lint/src/index.ts", true],
    ["packages/docs-mcp/src/index.ts", false],
  ] as const) {
    assert.deepEqual(browserScope([file]), { ui: false, docs: true, lint, routes: [] });
  }
  for (const [file, lint] of [
    ["packages/ui/src/button.tsx", false],
    ["docs/src/docs/_content/components/button/Default.tsx", false],
    ["docs/public/fonts/example.woff2", false],
    ["packages/tokens/src/color.ts", false],
    ["pnpm-lock.yaml", true],
    [".github/workflows/verify.yml", true],
    ["new-package/index.ts", true],
  ] as const) {
    assert.deepEqual(browserScope(["docs/src/page.mdx", file]), {
      ui: true,
      docs: true,
      lint,
      routes: [],
    });
  }
});

test("lint engine checks run for the lint package and root inputs, not other workspace packages", () => {
  for (const file of [
    "packages/ui-lint/package.json",
    ".oxlintrc.json",
    "package.json",
    "pnpm-workspace.yaml",
    "tsconfig.json",
    ".github/actions/setup/action.yml",
    "scripts/ci-scope.ts",
  ])
    assert.equal(browserScope([file]).lint, true, file);
  for (const file of [
    "packages/ui/src/button.tsx",
    "packages/tokens/src/color.ts",
    "packages/docs-mcp/src/index.ts",
    "apps/preview/src/main.tsx",
    "docs/src/shared/theme.ts",
    "README.md",
    "skills/ui-doctor/SKILL.md",
    ".oxfmtrc.json",
  ])
    assert.equal(browserScope([file]).lint, false, file);
});

test("repository guidance alone needs no browser jobs and cannot hide other changes", () => {
  const guidance = [
    "README.md",
    "docs/README.md",
    "skills/ui-doctor/SKILL.md",
    "skills/ui-doctor/references/source-map.md",
    "skills/ui-doctor/references/forward-tests.md",
  ];
  assert.deepEqual(browserScope(guidance), { ui: false, docs: false, lint: false, routes: [] });
  assert.deepEqual(
    browserScope([...guidance, "docs/src/docs/_content/components/button/docs.mdx"]),
    {
      ui: false,
      docs: true,
      lint: false,
      routes: ["/docs/components/button"],
    },
  );
  for (const [file, lint] of [
    ["packages/ui/src/button.tsx", false],
    ["skills/check.ts", true],
    ["new-file.md", true],
    [".github/workflows/verify.yml", true],
  ] as const) {
    assert.deepEqual(browserScope([...guidance, file]), { ui: true, docs: true, lint, routes: [] });
  }
});

test("CLI compares the PR branch with its merge base and includes deleted rename sources", () => {
  const cwd = mkdtempSync(join(tmpdir(), "bolerish-ci-scope-"));
  const git = (...args: string[]) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
  const script = fileURLToPath(new URL("./ci-scope.ts", import.meta.url));
  const runAll = (env: NodeJS.ProcessEnv) =>
    execFileSync(process.execPath, ["--experimental-strip-types", script], {
      cwd,
      env: { ...process.env, ...env },
      encoding: "utf8",
    });
  // The job selection outputs have their own test. These cases cover the change flags.
  const run = (env: NodeJS.ProcessEnv) =>
    runAll(env)
      .split("\n")
      .filter((line) => !/^(?:ui_specs|ui_examples|components|docs_matrix)=/.test(line))
      .join("\n");
  try {
    git("init", "-q");
    git("config", "user.email", "test@example.com");
    git("config", "user.name", "Test");
    mkdirSync(join(cwd, "docs"));
    mkdirSync(join(cwd, "packages/ui"), { recursive: true });
    writeFileSync(join(cwd, "packages/ui/example.ts"), "export {};\n");
    git("add", ".");
    git("commit", "-qm", "base");
    const base = git("rev-parse", "HEAD");
    mkdirSync(join(cwd, "docs/src/docs/_content/components/button"), { recursive: true });
    writeFileSync(join(cwd, "docs/src/docs/_content/components/button/docs.mdx"), "docs\n");
    git("add", ".");
    git("commit", "-qm", "docs");
    const head = git("rev-parse", "HEAD");
    git("checkout", "-q", "--detach", base);
    writeFileSync(join(cwd, "shared.config.json"), "{}\n");
    git("add", ".");
    git("commit", "-qm", "advance target branch");
    const advancedBase = git("rev-parse", "HEAD");
    git("checkout", "-q", "--detach", head);
    const env = { EVENT_NAME: "pull_request", BASE_SHA: advancedBase, HEAD_SHA: "HEAD" };
    assert.equal(
      run(env),
      'format_only=false\ncomplete=false\nui=false\ndocs=true\nlint=false\nvisual=false\nroutes=["/docs/components/button"]\n',
    );
    assert.equal(
      run({ EVENT_NAME: "push", BASE_SHA: advancedBase, HEAD_SHA: head }),
      "format_only=false\ncomplete=true\nui=true\ndocs=true\nlint=true\nvisual=true\nroutes=[]\n",
    );
    git("mv", "packages/ui/example.ts", "docs/example.md");
    git("commit", "-qm", "move UI source into docs");
    assert.equal(
      run(env),
      "format_only=false\ncomplete=false\nui=true\ndocs=true\nlint=false\nvisual=true\nroutes=[]\n",
    );
    assert.equal(
      run({ EVENT_NAME: "push", BASE_SHA: base, HEAD_SHA: head }),
      'format_only=false\ncomplete=true\nui=false\ndocs=true\nlint=false\nvisual=false\nroutes=["/docs/components/button"]\n',
    );
    writeFileSync(join(cwd, ".oxfmtrc.json"), "{}\n");
    git("add", ".");
    git("commit", "-qm", "format config");
    const formatHead = git("rev-parse", "HEAD");
    const formatBase = git("rev-parse", "HEAD^");
    for (const event of ["push", "pull_request"]) {
      assert.equal(
        run({ EVENT_NAME: event, BASE_SHA: formatBase, HEAD_SHA: formatHead }),
        "format_only=true\ncomplete=false\nui=false\ndocs=false\nlint=false\nvisual=false\nroutes=[]\n",
      );
    }
    assert.equal(
      run({ EVENT_NAME: "push", BASE_SHA: base, HEAD_SHA: formatHead }),
      "format_only=false\ncomplete=true\nui=true\ndocs=true\nlint=false\nvisual=true\nroutes=[]\n",
    );
    assert.equal(
      run({ EVENT_NAME: "push", BASE_SHA: "0".repeat(40), HEAD_SHA: formatHead }),
      "format_only=false\ncomplete=true\nui=true\ndocs=true\nlint=true\nvisual=true\nroutes=[]\n",
    );
    assert.equal(
      run({ EVENT_NAME: "push" }),
      "format_only=false\ncomplete=true\nui=true\ndocs=true\nlint=true\nvisual=true\nroutes=[]\n",
    );
    assert.equal(
      run({ EVENT_NAME: "merge_group" }),
      "format_only=false\ncomplete=true\nui=true\ndocs=true\nlint=true\nvisual=true\nroutes=[]\n",
    );
    assert.equal(
      run({ EVENT_NAME: "workflow_dispatch" }),
      "format_only=false\ncomplete=true\nui=true\ndocs=true\nlint=true\nvisual=true\nroutes=[]\n",
    );
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("CLI runs the full checks for a pull request that sets a package version", () => {
  const cwd = mkdtempSync(join(tmpdir(), "bolerish-ci-scope-"));
  const git = (...args: string[]) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
  const script = fileURLToPath(new URL("./ci-scope.ts", import.meta.url));
  const commit = (file: string, manifest: object) => {
    mkdirSync(join(cwd, file, ".."), { recursive: true });
    writeFileSync(join(cwd, file), JSON.stringify(manifest));
    git("add", ".");
    git("commit", "-qm", file);
    return git("rev-parse", "HEAD");
  };
  try {
    git("init", "-q");
    git("config", "user.email", "test@example.com");
    git("config", "user.name", "Test");
    const manifest = "packages/ui/package.json";
    const forkPoint = commit(manifest, { version: "1.0.0" });
    // The target branch moves past the fork point, so only the merge base shows what the PR did.
    const target = commit(manifest, { version: "1.1.0", description: "released" });
    const isComplete = (file: string, content: object) => {
      git("checkout", "-q", "--detach", forkPoint);
      // A release pull request also changes files that are not manifests.
      writeFileSync(join(cwd, "notes.md"), "notes\n");
      const head = commit(file, content);
      const env = { EVENT_NAME: "pull_request", BASE_SHA: target, HEAD_SHA: head };
      const output = execFileSync(process.execPath, ["--experimental-strip-types", script], {
        cwd,
        env: { ...process.env, ...env },
        encoding: "utf8",
      });
      return output.split("\n").includes("complete=true");
    };
    assert.equal(isComplete(manifest, { version: "1.1.0" }), true);
    assert.equal(isComplete(manifest, { version: "1.0.0", private: true }), false);
    assert.equal(isComplete("packages/added/package.json", { version: "0.1.0" }), true);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("document-only changes select their routes; shared changes override route selection", () => {
  const files = [
    "docs/src/docs/_content/components/button/docs.mdx",
    "docs/src/docs/_content/guides/installation.mdx",
    "docs/src/docs/_content/components/button/docs.mdx",
    "docs/src/docs/_content/foundations/color/docs.mdx",
    "docs/src/docs/_content/api/gradient/docs.mdx",
  ];
  assert.deepEqual(browserScope(files), {
    ui: false,
    docs: true,
    lint: false,
    routes: [
      "/docs/api/gradient",
      "/docs/components/button",
      "/docs/foundations/color",
      "/docs/installation",
    ],
  });
  for (const file of [
    "docs/src/shared/theme.ts",
    "packages/tokens/src/color.ts",
    "docs/src/docs/_content/foundations/color/guidelines.md",
    "unknown.ts",
  ]) {
    assert.deepEqual(browserScope([...files, file]).routes, []);
  }
});

const ui = "packages/ui/src";
// Button has a visual spec. Badge and Card do not. Both Button and Badge use the focus ring.
const visualImpact = buildImpact(
  new Map(
    Object.entries({
      [`${ui}/styles/focus-ring.ts`]: "export const focusRing = {};",
      [`${ui}/styles/press.ts`]: "export const press = {};",
      [`${ui}/button.tsx`]:
        'import { focusRing } from "./styles/focus-ring";\nimport "./styles/press";',
      [`${ui}/badge.tsx`]: 'import { focusRing } from "./styles/focus-ring";',
      [`${ui}/card.tsx`]: 'import { Badge } from "./badge";',
      [`${ui}/theme.ts`]: "export const themeClassNames = {};",
      [`${ui}/index.ts`]: 'export * from "./button";\nexport * from "./badge";',
      "docs/src/docs/_content/components/button/Default.tsx":
        'import { Button } from "@bolerish/ui/button";',
    }),
  ),
);
const visualSuites: Suites = {
  uiModules: ["badge", "button", "card", "index", "theme"],
  uiSpecs: [],
  docsSpecs: new Map(),
  visualModules: ["button", "theme"],
};
const visual = (...files: string[]) => scopeOf(files, visualImpact, visualSuites).visual;

test("a change that can repaint a visual sheet selects the visual check", () => {
  for (const file of [
    `${ui}/button.tsx`,
    // Imported only by a component with a sheet.
    `${ui}/styles/press.ts`,
    // Shared with a component that has a sheet.
    `${ui}/styles/focus-ring.ts`,
    // Applied by the harness behind every sheet.
    `${ui}/theme.ts`,
    "packages/tokens/src/color.ts",
    "packages/ui/test/visual/specs.ts",
    "packages/ui/test/visual/__snapshots__/button-layout.png",
    "packages/ui/playwright.visual.config.ts",
    "packages/ui/test/browser/main.tsx",
    "packages/ui/test/browser/index.html",
    "packages/ui/test/browser/theme.stylex.ts",
    "packages/ui/package.json",
    "docs/public/fonts/fonts.css",
    "pnpm-lock.yaml",
    "package.json",
    ".github/actions/setup/action.yml",
    ".github/workflows/verify.yml",
    ".github/workflows/verify-ui-visual.yml",
    // Not in the graph, so it cannot be bounded.
    `${ui}/styles/global.css`,
    `${ui}/new-component.tsx`,
    "new-package/index.ts",
  ])
    assert.equal(visual(file), true, file);
});

test("a change no visual sheet can show skips the visual check", () => {
  for (const file of [
    `${ui}/badge.tsx`,
    `${ui}/card.tsx`,
    // Sheets import each component module directly, not the package entry.
    `${ui}/index.ts`,
    `${ui}/button.test.ts`,
    `${ui}/button-destructive.browser.spec.ts`,
    "docs/src/docs/_content/components/button/docs.mdx",
    "docs/src/docs/_content/components/button/Default.tsx",
    "docs/src/shared/theme.ts",
    "apps/preview/src/main.tsx",
    "packages/ui-lint/src/index.ts",
    "packages/ui/README.md",
    "packages/ui/test/visual/README.md",
    "README.md",
    "skills/ui-doctor/SKILL.md",
    ".changeset/quiet-gate.md",
    ".github/workflows/visual-baseline.yml",
    "scripts/ci-scope.ts",
  ])
    assert.equal(visual(file), false, file);
  // A file outside the sheets cannot hide one inside them.
  assert.equal(
    visual("docs/src/docs/_content/components/button/docs.mdx", `${ui}/button.tsx`),
    true,
  );
});

test("without a graph or suites the visual check runs for any shared change", () => {
  // Pushes to main keep the coarse rules.
  assert.equal(scopeOf([`${ui}/badge.tsx`]).visual, true);
  assert.equal(scopeOf([`${ui}/button-destructive.browser.spec.ts`]).visual, true);
  assert.equal(scopeOf(["docs/src/shared/theme.ts"]).visual, true);
  assert.equal(scopeOf([`${ui}/badge.tsx`], visualImpact).visual, true);
});

const harnessImpact = buildImpact(new Map());
const harnessSuites: Suites = {
  uiModules: [],
  uiSpecs: ["src/accordion.browser.spec.ts", "src/dialog.browser.spec.ts"],
  docsSpecs: new Map(),
  visualModules: [],
  fixtureSpecs: new Map([["accordion-width", ["src/accordion.browser.spec.ts"]]]),
};

test("a browser fixture runs the specs that open it and nothing else", () => {
  const scope = scopeOf(
    ["packages/ui/test/browser/fixtures/accordion-width.tsx"],
    harnessImpact,
    harnessSuites,
  );
  assert.equal(scope.ui, true);
  assert.equal(scope.docs, false);
  assert.equal(scope.visual, false);
  assert.deepEqual(scope.uiSpecs, ["src/accordion.browser.spec.ts"]);
});

test("the shared harness and unreferenced fixtures run every UI spec without docs", () => {
  for (const [file, visual] of [
    ["packages/ui/test/browser/main.tsx", true],
    ["packages/ui/test/browser/fixtures/unreferenced.tsx", false],
  ] as const) {
    const scope = scopeOf([file], harnessImpact, harnessSuites);
    assert.deepEqual(
      { ui: scope.ui, docs: scope.docs, visual: scope.visual, uiSpecs: scope.uiSpecs },
      { ui: true, docs: false, visual, uiSpecs: null },
      file,
    );
  }
});

test("only a changed package version turns narrowing off", () => {
  const manifest = (version: string, react: string) =>
    JSON.stringify({ version, peerDependencies: { react } });
  const check = (file: string, base: string | undefined, head: string | undefined) =>
    changesVersion(file, (side) => (side === "base" ? base : head));
  const file = "packages/ui/package.json";
  assert.equal(check(file, manifest("1.0.0", "^19"), manifest("1.0.1", "^19")), true);
  assert.equal(check(file, undefined, manifest("0.1.0", "^19")), true);
  assert.equal(check(file, manifest("1.0.0", "^19"), manifest("1.0.0", "^20")), false);
  assert.equal(check(file, manifest("1.0.0", "^19"), undefined), false);
  assert.equal(check("docs/package.json", '{"version":"1"}', '{"version":"2"}'), false);
});
