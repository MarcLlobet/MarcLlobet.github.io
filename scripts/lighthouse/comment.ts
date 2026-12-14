/**
 * Posts the Lighthouse run on the PR: Lighthouse-style score gauges per page
 * (committed as SVGs to the lighthouse-gauges branch, since a comment can't
 * hold inline SVG), Core Web Vitals and any threshold warnings.
 *
 * Reads the treosh/lighthouse-ci-action outputs from MANIFEST, LINKS and
 * ASSERTIONS.
 *
 *   pnpm tsx scripts/lighthouse/comment.ts
 */
import { readFileSync } from "node:fs";
import { getPagesContext } from "../pages-context";
import { commitFiles, rawUrl, upsertComment } from "../github-api";
import { gaugesSvg } from "./gauges";

const MARKER = "<!-- lighthouse-report -->";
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
const slugOf = (url: string) =>
  pathOf(url).split("/").filter(Boolean).slice(1).join("-") || "home";

const vitals = (entry: ManifestEntry) => {
  const { audits } = JSON.parse(readFileSync(entry.jsonPath, "utf8")) as {
    audits: Record<string, Audit>;
  };
  const value = (id: string) => audits[id]?.numericValue;
  const script = audits["resource-summary"]?.details?.items?.find(
    (item) => item.resourceType === "script",
  )?.transferSize;

  return [
    [
      "LCP",
      value("largest-contentful-paint"),
      (v: number) => `${(v / 1000).toFixed(1)} s`,
    ],
    ["CLS", value("cumulative-layout-shift"), (v: number) => v.toFixed(3)],
    ["TBT", value("total-blocking-time"), (v: number) => `${Math.round(v)} ms`],
    ["JS", script, (v: number) => `${Math.round(v / 1024)} KB`],
  ] as const;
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
  const { isPullRequest, prNumber, slot } = getPagesContext();
  if (!isPullRequest || !prNumber) throw new Error("Only PRs get a comment.");

  const runs = env<ManifestEntry[]>("MANIFEST", []).filter(
    (entry) => entry.isRepresentativeRun,
  );
  const links = env<Record<string, string>>("LINKS", {});
  const warnings = env<Assertion[]>("ASSERTIONS", []).filter(
    (assertion) => assertion.level === "warn",
  );
  if (runs.length === 0) throw new Error("No Lighthouse results to report.");

  const folder = `${slot}/${process.env.GITHUB_SHA ?? Date.now()}`;
  const files = Object.fromEntries(
    runs.map((entry) => [
      `${folder}/${slugOf(entry.url)}.svg`,
      gaugesSvg([
        { label: "Performance", score: entry.summary.performance },
        { label: "Accessibility", score: entry.summary.accessibility },
        { label: "Best Practices", score: entry.summary["best-practices"] },
        { label: "SEO", score: entry.summary.seo },
      ]),
    ]),
  );
  const sha = await commitFiles(
    BRANCH,
    files,
    `Lighthouse gauges for ${folder}`,
  );

  const pages = runs.map((entry) => {
    const page = `\`${pathOf(entry.url)}\``;
    const link = links[entry.url]
      ? ` · [full report](${links[entry.url]})`
      : "";
    const facts = vitals(entry)
      .map(
        ([name, value, format]) =>
          `${name} ${value === undefined ? "–" : format(value)}`,
      )
      .join(" · ");
    const image = rawUrl(sha, `${folder}/${slugOf(entry.url)}.svg`);
    return `#### ${page}${link}\n\n<img src="${image}" width="560" alt="Lighthouse scores for ${pathOf(entry.url)}">\n\n${facts}`;
  });

  const body = [
    "### 🔦 Lighthouse — PR preview, mobile, median of 3",
    ...pages,
    warnings.length > 0
      ? `<details><summary>⚠️ ${warnings.length} threshold warning(s)</summary>\n\n${warnings.map(warning).join("\n")}\n</details>`
      : "✅ All thresholds in `lighthouserc.json` met.",
    "<sub>Lab data from GitHub's runners: the WebGL scene runs on software rendering, so Performance is lower than on a real device. SEO is lower on previews, which are `noindex` on purpose.</sub>",
  ].join("\n\n");

  await upsertComment(prNumber, MARKER, body);
  console.log(`Commented Lighthouse results on PR #${prNumber}.`);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
