/**
 * Runs only the browser tests a change can affect, with the rules pull requests use in CI:
 * `pnpm test:affected [--dry-run] [base]`. The change is everything since the merge base with `base`
 * (default `origin/main`), including uncommitted and untracked files. Visual sheets are CI only.
 */
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

import { buildImpact, readSources } from "./ci-impact.ts";
import { scopeOf, type Scope } from "./ci-scope.ts";
import { docsMatrix, readSuites } from "./ci-suites.ts";

export type Command = { args: string[]; env: Record<string, string> };

export function commandsFor(scope: Scope): Command[] {
  const commands: Command[] = [];
  const { uiSpecs, uiExamples, docsSpecs, components, routes } = scope;
  if (scope.ui && uiSpecs?.length !== 0) {
    commands.push({
      args: [
        "--filter",
        "@bolerish/ui",
        "test:browser",
        ...(uiSpecs ? ["--pass-with-no-tests", ...uiSpecs] : []),
      ],
      env: uiSpecs ? { UI_EXAMPLES: JSON.stringify(uiExamples) } : {},
    });
  }
  if (!scope.docs) return commands;
  commands.push({ args: ["build:docs"], env: {} });
  for (const group of docsMatrix(routes, docsSpecs)) {
    commands.push({
      args: [
        "--filter",
        "@bolerish/docs",
        "test:browser",
        "--project",
        group.project,
        ...(group.grep ? ["--grep", group.grep] : []),
        ...(group.invert ? ["--grep-invert", group.invert] : []),
        ...(group.shard ? ["--shard", group.shard] : []),
        ...(group.files ? ["--pass-with-no-tests", ...group.files.split(" ")] : []),
      ],
      env: {
        DOCS_RESPONSIVE_ROUTES: JSON.stringify(routes),
        DOCS_COMPONENT_PAGES: components ? JSON.stringify(components) : "",
        DOCS_STATIC_SERVER: group.static ?? "",
      },
    });
  }
  return commands;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const base = args.find((arg) => !arg.startsWith("--")) ?? "origin/main";
  const git = (...gitArgs: string[]) => execFileSync("git", gitArgs, { encoding: "utf8" });
  process.chdir(git("rev-parse", "--show-toplevel").trim());
  const mergeBase = git("merge-base", base, "HEAD").trim();
  const files = [
    ...git("diff", "--name-only", "--no-renames", "-z", mergeBase).split("\0"),
    ...git("ls-files", "--others", "--exclude-standard", "-z").split("\0"),
  ].filter(Boolean);
  const root = process.cwd();
  const commands = files.length
    ? commandsFor(scopeOf(files, buildImpact(readSources(root)), readSuites(root)))
    : [];
  if (!commands.length) console.log(`No browser tests are affected since ${base}.`);
  const failed: string[] = [];
  for (const { args: command, env } of commands) {
    const line = `pnpm ${command.join(" ")}`;
    console.log(`$ ${line}`);
    if (dryRun) continue;
    try {
      execFileSync("pnpm", command, { stdio: "inherit", env: { ...process.env, ...env } });
    } catch {
      failed.push(line);
      // The docs browser groups read the build output, so they cannot run without it.
      if (command[0] === "build:docs") break;
    }
  }
  if (failed.length) {
    console.error(`Failed:\n${failed.join("\n")}`);
    process.exitCode = 1;
  }
}
