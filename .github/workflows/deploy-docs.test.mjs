import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const workflow = readFileSync(new URL("./deploy-docs.yml", import.meta.url), "utf8");
const script = workflow
  .split("          script: |\n")[1]
  .split("\n      - uses:")[0]
  .split("\n")
  .map((line) => line.slice(12))
  .join("\n");
const run = new (Object.getPrototypeOf(async function () {}).constructor)(
  "context",
  "github",
  "core",
  "process",
  script,
);

/** Runs the decision for commit "merged" and returns whether it deploys. */
async function deploys(
  eventName,
  {
    main = "merged",
    mergeCommit = "merged",
    mergedAt = "2026-01-01T00:00:00Z",
    headTree = "tree",
    verifyRuns = ["success"],
    liveCheck,
  } = {},
) {
  const outputs = {};
  const trees = { merged: "tree", head: headTree };
  const pull = {
    number: 1,
    merged_at: mergedAt,
    merge_commit_sha: mergeCommit,
    head: { sha: "head" },
  };
  await run(
    { eventName, repo: { owner: "bolerish", repo: "ui" } },
    {
      rest: {
        repos: {
          getCommit: async () => ({ data: { sha: main } }),
          listPullRequestsAssociatedWithCommit: async () => ({ data: [pull] }),
        },
        git: {
          getCommit: async ({ commit_sha }) => ({ data: { tree: { sha: trees[commit_sha] } } }),
        },
        actions: {
          listWorkflowRuns: async ({ workflow_id, event, head_sha }) => {
            if (workflow_id === "verify.yml") {
              assert.deepEqual([event, head_sha], ["pull_request", "head"]);
              return { data: { workflow_runs: verifyRuns.map((conclusion) => ({ conclusion })) } };
            }
            assert.deepEqual([workflow_id, event, head_sha], ["deploy-docs.yml", "push", "merged"]);
            return { data: { workflow_runs: liveCheck ? [{ id: 7 }] : [] } };
          },
          listJobsForWorkflowRun: async () => ({
            data: {
              jobs: [{ steps: [{ name: "Check the live site answers", conclusion: liveCheck }] }],
            },
          }),
        },
      },
    },
    { info() {}, setOutput: (name, value) => (outputs[name] = value) },
    { env: { DEPLOY_SHA: "merged" } },
  );
  return outputs.deploy;
}

test("a push deploys at once when its files match a verified pull request", async () => {
  assert.equal(await deploys("push"), "true");
});

test("a push waits for Verify when the pull request did not verify the same files", async () => {
  assert.equal(await deploys("push", { headTree: "other" }), "false");
  assert.equal(await deploys("push", { verifyRuns: [] }), "false");
  assert.equal(await deploys("push", { verifyRuns: [null] }), "false");
  assert.equal(await deploys("push", { verifyRuns: ["failure", "success"] }), "false");
  assert.equal(await deploys("push", { mergeCommit: "another" }), "false");
  assert.equal(await deploys("push", { mergedAt: null }), "false");
});

test("Verify on main deploys only what the push did not put live", async () => {
  assert.equal(await deploys("workflow_run"), "true");
  assert.equal(await deploys("workflow_run", { liveCheck: "skipped" }), "true");
  assert.equal(await deploys("workflow_run", { liveCheck: "failure" }), "true");
  assert.equal(await deploys("workflow_run", { liveCheck: "success" }), "false");
});

test("a superseded commit never deploys", async () => {
  for (const event of ["push", "workflow_run", "workflow_dispatch"])
    assert.equal(await deploys(event, { main: "newer" }), "false");
  assert.equal(await deploys("workflow_dispatch", { verifyRuns: [] }), "true");
});
