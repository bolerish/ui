import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";

import { isNewComponent } from "../src/shared/lib/component-releases.ts";
import { searchText, type SearchDocument } from "../src/shared/lib/search.ts";
import { siteOrigin } from "../src/shared/lib/site.ts";
import { guideMarkdown } from "./guide-markdown.ts";

const source = new URL("../src/docs/_content/foundations/", import.meta.url);
const output = new URL("../public/", import.meta.url);
const checking = process.argv.includes("--check");
if (!checking) await rm(new URL("llms-full.en.txt", output), { force: true });
async function emitFile(path: URL, content: string) {
  if (checking) {
    const actual = await readFile(path, "utf8");
    if (actual !== content) throw new Error(`Generated documentation is stale: ${path.pathname}`);
    return;
  }
  await writeFile(path, content);
}

async function readPage(directory: URL, suffix: string) {
  const page = await readFile(new URL("docs.mdx", directory), "utf8");
  const locale = suffix ? "en" : "ko";
  // shortcut: example cells use literal propExamples lookups or single-line tags; use an MDX parser for other expressions.
  const sections = page
    .split(`<LocaleContent locale="${locale}">\n`)
    .slice(1)
    .map((block) => {
      const end = block.indexOf("\n</LocaleContent>");
      if (end < 0) throw new Error(`Unclosed locale block: ${directory.pathname}`);
      const slug = directory.pathname.split("/").filter(Boolean).at(-1);
      return block
        .slice(0, end)
        .trim()
        .replace(/\{propExamples\["[^"]+"\]\["[^"]+"\]\}/g, `[Preview](/docs/components/${slug})`)
        .replace(
          /<Component(?:Preview|Example) name="([^"]+)"(?: source=\{\w+\})?[^>]*\/>/g,
          (_preview, name: string) => `[Preview](/preview/${name})`,
        );
    });
  if (!sections.length || !sections[0].startsWith("# "))
    throw new Error(`Expected component overview for ${locale}: ${directory.pathname}`);
  return { overview: sections[0], content: `${sections.join("\n\n")}\n` };
}

const order = JSON.parse(await readFile(new URL("order.json", source), "utf8"));
const components = new URL("../src/docs/_content/components/", import.meta.url);
const componentNames = (await readdir(components)).sort();
const apiSource = new URL("../src/docs/_content/api/", import.meta.url);
const apiNames = (await readdir(apiSource, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();
const guideSource = new URL("../src/docs/_content/guides/", import.meta.url);
const guides = (await readdir(guideSource)).filter((name) => name.endsWith(".mdx")).sort();
const guideOutput = new URL("guides/", output);
if (!checking) {
  await rm(guideOutput, { recursive: true, force: true });
  await mkdir(guideOutput, { recursive: true });
}
const guideLinks: string[] = [];
const englishGuides: string[] = [];
for (const file of guides) {
  const slug = file.slice(0, -4);
  const content = await readFile(new URL(file, guideSource), "utf8");
  for (const locale of ["en", "ko"] as const) {
    const markdown = guideMarkdown(content, locale, file);
    const name = `${slug}${locale === "en" ? ".en" : ""}.md`;
    await emitFile(new URL(name, guideOutput), markdown);
    if (locale === "en") {
      guideLinks.push(`- [${markdown.split("\n")[0].slice(2)}](./guides/${name})`);
      englishGuides.push(markdown);
    }
  }
}
const documentPaths = [
  ...guides.map((file) => `/docs/${file.slice(0, -4)}`),
  ...order.map(({ slug }: { slug: string }) => `/docs/foundations/${slug}`),
  ...componentNames.map((slug) => `/docs/components/${slug}`),
  ...apiNames.map((slug) => `/docs/api/${slug}`),
];
await emitFile(
  new URL("robots.txt", output),
  `User-agent: *\nAllow: /\nSitemap: ${siteOrigin}/sitemap.xml\n`,
);
await emitFile(
  new URL("sitemap.xml", output),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[
    "/",
    "/ko",
    ...documentPaths.flatMap((path) => [path, `${path}/ko`]),
  ]
    .map((path) => `  <url><loc>${siteOrigin}${path}</loc></url>`)
    .join("\n")}\n</urlset>\n`,
);
const links: string[] = [];
const apiOutput = new URL("api/", output);
if (!checking) await rm(apiOutput, { recursive: true, force: true });
if (!checking) await mkdir(apiOutput, { recursive: true });
const sourceLinks: string[] = [];
for (const [label, directory, names] of [
  [
    "tokens",
    new URL("../../packages/tokens/src/", import.meta.url),
    ["semantic.stylex.ts", "density.stylex.ts", "themes.stylex.ts"],
  ],
  [
    "shared-types",
    new URL("../../packages/ui/src/", import.meta.url),
    ["styles/control-layout.ts", "typography.ts", "theme.ts", "gradient.ts"],
  ],
] as const) {
  for (const name of names) {
    const content = await readFile(new URL(name, directory), "utf8");
    const fileName = `${label}-${name.split("/").at(-1)}.md`;
    await emitFile(
      new URL(fileName, apiOutput),
      `# ${name}\n\nGenerated from the current @bolerish/ui checkout. The installed package declarations take precedence.\n\n\`\`\`ts\n${content}\`\`\`\n`,
    );
    sourceLinks.push(`- [${label}: ${name}](./api/${fileName})`);
  }
}
const installation = await readFile(new URL("../../README.md", import.meta.url), "utf8");
await emitFile(new URL("installation.md", output), installation);
const catalog: string[] = [];
catalog.push(
  "- [p](../api/paragraph.en.md): Compatibility alias for Paragraph. Use Paragraph in new code.",
);

if (!checking) await rm(new URL("guidelines/", output), { recursive: true, force: true });
if (!checking) await mkdir(new URL("guidelines/", output), { recursive: true });
for (const locale of ["ko", "en"]) {
  const suffix = locale === "ko" ? "" : ".en";
  const entries = locale === "en" ? [...englishGuides] : [];
  const search: SearchDocument[] = [];
  for (const file of guides) {
    const content = guideMarkdown(
      await readFile(new URL(file, guideSource), "utf8"),
      locale as "en" | "ko",
      file,
    );
    search.push({
      section: "guide",
      slug: file.slice(0, -4),
      title: content.split("\n")[0].slice(2),
      text: searchText(content.replace(/^# .*\n/, "")),
    });
  }
  for (const { slug } of order) {
    const content = await readFile(
      new URL(`${slug}/guidelines${locale === "ko" ? ".kr" : ""}.md`, source),
      "utf8",
    );
    const title = content.split("\n")[0].slice(2);
    search.push({
      section: "foundations",
      slug,
      title,
      text: searchText(content.replace(/^# .*\n/, "")),
    });
    entries.push(content);
    if (locale === "en") links.push(`- [${title}](./guidelines/${slug}${suffix}.md)`);
    await emitFile(new URL(`guidelines/${slug}${suffix}.md`, output), content);
  }
  for (const slug of apiNames) {
    const content = await readFile(
      new URL(`${slug}/reference${locale === "ko" ? ".kr" : ""}.md`, apiSource),
      "utf8",
    );
    const title = content.split("\n")[0].slice(2);
    search.push({ section: "api", slug, title, text: searchText(content.replace(/^# .*\n/, "")) });
    entries.push(content);
    await emitFile(new URL(`${slug}${suffix}.md`, apiOutput), content);
    if (locale === "en") sourceLinks.push(`- [${title} API](./api/${slug}${suffix}.md)`);
  }
  for (const slug of componentNames) {
    const { overview, content } = await readPage(new URL(`${slug}/`, components), suffix);
    const title = overview.split("\n")[0].slice(2);
    search.push({
      section: "components",
      slug,
      title,
      isNew: isNewComponent("components", slug),
      text: searchText(content.replace(/^# .*\n/, "")),
    });
    // ToggleIcon has no page of its own; its declarations ship with the Toggle reference.
    const sourceNames = slug === "toggle" ? [slug, "toggle-icon"] : [slug];
    const componentSource = (
      await Promise.all(
        sourceNames.map((name) =>
          readFile(new URL(`../../packages/ui/src/${name}.tsx`, import.meta.url), "utf8"),
        ),
      )
    ).join("\n");
    const apiFile = `${slug}${suffix}.md`;
    const reference = `${content}\n## Installed API reference\n\nThis source is exported from the current checkout. Read the declarations in your installed package before using it.\n\n\`\`\`tsx\n${componentSource}\`\`\`\n`;
    await emitFile(new URL(apiFile, apiOutput), reference);
    if (locale === "en") sourceLinks.push(`- [${title} API](./api/${apiFile})`);
    if (locale === "en")
      catalog.push(
        `- [${slug}](../api/${apiFile}): ${
          overview
            .trim()
            .split("\n")
            .find((line, index) => index > 0 && line.trim()) ?? title
        }`,
      );
    if (slug === "toggle" && locale === "en")
      catalog.push(
        "- [toggle-icon](../api/toggle.en.md): ToggleIcon shows `icon` while a Toggle or ToggleGroupItem is off and `pressedIcon` while it is pressed; documented with Toggle.",
      );
    if (slug === "snackbar" && locale === "en")
      catalog.push(
        "- [status-pill](../api/snackbar.md): Deprecated compatibility name. Use Snackbar for new code; StatusPill preserves visible, inline placement and persistent display defaults.",
      );
    entries.push(content);
    if (locale === "en") links.push(`- [${title}](./guidelines/${slug}${suffix}.md)`);
    await emitFile(new URL(`guidelines/${slug}${suffix}.md`, output), content);
  }
  if (locale === "en") {
    const full = entries.join("\n\n---\n\n");
    await emitFile(new URL("llms-full.txt", output), full);
  }
  await emitFile(new URL(`search.${locale}.json`, output), JSON.stringify(search));
}
await emitFile(
  new URL("llms.txt", output),
  [
    "# @bolerish/ui",
    "",
    "> Read these rules before composing screens with @bolerish/ui. Verify component APIs against the installed source.",
    "",
    "## Package guides",
    ...guideLinks,
    "",
    "## Reference",
    "- [Installation and appearance defaults](./installation.md)",
    "- [Generated agent skill](./agent/SKILL.md)",
    "- [Complete guidelines](./llms-full.txt)",
    "- [LLM usage guide](./bolerish-for-llms.md)",
    "",
    "## Foundations and components",
    ...links,
    "",
    "## Exact API and token source",
    ...sourceLinks,
    "",
  ].join("\n"),
);
if (!checking) await mkdir(new URL("agent/", output), { recursive: true });
await emitFile(
  new URL("agent/SKILL.md", output),
  [
    "---",
    "name: bolerish",
    "description: Use installed @bolerish/ui React and StyleX components before building custom UI. Read local source contracts and generated references for controls, spacing, density, fonts and motion.",
    "---",
    "",
    "# @bolerish/ui",
    "",
    "Generated from canonical component documentation. Do not edit this file by hand.",
    "",
    "## Before editing UI",
    "",
    "1. Inspect the consumer's installed UI/tokens versions and existing layout. Bundled references are a snapshot; installed declarations take precedence. Do not invent props or assume another library's variants.",
    "2. With MCP enabled, read get_doc({id: 'guides/agent-workflow'}), search_docs for the task, then get_doc for the related Foundation, component API and original example (examples/<component>/<name>). Use get_doc outline to discover heading IDs before selecting an original section. Check bundle contentHash and documentCount to identify the bundled content, without inferring installed-version or connection compatibility. Read only relevant references; use search pagination when needed. Without MCP, follow the English references linked here and inspect installed source.",
    "3. Before choosing controls, decide which choices apply immediately and which are submitted later, and which pending, failure, empty, invalid and disabled states the flow needs. Prefer supported component props, then semantic tokens. Preserve the existing page structure and app-owned domain behavior. Read [spacing](../guidelines/spacing.en.md) and [state](../guidelines/state.en.md). The [MCP guide](../guides/mcp.en.md) describes registration; do not register tools or install global skills without authorization.",
    "4. Load @bolerish/ui/global.css once; data-bolerish-theme=light or dark on html selects precompiled themes. Basic consumption needs no StyleX compiler. Use the [installation guide](../installation.md) for optional StyleX extensions. Preserve use client boundaries and end-user font, density and motion preferences.",
    "",
    "## Before completion",
    "",
    "1. Reread changed UI and styles. Replace duplicated controls, color palettes, spacing and state treatments with supported APIs or tokens. A broad Site exceptions comment does not justify individual declarations; identify the missing supported capability and the smallest necessary scope for an exception.",
    "2. If CSS changed and MCP is available, submit the full relevant CSS blocks to check_css. Follow nextOffset until null and review diagnostics and every unreviewed declaration. Variables, custom properties, functions and shorthands are not proven token use. Empty results and coverage.complete are not interface correctness or accessibility verdicts. Without the tool, inspect these areas manually and report that limitation.",
    "3. Run the consuming app's applicable type, lint, build and interaction checks. The [lint guide](../guides/lint.en.md) covers token diagnostics and limits. CSS checks do not execute in ESLint/Oxlint automatically. Preserve focus, keyboard, invalid and disabled behavior; measure contrast and verify real states where relevant.",
    "4. Report the actual checks, unresolved diagnostics, narrow exceptions and unverified areas. Do not claim agent adherence or runtime correctness from finding a reference, installing a tool, or passing static checks alone.",
    "",
    "## APIs",
    "",
    ...apiNames.map((slug) => `- [${slug}](../api/${slug}.en.md)`),
    "",
    "## Components",
    "",
    ...catalog,
    "",
  ].join("\n"),
);
await emitFile(
  new URL("bolerish-for-llms.md", output),
  `# @bolerish/ui usage guide for coding agents\n\nGenerated from canonical English documentation and current source.\n\nRead the [agent workflow](./agent/SKILL.md), [installation guide](./installation.md) and [complete guidelines](./llms-full.txt). Check the installed source before using any props; the package ships compiled components and CSS, with data-bolerish-theme=light or dark on html selecting the built-in theme. Runtime user preferences take precedence over app defaults.\n\nUse the [spacing roles](./guidelines/spacing.en.md) and exact component API references linked from [the index](./llms.txt). Preserve keyboard access, focus and disabled boundaries. Respect OS reduced motion unless the end user explicitly selects on.\n`,
);
console.log(
  checking
    ? "Generated @bolerish/ui documentation is current."
    : "Exported localized user guidelines and canonical English agent references.",
);
