/**
 * Turns the treosh/lighthouse-ci-action outputs (MANIFEST, LINKS, ASSERTIONS)
 * into files the workflow's actions publish. The job audits two URLs, the
 * PR's preview and production, so every number comes with its change.
 *
 * - .lighthouse-report/gauges/<slot>/<sha>/home.svg — Lighthouse-style
 *   score gauges for the PR, each with its change against production,
 *   pushed to the lighthouse-gauges branch (a comment can't hold inline
 *   SVG); the per-commit folder keeps each image URL unique.
 * - .lighthouse-report/comment.md — the PR comment: the gauges, then the
 *   PR against production, score by score and metric by metric. Also
 *   written to the job summary.
 * - A ::warning annotation for each score that drops 5 points or more.
 *   Never a failure: lab scores are too noisy to block a merge on.
 *
 *   pnpm tsx scripts/lighthouse/report.ts
 */
import {
  appendFileSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { dirname } from "node:path";
import { getPagesContext } from "../pages-context";
import {
  CATEGORIES,
  WARN_DROP_POINTS,
  compareScores,
  compareVitals,
  renderComparison,
  type Snapshot,
} from "./compare";
import { gaugesSvg } from "./gauges";

const OUT = ".lighthouse-report";
const BRANCH = "lighthouse-gauges";

type ManifestEntry = {
  url: string;
  isRepresentativeRun: boolean;
  jsonPath: string;
  summary: Record<string, number>;
};

type Audit = {
  numericValue?: number;
  details?: { items?: { resourceType?: string; transferSize?: number }[] };
};

type Assertion = {
  url: string;
  level: string;
  auditId?: string;
  auditProperty?: string;
  name: string;
  actual: number;
  expected: number;
};

const env = <T>(name: string, fallback: T): T => {
  const value = process.env[name];
  return value ? (JSON.parse(value) as T) : fallback;
};

const pathOf = (url: string) => new URL(url).pathname;
/** The preview lives under /PR-<n>/; production is the site's root. */
const isPreview = (url: string) => /^\/PR-\d+\//.test(pathOf(url));

const snapshotOf = (entry: ManifestEntry): Snapshot => {
  const { audits } = JSON.parse(readFileSync(entry.jsonPath, "utf8")) as {
    audits: Record<string, Audit>;
  };
  const value = (id: string) => audits[id]?.numericValue;
  return {
    scores: {
      performance: entry.summary.performance,
      accessibility: entry.summary.accessibility,
      "best-practices": entry.summary["best-practices"],
      seo: entry.summary.seo,
    },
    vitals: {
      lcp: value("largest-contentful-paint"),
      cls: value("cumulative-layout-shift"),
      tbt: value("total-blocking-time"),
      js: audits["resource-summary"]?.details?.items?.find(
        (item) => item.resourceType === "script",
      )?.transferSize,
    },
  };
};

const warning = (assertion: Assertion) => {
  const what = [assertion.auditId, assertion.auditProperty]
    .filter(Boolean)
    .join(":");
  const actual = Number.isInteger(assertion.actual)
    ? assertion.actual
    : assertion.actual.toFixed(2);
  return `- ${what}: ${actual} (${assertion.name} ${assertion.expected})`;
};

const write = (path: string, content: string) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
};

const main = () => {
  const { slot } = getPagesContext();
  const runs = env<ManifestEntry[]>("MANIFEST", []).filter(
    (entry) => entry.isRepresentativeRun,
  );
  const links = env<Record<string, string>>("LINKS", {});
  const head = runs.find((entry) => isPreview(entry.url));
  const base = runs.find((entry) => !isPreview(entry.url));
  if (!head) throw new Error("No Lighthouse result for the PR preview.");
  /* The thresholds in lighthouserc.json are about this PR, not production */
  const warnings = env<Assertion[]>("ASSERTIONS", []).filter(
    (assertion) => assertion.level === "warn" && assertion.url === head.url,
  );

  const current = snapshotOf(head);
  const previous = base ? snapshotOf(base) : null;
  const scores = compareScores(current, previous);
  const vitals = compareVitals(current, previous);

  const folder = `${slot}/${process.env.GITHUB_SHA ?? Date.now()}`;
  const file = "home.svg";
  write(
    `${OUT}/gauges/${folder}/${file}`,
    gaugesSvg(
      scores.map((row) => ({
        label: row.label,
        score: current.scores[row.id],
        change:
          row.delta === undefined
            ? undefined
            : {
                text:
                  row.delta === 0
                    ? "= prod"
                    : `${row.delta > 0 ? "+" : "−"}${Math.abs(row.delta)} vs prod`,
                tone: row.verdict === "unknown" ? "same" : row.verdict,
              },
      })),
    ),
  );
  const image = `https://raw.githubusercontent.com/${process.env.GITHUB_REPOSITORY}/${BRANCH}/${folder}/${file}`;

  const reports = [
    links[head.url] ? `[this PR](${links[head.url]})` : "",
    base && links[base.url] ? `[production](${links[base.url]})` : "",
  ].filter(Boolean);

  const comment = [
    `### 🔦 Lighthouse${base ? " — compared with production" : ""}`,
    `<img src="${image}" width="560" alt="Lighthouse scores for this PR: ${CATEGORIES.map(({ id, label }) => `${label} ${Math.round((current.scores[id] ?? 0) * 100)}`).join(", ")}">`,
    renderComparison(scores, vitals),
    warnings.length > 0
      ? `<details><summary>⚠️ ${warnings.length} threshold warning(s) on this PR</summary>\n\n${warnings.map(warning).join("\n")}\n</details>`
      : "✅ All thresholds in `lighthouserc.json` met.",
    reports.length > 0 ? `Full reports: ${reports.join(" · ")}` : "",
    "<sub>Home page, mobile, median of 3 runs each, both audited in the same job so the change isn't the machine's. Lab scores move a couple of points run to run: changes of 2 points or less count as noise. The WebGL scene runs on software rendering here, so Performance is lower than on a real device. SEO skips `is-crawlable`: previews are `noindex` on purpose. Umami is blocked in both, since only production loads it.</sub>",
  ]
    .filter(Boolean)
    .join("\n\n");

  write(`${OUT}/comment.md`, comment);
  const summary = process.env.GITHUB_STEP_SUMMARY;
  if (summary) appendFileSync(summary, `${comment}\n`);

  for (const row of scores.filter((row) => row.warn)) {
    console.log(
      `::warning title=Lighthouse::${row.label} dropped ${Math.abs(row.delta ?? 0)} points compared with production (${row.previous} → ${row.current}); the warning threshold is ${WARN_DROP_POINTS}.`,
    );
  }
  console.log(`Wrote the gauges and the comment to ${OUT}/.`);
};

main();
