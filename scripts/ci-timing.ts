/**
 * Shows where recent successful Verify runs spent their time: `pnpm ci:timing [runs]`.
 * The wait is set by the slowest jobs; runner time is the sum of all of them.
 */
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

type Timed = { name: string; startedAt: string; completedAt: string };
export type Run = { jobs: (Timed & { conclusion: string; steps: Timed[] })[] };

const seconds = (from: number, to: number) => Math.max(0, (to - from) / 1000);
const duration = (item: Timed) => seconds(Date.parse(item.startedAt), Date.parse(item.completedAt));

function phaseOf(step: string) {
  if (/^Set up job|Initialize containers|^Wait for the browser container/.test(step))
    return "runner and container";
  if (/actions\/setup|actions\/checkout/.test(step)) return "checkout and install";
  if (/^Post |Complete job|Stop containers|Upload/.test(step)) return "teardown";
  if (/build/i.test(step)) return "build";
  return "tests and checks";
}

export function summarize(runs: readonly Run[]) {
  const phases = new Map<string, number>();
  const jobs = new Map<string, number[]>();
  let wait = 0;
  for (const run of runs) {
    const done = run.jobs.filter((job) => job.conclusion === "success");
    wait += seconds(
      Math.min(...done.map((job) => Date.parse(job.startedAt))),
      Math.max(...done.map((job) => Date.parse(job.completedAt))),
    );
    for (const job of done) {
      jobs.set(job.name, [...(jobs.get(job.name) ?? []), duration(job)]);
      for (const step of job.steps) {
        // The image arrives behind other steps, so only the wait for it takes runner time.
        if (step.name.includes("actions/browser-container")) continue;
        const phase = phaseOf(step.name);
        phases.set(phase, (phases.get(phase) ?? 0) + duration(step));
      }
    }
  }
  const average = (total: number) => Math.round(total / runs.length);
  const sum = (values: readonly number[]) => values.reduce((a, b) => a + b, 0);
  return {
    wait: average(wait),
    runner: average(sum([...jobs.values()].flat())),
    phases: [...phases]
      .map(([name, total]) => [name, average(total)] as const)
      .sort((a, b) => b[1] - a[1]),
    // Averaged over the runs that included the job, since pull requests select jobs.
    slowest: [...jobs]
      .map(([name, values]) => [name, Math.round(sum(values) / values.length)] as const)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const gh = (...args: string[]) => JSON.parse(execFileSync("gh", args, { encoding: "utf8" }));
  const limit = process.argv[2] ?? "5";
  const query = `run list --workflow verify.yml --status success --limit ${limit} --json databaseId`;
  const list: { databaseId: number }[] = gh(...query.split(" "));
  if (list.length === 0) throw new Error("No successful Verify runs found");
  const runs: Run[] = list.map(({ databaseId }) =>
    gh("run", "view", String(databaseId), "--json", "jobs"),
  );
  const summary = summarize(runs);
  console.log(`${runs.length} runs: average wait ${summary.wait}s, runner time ${summary.runner}s`);
  console.log("\nRunner time by phase");
  for (const [name, value] of summary.phases) console.log(`  ${value}s\t${name}`);
  console.log("\nSlowest jobs");
  for (const [name, value] of summary.slowest) console.log(`  ${value}s\t${name}`);
}
