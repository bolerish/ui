import assert from "node:assert/strict";
import test from "node:test";

import type { Scope } from "./ci-scope.ts";
import { commandsFor } from "./test-affected.ts";

const nothing: Scope = {
  ui: false,
  docs: false,
  lint: false,
  visual: false,
  routes: [],
  uiSpecs: [],
  uiExamples: [],
  docsSpecs: [],
  components: null,
};

test("a change with no browser impact runs nothing", () => {
  assert.deepEqual(commandsFor(nothing), []);
});

test("a narrowed UI change runs only its specs", () => {
  const specs = ["src/button.browser.spec.ts"];
  assert.deepEqual(commandsFor({ ...nothing, ui: true, uiSpecs: specs, uiExamples: ["button"] }), [
    {
      args: ["--filter", "@bolerish/ui", "test:browser", "--pass-with-no-tests", ...specs],
      env: { UI_EXAMPLES: '["button"]' },
    },
  ]);
});

test("an unbounded UI change runs the whole UI suite", () => {
  assert.deepEqual(commandsFor({ ...nothing, ui: true, uiSpecs: null }), [
    { args: ["--filter", "@bolerish/ui", "test:browser"], env: {} },
  ]);
});

test("docs changes build once, then audit only the affected routes", () => {
  const commands = commandsFor({
    ...nothing,
    docs: true,
    routes: ["/docs/components/button"],
    docsSpecs: [],
    components: ["button"],
  });
  assert.deepEqual(commands[0], { args: ["build:docs"], env: {} });
  assert.equal(commands.length, 2);
  assert.equal(commands[1].env.DOCS_RESPONSIVE_ROUTES, '["/docs/components/button"]');
  assert.equal(commands[1].env.DOCS_STATIC_SERVER, "1");
});
