/**
 * Decides whether a commit is verified enough to publish. A Verify run counts only when it ran at
 * least what a push to main runs (its `COMPLETE_STEP` succeeded). The run can be on the commit
 * itself, or on the merged pull request head with identical files, so publishing need not wait for
 * the run on main. A failed run on the commit always refuses.
 */
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

export const COMPLETE_STEP = "Record complete coverage";

type Run = { id: number; event: string; status: string; conclusion: string | null };
type Pull = {
  number: number;
  merged_at: string | null;
  merge_commit_sha: string;
  head: { sha: string };
};

/** `get` reads a GitHub REST path relative to the repository. Run lists are newest first. */
export function verification(sha: string, get: (path: string) => any) {
  const runsOf = (commit: string): Run[] =>
    get(`actions/workflows/verify.yml/runs?head_sha=${commit}&per_page=50`).workflow_runs;
  const complete = (run: Run) =>
    get(`actions/runs/${run.id}/jobs?per_page=100`).jobs.some((job: any) =>
      job.steps?.some((step: any) => step.name === COMPLETE_STEP && step.conclusion === "success"),
    );
  const treeOf = (commit: string): string => get(`git/commits/${commit}`).tree.sha;

  const own = runsOf(sha).find((run) => run.event !== "pull_request" && run.status === "completed");
  if (own && own.conclusion !== "success")
    return { ok: false, reason: `Verify run ${own.id} on this commit concluded ${own.conclusion}` };
  if (own && complete(own)) return { ok: true, reason: `Verify run ${own.id} on this commit` };

  for (const pull of get(`commits/${sha}/pulls`) as Pull[]) {
    if (!pull.merged_at || pull.merge_commit_sha !== sha) continue;
    const latest = runsOf(pull.head.sha).find((run) => run.event === "pull_request");
    if (latest?.conclusion !== "success" || !complete(latest)) continue;
    if (treeOf(pull.head.sha) !== treeOf(sha)) continue;
    return { ok: true, reason: `same files as pull request #${pull.number}, run ${latest.id}` };
  }
  return { ok: false, reason: "no complete Verify run covers this commit yet" };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { GITHUB_REPOSITORY: repository, GITHUB_SHA: sha } = process.env;
  if (!repository || !sha) throw new Error("Set GITHUB_REPOSITORY and GITHUB_SHA");
  const result = verification(sha, (path) =>
    JSON.parse(
      execFileSync("gh", ["api", `repos/${repository}/${path}`], {
        encoding: "utf8",
        maxBuffer: 32 * 1024 * 1024,
      }),
    ),
  );
  console.log(`${sha}: ${result.reason}`);
  if (!result.ok) process.exit(1);
}
