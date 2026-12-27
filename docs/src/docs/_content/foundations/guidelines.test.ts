import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("foundation pages show Korean guidelines in Korean and English guidelines in English", async () => {
  const source = new URL("./", import.meta.url);
  const order = JSON.parse(await readFile(new URL("order.json", source), "utf8"));
  for (const { slug } of order) {
    const directory = new URL(`${slug}/`, source);
    const korean = await readFile(new URL("guidelines.kr.md", directory), "utf8");
    assert.match(korean, /[가-힣]/, slug);
    const mdx = await readFile(new URL("docs.mdx", directory), "utf8");
    assert.match(mdx, /import english from "\.\/guidelines\.md\?raw"/);
    assert.match(mdx, /import guidelines from "\.\/guidelines\.kr\.md\?raw"/);
  }
});
