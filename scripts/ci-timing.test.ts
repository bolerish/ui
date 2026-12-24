import assert from "node:assert/strict";
import test from "node:test";

import { summarize, type Run } from "./ci-timing.ts";

const at = (second: number) => new Date(second * 1000).toISOString();
const timed = (name: string, from: number, to: number) => ({
  name,
  startedAt: at(from),
  completedAt: at(to),
});

test("the wait spans parallel jobs while runner time adds them up", () => {
  const run: Run = {
    jobs: [
      {
        ...timed("checks", 0, 60),
        conclusion: "success",
        steps: [
          timed("Run ./.github/actions/setup", 0, 20),
          timed("Run pnpm build:docs", 20, 30),
          timed("Run pnpm test", 30, 60),
        ],
      },
      {
        ...timed("browser", 10, 100),
        conclusion: "success",
        steps: [timed("Initialize containers", 10, 40), timed("Run browser tests", 40, 100)],
      },
      { ...timed("docs", 0, 500), conclusion: "skipped", steps: [] },
    ],
  };
  const summary = summarize([run]);
  assert.equal(summary.wait, 100);
  assert.equal(summary.runner, 150);
  assert.deepEqual(summary.phases, [
    ["tests and checks", 90],
    ["runner and container", 30],
    ["checkout and install", 20],
    ["build", 10],
  ]);
  assert.deepEqual(summary.slowest, [
    ["browser", 90],
    ["checks", 60],
  ]);
});
