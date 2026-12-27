# Docs development

TanStack Start renders the known routes at build time. Production serves only
`dist/client` through Cloudflare Static Assets; there is no request-time React
server. A small Worker redirects HTTP and the production Workers alias to
`https://ui.bolerish.com`, preserving paths and query strings, then passes other
requests to the static asset binding. Local development hosts stay accessible.
Vite retains SSR for development.

## Commands

From the repository root:

```sh
pnpm dev:docs
pnpm build:docs
pnpm --filter @bolerish/docs preview
pnpm --filter @bolerish/docs run deploy
```

Development and preview use port 3000; stop one before starting the other.
Deployment requires Cloudflare authentication. For Workers Builds, use
`pnpm build:docs` followed by
`pnpm --filter @bolerish/docs exec wrangler deploy --config wrangler.jsonc`.

The site deploys by itself: the `Deploy documentation` workflow builds the exact `main` commit
and runs the same `wrangler deploy`. A merge whose files are identical to a pull request head that
passed `Verify` deploys at once. Any other push, or one whose fast deployment failed, deploys after
`Verify` succeeds on `main`.
It skips a commit when a newer one has landed on `main`, so a slow run cannot roll the site
back. It reads the `CLOUDFLARE_API_TOKEN` (a token that can edit Workers scripts) and
`CLOUDFLARE_ACCOUNT_ID` repository secrets. Run it from the Actions tab to redeploy the current
`main`. Publishing npm packages is separate and stays manual.

Keep static asset routing in `wrangler.jsonc` and prerendering in `vite.config.ts`.

## Source layout

```text
src/
  __root.tsx
  index.tsx
  page.tsx
  not-found.tsx
  layout.tsx
  _ui/HomeGallery.tsx
  _shared/
  ko/page.tsx
  docs/
    $guide/page.tsx
    $section/$slug/{-$locale}/page.tsx
    _ui/
    _shared/
    _content/
    _config/locales/
  preview/$example/page.tsx
  shared/
    lib/
    model/
    styles/
```

Routes use nested `page.tsx` files and TanStack's `__root.tsx`/`$param` conventions.
The root route adapter mounts `layout.tsx`; the layout owns the header, search, preferences and navigation. Auxiliary folders and `layout.tsx` are excluded from route discovery. Keep page-specific code
near its route; `shared` must not import app internals. Tests follow their owners.

`@/` maps to `docs/src/` in TypeScript and Vite. Use it across directories and
relative imports for adjacent files and Node-run tools/tests. Import UI through
`@bolerish/ui` public subpaths. The generated `src/routeTree.gen.ts` is committed;
rebuild after route changes.

## Edit documentation

Keep `docs.mdx` and its React examples together in
`src/docs/_content/components/{name}/`. Pass actual `?raw` source to
`ComponentPreview`. Use two static `LocaleContent` blocks per language for the
overview and usage text; shared previews stay outside them.

Package guides live in `_content/guides/`. Add their entry to `src/_shared/catalog.ts`.
Foundations use `guidelines.md` for English and `guidelines.kr.md` for Korean.
[Translation conventions](src/docs/_config/locales/README.md) cover
prose and token descriptions. Verify props against the package source.

Examples render inline. Use isolated previews only when shared global behavior
requires a separate document, such as Toast. Keep example imports, state and
composition runnable; avoid documentation-specific code in displayed examples.

## Runtime behavior

English uses `/` and `/docs/...`; Korean appends `/ko`. Unknown paths return
HTTP 404. `_redirects` handles old short paths; Storybook and locale query links
resolve in the browser. `src/not-found.tsx` owns the not-found view. Its explicit
route mapping preserves `/404` for prerendering `404.html`; other routes still
follow their folders. The 404 document has a working docs link and no hydration.

Browser settings persist in a cookie. Explicit URL values take precedence;
language follows the path. A head script applies color mode before React loads.
Home examples load as one group and retain content height in responsive columns.
The home loader and initial router hydration prepare the same component references.
Render the resolved gallery directly; wrapping it in another lazy/Suspense boundary
can replace prerendered content during startup. Other document entries do not
preload home examples. A failed preparation uses the existing route retry UI.
The gallery retains the original preparation error so initial hydration does not
replace a failed module download with a generic missing-preload error.

## Generated files and checks

The component introduction map in `src/shared/lib/component-releases.ts` owns
navigation `New` badges and the search index's `#New` filter. Add new public
component names with their introduction version. Badges apply only when that
version exactly matches the current UI package version, including the patch.
Changes to existing components do not receive a `New` badge.

Build/dev generates localized Markdown, search JSON, `llms.txt`, `llms-full.txt`,
`api/*.md`, `agent/SKILL.md`, robots and sitemap from the canonical docs/source.
`installation.md` comes from the root README. Generated files are not edited by
hand. `shared/lib/site.ts` defines canonical and sitemap origin.
The MDX build exports each language's document title and opening summary for
search metadata. Component, foundation and API titles identify the document type.

```sh
pnpm check
pnpm --filter @bolerish/docs test:agent
pnpm --filter @bolerish/docs test:static
pnpm --filter @bolerish/docs test:dev
pnpm --filter @bolerish/docs exec playwright install chromium webkit
pnpm build:docs
pnpm --filter @bolerish/docs test:browser
```

After starting the built preview, run `pnpm --filter @bolerish/docs test:runtime`.
Set `DOCS_URL` for another local port or deployment. The workspace Foundations
lint runs on docs TS/TSX with `pnpm --filter @bolerish/docs lint`; see the
[lint guide](https://ui.bolerish.com/docs/lint) for rules and exceptions.

Browser layout checks derive routes from the search index and visit every page
at 320, 390, 768, 1024 and 1440 CSS pixels in both languages: English in light mode and Korean in dark mode.
They check page/preview overflow, header controls, readable table headers and
code-copy separation. Focused mobile interactions also run in WebKit. CI saves
layout reports and failure screenshots; these checks do not replace physical
device or assistive-technology testing.

Browser tests use Playwright 1.63.0 because 1.64.1 has a
[Linux WebKit backdrop-filter regression](https://github.com/microsoft/playwright/issues/43426)
that stalls Liquid surfaces. Keep the docs and UI test versions aligned until a
stable release fixes the regression, including overlapping filtered elements.
