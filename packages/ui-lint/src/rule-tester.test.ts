import assert from "node:assert/strict";
import { describe, it, test } from "node:test";

import * as tsParser from "@typescript-eslint/parser";
import { RuleTester as ESLintRuleTester } from "eslint";
import { RuleTester as OxlintRuleTester } from "oxlint/plugins-dev";

import plugin from "../dist/index.js";
import { ruleCases, type ExpectedError } from "./rules.cases.ts";

type Engine = "ESLint" | "Oxlint";
type OxlintRule = Parameters<OxlintRuleTester["run"]>[1];

// Each engine records the cases whose assertions actually ran, so a runner that silently
// registers nothing (an API change, a skipped describe) fails the final check below.
const executed: Record<Engine, Set<string>> = { ESLint: new Set(), Oxlint: new Set() };

function attachNodeTest(tester: typeof ESLintRuleTester | typeof OxlintRuleTester, engine: Engine) {
  const path: string[] = [];
  tester.describe = (text: string, fn: () => void) =>
    describe(`${engine} ${text}`, () => {
      path.push(text);
      try {
        fn();
      } finally {
        path.pop();
      }
    });
  tester.it = (text: string, fn: () => void) => {
    const key = [...path, text].join(" > ");
    return it(text, () => {
      fn();
      executed[engine].add(key);
    });
  };
}

attachNodeTest(ESLintRuleTester, "ESLint");
attachNodeTest(OxlintRuleTester, "Oxlint");

const eslint = new ESLintRuleTester({
  languageOptions: { parser: tsParser, parserOptions: { ecmaFeatures: { jsx: true } } },
});
const oxlint = new OxlintRuleTester({
  languageOptions: { sourceType: "module", parserOptions: { lang: "tsx" } },
});

for (const [name, cases] of Object.entries(ruleCases)) {
  const rule = plugin.rules[name];
  assert.ok(rule, `${name} is a published rule`);
  const errors = (expected: readonly ExpectedError[], columnOffset: number) =>
    expected.map(({ messageId, data, line, column }) => ({
      messageId,
      data,
      line,
      column: column + columnOffset,
    }));
  eslint.run(name, rule, {
    valid: cases.valid.map(({ name, code }) => ({ name, code })),
    invalid: cases.invalid.map(({ name, code, errors: expected }) => ({
      name,
      code,
      errors: errors(expected, 0),
    })),
  });
  // The table uses ESLint's 1-based columns; Oxlint's RuleTester reports 0-based columns.
  oxlint.run(name, rule as unknown as OxlintRule, {
    valid: cases.valid.map(({ name, code }) => ({ name, code })),
    invalid: cases.invalid.map(({ name, code, errors: expected }) => ({
      name,
      code,
      errors: errors(expected, -1),
    })),
  });
}

test("the table covers every rule and each case ran in both engines", () => {
  assert.deepEqual(Object.keys(ruleCases).sort(), Object.keys(plugin.rules).sort());
  const expected: string[] = [];
  for (const [name, { valid, invalid }] of Object.entries(ruleCases)) {
    assert.ok(valid.length > 0 && invalid.length > 0, `${name} has valid and invalid cases`);
    expected.push(
      ...valid.map((entry) => `${name} > valid > ${entry.name}`),
      ...invalid.map((entry) => `${name} > invalid > ${entry.name}`),
    );
  }
  for (const engine of ["ESLint", "Oxlint"] as const)
    assert.deepEqual([...executed[engine]].sort(), expected.sort(), engine);
});
