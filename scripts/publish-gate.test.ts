import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { COMPLETE_STEP, verification } from "./publish-gate.ts";

type State = {
  own?: { conclusion?: string; status?: string; complete?: boolean };
  pull?: { conclusion?: string; complete?: boolean; tree?: string; mergedAs?: string };
};

/** A commit "merged" on main, made from pull request head "head". */
function publishes({ own, pull }: State) {
  const run = (id: number, event: string, options: { conclusion?: string; status?: string }) => ({
    id,
    event,
    status: options.status ?? "completed",
    conclusion: options.status ? null : (options.conclusion ?? "success"),
  });
  const jobs = (complete = true) => ({
    jobs: [{ steps: [{ name: COMPLETE_STEP, conclusion: complete ? "success" : "skipped" }] }],
  });
  return verification("merged", (path) => {
    if (path.includes("head_sha=merged"))
      return { workflow_runs: own ? [run(1, "push", own)] : [] };
    if (path.includes("head_sha=head"))
      return { workflow_runs: pull ? [run(2, "pull_request", pull)] : [] };
    if (path.startsWith("actions/runs/1/")) return jobs(own?.complete);
    if (path.startsWith("actions/runs/2/")) return jobs(pull?.complete);
    if (path === "commits/merged/pulls")
      return [
        {
          number: 7,
          merged_at: "2026-01-01T00:00:00Z",
          merge_commit_sha: pull?.mergedAs ?? "merged",
          head: { sha: "head" },
        },
      ];
    if (path === "git/commits/merged") return { tree: { sha: "tree" } };
    if (path === "git/commits/head") return { tree: { sha: pull?.tree ?? "tree" } };
    throw new Error(`Unexpected request: ${path}`);
  }).ok;
}

test("a complete run on the commit itself is enough", () => {
  assert.equal(publishes({ own: {} }), true);
});

test("a complete pull request run with the same files does not wait for main", () => {
  assert.equal(publishes({ pull: {} }), true);
  assert.equal(publishes({ own: { status: "in_progress" }, pull: {} }), true);
});

test("a narrowed, different, unmerged or failed pull request run is not enough", () => {
  for (const pull of [
    { complete: false },
    { tree: "other" },
    { mergedAs: "another" },
    { conclusion: "failure" },
  ])
    assert.equal(publishes({ pull }), false, JSON.stringify(pull));
});

test("a run that skipped coverage does not count", () => {
  assert.equal(publishes({ own: { complete: false } }), false);
});

test("a failed run on the commit refuses even with a verified pull request", () => {
  assert.equal(publishes({ own: { conclusion: "failure" }, pull: {} }), false);
});

test("the Verify workflow records coverage under the name the gate reads", () => {
  const workflow = readFileSync(
    new URL("../.github/workflows/verify.yml", import.meta.url),
    "utf8",
  );
  assert.ok(workflow.includes(`- name: ${COMPLETE_STEP}\n`));
});
