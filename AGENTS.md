# AGENTS.md

Project-specific guidance for AI coding agents.

## Changelog

Write user-facing package changes once in `.changeset/*.md`. Each entry should
cover one package and describe the resulting behavior, compatibility and any
required migration. Do not duplicate entries in the root `CHANGELOG.md`.

Changesets generates package `CHANGELOG.md` files during version preparation.
Commit the consumed changeset deletions with the generated logs, manifests and
lockfile. The root changelog only links to package logs and preserves historical
releases. Documentation-app-only changes do not require an npm package changeset.

## Package versions

Use Changesets for package changes. UI and tokens are a fixed release group;
the UI lint plugin is independent. Docs and the root workspace are private apps.
Run `pnpm release:status` to review the plan and `pnpm version:packages` to prepare
versions and the lockfile. Version preparation does not authorize publishing.
See `.changeset/README.md` for compatibility rules and the release procedure.

## UI composition

Before creating or changing screens, read
`docs/src/docs/_content/foundations/overview/guidelines.md` and the relevant topic's
`guidelines.md` in `docs/src/docs/_content/foundations/`. Use these rules for component choice,
semantic tokens, layout, states, accessible interactions, and interface copy.
Verify names and supported props against the component source; documentation
does not authorize inventing APIs. State any necessary exception.
Foundation `guidelines.md` files are English; Korean translations use `guidelines.kr.md`.

Documentation examples live beside each component's `docs.mdx` as ordinary
React files. Display their actual source with `?raw`; do not reconstruct code
from Storybook metadata or regular expressions.

## Agent UI workflow

Before changing UI, inspect the installed versions and existing composition, then
read the relevant Foundation, component API and original example. With the docs
MCP enabled, start at `get_doc({id: "guides/agent-workflow"})` and use
`search_docs` / `get_doc` to retrieve focused references. Without MCP, use the
canonical files in this checkout. Installed declarations override bundled snapshots.

Before completion, reread changed controls and styles for duplicated DS behavior
or token values. Submit changed CSS blocks to `check_css` when available; otherwise
review them manually and state that limitation. Review all diagnostics and
unreviewed areas. The checker does not establish variable provenance, semantic
roles, contrast, layout correctness or rendered behavior. ESLint/Oxlint does not
run CSS checks automatically. Run the consumer's applicable checks as well.

A general "Site exceptions" comment is not justification. For a necessary local
rule, identify the missing supported capability and keep the exception specific
to its component or declaration. Preserve legitimate app-owned composition.

## Tests

Keep tests beside the implementation they verify, including component tests
that exercise compiled output. Put shared styling checks beside shared styles,
package distribution/type contracts beside the package manifest, and whole-site
runtime checks in `docs/test/`. Release policy tests live beside
`.changeset/config.json`. Exclude colocated tests from production compilation
and published artifacts.

While iterating, run `pnpm test:affected` (add `--dry-run` to see the plan). It
runs only the browser specs and docs pages the change can affect, using the same
rules as pull requests in CI. Leave the full browser suites to CI unless the
change is to the test harness or CI scope itself.

Write expectations from the intended public behavior and run the code through its
real boundary. Do not copy implementation logic into tests or use source-text
matches as evidence that behavior works. Keep necessary file/export conventions
separate from runtime assertions.

When adding or changing tests for non-trivial logic, check whether targeted,
intentional defects are detected in an isolated copy or with a mutation tool.
Report detected, surviving, compile-invalid and unexecuted cases separately.
Investigate survivors for missing branches and boundary inputs; document equivalent
or non-behavioral mutations instead of chasing a 100% score. Passing tests and
mutation checks do not establish that the requirements themselves are correct.

Before `playwright install`, check that the browser cache is writable. If
`~/Library/Caches/ms-playwright` is not writable, the install waits about eight
minutes on its lock and then fails with `EACCES ... __dirlock`. In that case,
set `PLAYWRIGHT_BROWSERS_PATH` to one shared writable directory for every
worktree. Do not use `BROWSER_EXECUTABLE_PATH` to run an older cached Chromium.
