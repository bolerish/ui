import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

import { isNewComponent } from "./component-releases.ts";
import { searchDocuments, searchText, type SearchDocument } from "./search.ts";

test("search finds body text, combines terms and shows a nearby excerpt", () => {
  const documents = [
    {
      section: "foundations",
      slug: "state",
      title: "State",
      text: `${"Introduction. ".repeat(30)}Keyboard focus remains visible. More guidance.`,
    },
  ];
  const results = searchDocuments(documents, " KEYBOARD state ");
  assert.equal(results.length, 1);
  const [result] = results;
  assert.equal(result.slug, "state");
  assert.match(result.description, /Keyboard focus/);
  assert.ok(result.description.startsWith("…"));
  assert.equal(searchDocuments(documents, "keyboard missing").length, 0);
  assert.equal(searchDocuments(documents, "").length, 1);
  assert.equal(
    searchText("# Title\n[Focus](./state) **visible**\n```tsx\nsecret code\n```"),
    "Title Focus visible",
  );
});

test("search excerpts omit Markdown separators and retain table content and hyphenated values", () => {
  const markdown = [
    "## Field",
    "| Value | Preview |",
    "| :--- | -----: |",
    "| false | Read-only |",
    "Value | Preview",
    ":---: | ---",
    "true | Enabled",
    "---",
    "Keep --docs-muted and aria-label.",
  ].join("\n");
  const text = searchText(markdown);
  assert.equal(
    text,
    "Field Value Preview false Read-only Value Preview true Enabled Keep --docs-muted and aria-label.",
  );
  assert.equal(
    searchDocuments([{ section: "components", slug: "field", title: "Field", text }], "field")[0]
      .description,
    text,
  );
});

test("#New filters release additions and combines with ordinary search terms", () => {
  const documents: SearchDocument[] = [
    {
      section: "components",
      slug: "snackbar",
      title: "Snackbar",
      text: "Compact notification feedback.",
      isNew: true,
    },
    {
      section: "components",
      slug: "button",
      title: "Button",
      text: "New action styles.",
      isNew: false,
    },
    { section: "guide", slug: "setup", title: "Setup", text: "New project setup." },
  ];
  assert.deepEqual(
    searchDocuments(documents, "  #NEW ").map((item) => item.slug),
    ["snackbar"],
  );
  assert.deepEqual(
    searchDocuments(documents, "notification #New").map((item) => item.slug),
    ["snackbar"],
  );
  assert.equal(searchDocuments(documents, "#New missing").length, 0);
  assert.equal(searchDocuments(documents, "#New button").length, 0);
  assert.equal(searchDocuments(documents, "#New #new").length, 1);
  assert.equal(searchDocuments(documents, "#newish").length, 0);
  assert.equal(searchDocuments(documents, "new").length, 2);
  assert.equal(searchDocuments(documents, "").length, 3);
  assert.match(searchDocuments(documents, "#New notification")[0].description, /notification/);
});

test("generated localized indexes cover all docs and search actual body content", async () => {
  const content = new URL("../../docs/_content/", import.meta.url);
  const expected = (await readdir(new URL("guides/", content)))
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => `guide/${file.slice(0, -4)}`);
  for (const section of ["components", "foundations", "api"]) {
    for (const entry of await readdir(new URL(`${section}/`, content), { withFileTypes: true })) {
      if (
        entry.isDirectory() &&
        (await readdir(new URL(`${section}/${entry.name}/`, content))).includes("docs.mdx")
      )
        expected.push(`${section}/${entry.name}`);
    }
  }
  for (const locale of ["en", "ko"]) {
    const index: SearchDocument[] = JSON.parse(
      await readFile(new URL(`../../../public/search.${locale}.json`, import.meta.url), "utf8"),
    );
    assert.deepEqual(
      index.map((item) => `${item.section}/${item.slug}`).sort(),
      [...expected].sort(),
    );
    assert.ok(index.every((item) => item.title && item.text));
    assert.ok(index.every((item) => !/-{3,}/.test(item.text)));
    const results = searchDocuments(index, locale === "en" ? "portal" : "포털");
    assert.ok(results.some((item) => item.slug === "theming"));
    assert.ok(searchDocuments(index, "Biome").some((item) => item.slug === "lint"));
    assert.ok(index.some((item) => item.slug === "item"));
    assert.ok(!index.some((item) => item.section === "api" && item.slug === "surface"));
    assert.ok(
      searchDocuments(index, "gradient").some(
        (item) => item.section === "api" && item.slug === "gradient",
      ),
    );
    assert.ok(!index.some((item) => item.slug === "content-row"));
    // A release can leave nothing new, so compare with the release metadata.
    assert.deepEqual(
      searchDocuments(index, "#New")
        .map((item) => `${item.section}/${item.slug}`)
        .sort(),
      expected
        .filter((path) => {
          const [section, slug] = path.split("/");
          return isNewComponent(section, slug);
        })
        .sort(),
    );
  }
});
