import assert from "node:assert/strict";
import test from "node:test";
import { SourceTextModule, SyntheticModule } from "node:vm";

import mdx from "@mdx-js/rollup";
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as jsxRuntime from "react/jsx-runtime";
import remarkGfm from "remark-gfm";

import { propCaptions } from "./prop-captions.ts";

test("value cells show the JSX attribute for the prop heading above the table", async () => {
  const html = await render(`
## Props

### variant

| Value     | Preview |
| --------- | ------- |
| \`outline\` | x       |

### disabled

| Value   | Preview |
| ------- | ------- |
| \`true\`  | x       |
| \`false\` | x       |

### ratio

| Value    | Preview |
| -------- | ------- |
| \`16 / 9\` | x       |
| \`[1, 1]\` | x       |
| \`null\`   | x       |

### modal

| Value        | Preview |
| ------------ | ------- |
| \`trap-focus\` | x       |
`);
  const values = [...html.matchAll(/<td><code>(.*?)<\/code><\/td>/g)].map(([, code]) =>
    code.replaceAll("&quot;", '"').replace("<wbr/>", ""),
  );
  assert.deepEqual(values, [
    'variant="outline"',
    "disabled",
    "disabled={false}",
    "ratio={16 / 9}",
    "ratio={[1, 1]}",
    "ratio={null}",
    'modal="trap-focus"',
  ]);
  assert.match(html, /<code>variant=<wbr\/>&quot;outline&quot;<\/code>/);
});

test("other tables keep their code values", async () => {
  const html = await render(`
### variant

| Prop      | Default |
| --------- | ------- |
| \`outline\` | x       |
`);
  assert.match(html, /<td><code>outline<\/code><\/td>/);
});

test("a value table without a prop heading stops the build", async () => {
  await assert.rejects(
    render("### size\n\n## Examples\n\n| Value | Preview |\n| --- | --- |\n| `a` | x |\n"),
    /Value \| Preview table without a prop heading/,
  );
});

async function render(source: string) {
  const compiled = await mdx({
    remarkPlugins: [remarkGfm],
    rehypePlugins: [propCaptions],
  }).transform(source, "/prop-captions-fixture.mdx");
  assert.ok(compiled);
  const module = new SourceTextModule(compiled.code);
  await module.link(
    async () =>
      new SyntheticModule(Object.keys(jsxRuntime), function () {
        for (const [name, value] of Object.entries(jsxRuntime)) this.setExport(name, value);
      }),
  );
  await module.evaluate();
  const Document = (module.namespace as { default: ComponentType }).default;
  return renderToStaticMarkup(createElement(Document));
}
