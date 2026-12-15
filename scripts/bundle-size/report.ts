/**
 * Bundle size check: unpacks the Pages artifact the build job uploaded —
 * production at its root and, on a pull request, this PR's build in its
 * PR-<n>/ folder — measures both and compares them. Writes the PR comment
 * to .bundle-size/comment.md and the job summary, and raises a warning
 * annotation for anything past the thresholds in measure.ts. Never fails
 * the check: a size change is information, not an error.
 *
 *   pnpm tsx scripts/bundle-size/report.ts
 */
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { getPagesContext } from "../pages-context";
import {
  WARN_MIN_BYTES,
  WARN_PERCENT,
  compare,
  formatBytes,
  measureBuild,
  renderReport,
} from "./measure";

const DIR = ".bundle-size";
const ARTIFACT = `${DIR}/artifact.tar`;
const SITE = `${DIR}/site`;

const main = () => {
  mkdirSync(SITE, { recursive: true });
  execFileSync("tar", ["-xf", ARTIFACT, "-C", SITE], { stdio: "inherit" });

  const { slot, basePath, isPullRequest } = getPagesContext();
  const current = measureBuild(
    isPullRequest ? `${SITE}/${slot}` : SITE,
    basePath,
  );
  const previous = isPullRequest ? measureBuild(SITE, "") : null;
  const rows = compare(current, previous);
  const report = renderReport(rows);

  writeFileSync(`${DIR}/comment.md`, report);
  const summary = process.env.GITHUB_STEP_SUMMARY;
  if (summary) appendFileSync(summary, `${report}\n`);
  console.log(report);

  for (const row of rows.filter((r) => r.warn)) {
    console.log(
      `::warning title=Bundle size::${row.label} grew ${row.percent?.toFixed(1)}% (+${formatBytes(row.delta ?? 0)} gzip) compared with production — over the ${WARN_PERCENT}% / ${formatBytes(WARN_MIN_BYTES)} warning threshold.`,
    );
  }
};

main();
