import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { browserScope } from "./ci-scope.ts";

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
      'format_only=false\nui=false\ndocs=true\nlint=false\nroutes=["/docs/components/button"]\n',
    );
    assert.equal(
      run({ EVENT_NAME: "push", BASE_SHA: advancedBase, HEAD_SHA: head }),
      "format_only=false\nui=true\ndocs=true\nlint=true\nroutes=[]\n",
    );
    git("mv", "packages/ui/example.ts", "docs/example.md");
    git("commit", "-qm", "move UI source into docs");
    assert.equal(run(env), "format_only=false\nui=true\ndocs=true\nlint=false\nroutes=[]\n");
    assert.equal(
      run({ EVENT_NAME: "push", BASE_SHA: base, HEAD_SHA: head }),
      'format_only=false\nui=false\ndocs=true\nlint=false\nroutes=["/docs/components/button"]\n',
    );
    writeFileSync(join(cwd, ".oxfmtrc.json"), "{}\n");
    git("add", ".");
    git("commit", "-qm", "format config");
    const formatHead = git("rev-parse", "HEAD");
    const formatBase = git("rev-parse", "HEAD^");
    for (const event of ["push", "pull_request"]) {
      assert.equal(
        run({ EVENT_NAME: event, BASE_SHA: formatBase, HEAD_SHA: formatHead }),
        "format_only=true\nui=false\ndocs=false\nlint=false\nroutes=[]\n",
      );
    }
    assert.equal(
      run({ EVENT_NAME: "push", BASE_SHA: base, HEAD_SHA: formatHead }),
      "format_only=false\nui=true\ndocs=true\nlint=false\nroutes=[]\n",
    );
    assert.equal(
      run({ EVENT_NAME: "push", BASE_SHA: "0".repeat(40), HEAD_SHA: formatHead }),
      "format_only=false\nui=true\ndocs=true\nlint=true\nroutes=[]\n",
    );
    assert.equal(
      run({ EVENT_NAME: "push" }),
      "format_only=false\nui=true\ndocs=true\nlint=true\nroutes=[]\n",
    );
    assert.equal(
      run({ EVENT_NAME: "merge_group" }),
      "format_only=false\nui=true\ndocs=true\nlint=true\nroutes=[]\n",
    );
    assert.equal(
      run({ EVENT_NAME: "workflow_dispatch" }),
      "format_only=false\nui=true\ndocs=true\nlint=true\nroutes=[]\n",
    );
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
