/**
 * Summarises the Lighthouse CI run on the PR: scores and Core Web Vitals per
 * page (median run), plus any warnings from lighthouserc.json's assertions.
 *
 *   pnpm tsx scripts/comment-lighthouse.ts
 */
import { existsSync, readFileSync } from "node:fs";
import { getPagesContext } from "./pages-context";
import { upsertComment } from "./github-api";

const MARKER = "<!-- lighthouse-report -->";
const DIR = ".lighthouseci";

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

const readJson = <T>(path: string, fallback: T): T =>
  existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as T) : fallback;

const pathOf = (url: string) => new URL(url).pathname;
const score = (value: number | undefined) =>
  value === undefined ? "–" : String(Math.round(value * 100));
const ms = (value: number | undefined) =>
  value === undefined ? "–" : `${(value / 1000).toFixed(1)} s`;

const row = (entry: ManifestEntry, link: string | undefined) => {
  const lhr = readJson<{ audits: Record<string, Audit> }>(entry.jsonPath, {
    audits: {},
  });
  const audit = (id: string) => lhr.audits[id]?.numericValue;
  const script = lhr.audits["resource-summary"]?.details?.items?.find(
    (item) => item.resourceType === "script",
  )?.transferSize;
  const page = link
    ? `[\`${pathOf(entry.url)}\`](${link})`
    : `\`${pathOf(entry.url)}\``;

  return `| ${[
    page,
    score(entry.summary.performance),
    score(entry.summary.accessibility),
    score(entry.summary["best-practices"]),
    score(entry.summary.seo),
    ms(audit("largest-contentful-paint")),
    audit("cumulative-layout-shift")?.toFixed(3) ?? "–",
    audit("total-blocking-time") === undefined
      ? "–"
      : `${Math.round(audit("total-blocking-time")!)} ms`,
    script === undefined ? "–" : `${Math.round(script / 1024)} KB`,
  ].join(" | ")} |`;
};

const warning = (assertion: Assertion) => {
  const what = [assertion.auditId, assertion.auditProperty]
    .filter(Boolean)
    .join(":");
  const actual = Number.isInteger(assertion.actual)
    ? assertion.actual
    : assertion.actual.toFixed(2);
  return `- \`${pathOf(assertion.url)}\` ${what}: ${actual} (${assertion.name} ${assertion.expected})`;
};

const main = async () => {
  const { isPullRequest, prNumber } = getPagesContext();
  if (!isPullRequest || !prNumber) {
    throw new Error(
      "comment-lighthouse only makes sense for a pull_request event.",
    );
  }

  const manifest = readJson<ManifestEntry[]>(
    `${DIR}/reports/manifest.json`,
    [],
  );
  const links = readJson<Record<string, string>>(`${DIR}/links.json`, {});
  const assertions = readJson<Assertion[]>(`${DIR}/assertion-results.json`, []);
  const runs = manifest.filter((entry) => entry.isRepresentativeRun);
  if (runs.length === 0) throw new Error("No Lighthouse results to report.");

  const warnings = assertions.filter((assertion) => assertion.level === "warn");
  const body = [
    "### 🔦 Lighthouse (PR preview, mobile, median of 3)",
    "",
    "| Page | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT | JS |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
    ...runs.map((entry) => row(entry, links[entry.url])),
    "",
    warnings.length > 0
      ? `<details><summary>⚠️ ${warnings.length} threshold warning(s)</summary>\n\n${warnings.map(warning).join("\n")}\n</details>`
      : "✅ All thresholds in `lighthouserc.json` met.",
    "",
    "<sub>Lab data from GitHub's runners: the WebGL scene runs on software rendering, so Perf is lower than on a real device. SEO is lower on previews, which are `noindex` on purpose.</sub>",
  ].join("\n");

  await upsertComment(prNumber, MARKER, body);
  console.log(`Commented Lighthouse results on PR #${prNumber}.`);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
