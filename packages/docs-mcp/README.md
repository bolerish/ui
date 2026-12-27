# @bolerish/docs-mcp

Read-only MCP tools for bolerish components, APIs, original React examples,
tokens and Foundations. The server uses the official
[MCP TypeScript SDK](https://ts.sdk.modelcontextprotocol.io/v2/serving/stdio)
over stdio. It does not connect to Pen or Figma, generate application code,
or change consumer files.

## Install and register

Requires Node 22.13+ and npm, which usually comes with Node. Install the published
server once, then register the installed command with Codex. This works with any
package manager in your app and does not change your app's dependencies.

```sh
npm install --global @bolerish/docs-mcp@latest
codex mcp add bolerish-docs -- bolerish-docs-mcp
```

If npm reports an `EACCES` permission error, follow
[npm's guide to global install permissions](https://docs.npmjs.com/resolving-eacces-permissions-errors-when-installing-packages-globally).

For hosts that accept `mcpServers` JSON:

```json
{
  "mcpServers": {
    "bolerish-docs": {
      "command": "bolerish-docs-mcp"
    }
  }
}
```

Restart or reconnect the host, then check that `search_docs`, `get_doc` and
`check_css` are listed.

### If the host cannot find the command

Desktop apps can start without your shell's `PATH`. In that case, register the
full paths of Node and the installed server. These commands print the Node path
and the global npm directory:

```sh
node -p process.execPath
npm root --global
```

Replace `<node path>` and `<npm root>` with the two results:

```sh
codex mcp add bolerish-docs -- "<node path>" "<npm root>/@bolerish/docs-mcp/dist/cli.js"
```

In `mcpServers` JSON, use the first path as `command` and the second as the only
item in `args`. In JSON on Windows, write each `\` as `\\`.

### Update

The installed server does not update itself, and its references are part of the
package. Run this command after you upgrade `@bolerish/ui`, or when you need newer
references. Then restart or reconnect the host.

```sh
npm install --global @bolerish/docs-mcp@latest
```

If you switch to another Node version, run the command again. If you registered
full paths, look them up and register them again too.

### Run without installing

These commands download and run the server without a global install. `npx` and
`yarn dlx` contact the npm registry at every start, and `pnpm dlx` and `bunx` do so
when their download is more than a day old. If the registry is unreachable at that
point, the server can take more than a minute to start or fail to start.

```sh
# npm
codex mcp add bolerish-docs -- npx --yes --package=@bolerish/docs-mcp bolerish-docs-mcp

# pnpm
codex mcp add bolerish-docs -- pnpm --package=@bolerish/docs-mcp dlx bolerish-docs-mcp

# yarn
codex mcp add bolerish-docs -- yarn dlx --package @bolerish/docs-mcp bolerish-docs-mcp

# bun
codex mcp add bolerish-docs -- bunx --package @bolerish/docs-mcp bolerish-docs-mcp
```

The Yarn command requires Yarn 2 or later. Bun's runner uses this CLI's Node
shebang. The package name and executable name differ, so each command selects the
package explicitly. For other MCP hosts, use the command and arguments after
`--` as the server configuration.

Runner references: [npm](https://docs.npmjs.com/cli/v11/commands/npx/),
[pnpm](https://pnpm.io/cli/dlx), [Yarn](https://yarnpkg.com/cli/dlx),
[Bun](https://bun.sh/docs/pm/bunx).

## Use the local build

Requires Node 22.13+ and this repository's pnpm installation. From the
repository root, use pnpm to install the workspace and build the CLI:

```sh
pnpm install
pnpm --filter @bolerish/docs-mcp build
```

Register the built CLI with your MCP host. For Codex, replace the path with
your absolute checkout path:

```sh
codex mcp add bolerish-docs -- node /absolute/path/to/bolerish-ui/packages/docs-mcp/dist/cli.js
```

For hosts that accept `mcpServers` JSON:

```json
{
  "mcpServers": {
    "bolerish-docs": {
      "command": "node",
      "args": ["/absolute/path/to/bolerish-ui/packages/docs-mcp/dist/cli.js"]
    }
  }
}
```

Restart or reconnect the host after registration. Ask it, for example:

> Use bolerish to build an account form. Read the installation and spacing
> guidelines, check Input and Button APIs, then find a matching example.

The local build follows this checkout. Publishing and host registration are
separate actions.

## Agent workflow

Read `get_doc({id: "guides/agent-workflow"})` first. Search for the related
Foundation, exact component API and real example before writing UI. Prefer
supported props and tokens; justify necessary local styles at their actual scope.
Before completing CSS edits, pass full relevant blocks to `check_css`, review
both diagnostics and unreviewed areas, then run the consuming app's checks.
The tool is available to agents; availability does not guarantee they call it.

## Tools

- `search_docs`: search the complete reference text. `query` defaults to an
  empty string to list documents. Optional `section` filters `components`,
  `foundations`, `guides`, `api`, `tokens` or `examples`. `limit` is 1–50,
  default 20. `offset` defaults to 0. The response includes total matches,
  document IDs and `nextOffset`; pass it as `offset` to read the next page.
  A null `nextOffset` marks the end.
- `get_doc`: read the full reference using an exact ID from `search_docs`,
  such as `components/button`, `foundations/spacing`, `tokens/semantic` or
  `examples/button/Default`. Unknown IDs remain tool errors and include up to
  five `suggestions` with `id`, `title` and `section`. The server searches the
  supplied ID first, then its final slash-separated segment if no matches exist.
  No matches or an empty final segment returns an empty list. Retry with an exact
  suggested ID; the server does not select a document automatically.

- `check_css`: accepts `{css: string}` (1–100000 characters). Parses supplied CSS
  without loading imports or touching files. Returns located color, typography,
  spacing and radius diagnostics from `@bolerish/ui-lint`, coverage and explicit limitations.
  `limit` is 1–200 (default 50); `offset` starts at 0. Diagnostics and unreviewed
  entries share a source-ordered page. Repeat with `nextOffset` until null.
  `diagnosticsTotal` and `coverage.unreviewedTotal` count the complete submission;
  `coverage.complete` is computed across it, not just the current page.
  It never modifies source or chooses semantic roles. Syntax/input failures return
  tool errors, not an empty successful check. Layout properties are outside scope;
  custom properties, unresolved values, descriptors, at-rules and token-bearing
  shorthands may be unreviewed. `coverage.complete` describes supported static
  declarations only. Zero findings does not certify DS use, contrast or behavior.

All tools identify the bundled UI, tokens and lint versions. References are
English. Search matches all whitespace-separated terms without case sensitivity;
it is a text search, not semantic search or translation.

## Focused retrieval and bundle identity

Search results include `matchReasons` and `relatedExamples` IDs. A small explicit
set of English and Korean task phrases connects components and relevant
Foundations; this is not general translation. Registered phrases require token
boundaries and normalize whitespace. Multiple phrases intersect their allowed
documents, and all remaining query terms must still match. Internal ranking is
not returned.

`get_doc({id, view: "outline"})` returns heading IDs. Pass an exact returned ID
as `heading` to select original source from that heading through its children,
ending before the next equal or higher heading. Default `view: "full"` preserves
the complete original. Unknown document or heading IDs and combining outline
with heading return errors.

Responses include `bundle`: `schemaVersion` describes the metadata schema,
`contentHash` identifies the bundled document content, `documentCount` counts
bundled documents, and `tools` lists registered tools. This identifies content;
it does not verify all code, installed consumer versions, deployment or a live
connection.

## Source and freshness

The build regenerates the existing canonical Markdown and search catalog with
`docs/scripts/build-guidelines.ts`. It then bundles those references, token and
shared type sources, and the actual colocated `.tsx` example files into
`dist/documents.json`. Examples are not reconstructed from MDX or metadata.

The installed server needs no checkout or network connection at runtime.
Rebuild after changing source documentation, examples, tokens or package versions.
The snapshot follows this checkout; verify the consumer's installed declarations
before selecting props. It does not automatically follow newer npm releases;
see [Update](#update).

## Development

```sh
pnpm --filter @bolerish/docs-mcp typecheck
pnpm test:mcp
pnpm release:status
pnpm pack:check
```

Tests launch the compiled CLI over stdio from outside the checkout, read real
references and example sources, and exercise validation and failed lookups.
Tests and TypeScript sources are excluded from the published artifact.
This package is versioned independently through Changesets.
