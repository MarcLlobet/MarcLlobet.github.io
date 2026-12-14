/**
 * Turns the treosh/lighthouse-ci-action outputs (MANIFEST, LINKS, ASSERTIONS)
 * into files the workflow's actions publish:
 *
 * - .lighthouse-report/gauges/<slot>/<sha>/<page>.svg — Lighthouse-style
 *   score gauges, pushed to the lighthouse-gauges branch (a comment can't
 *   hold inline SVG); the per-commit folder keeps each image URL unique.
 * - .lighthouse-report/comment.md — the PR comment that shows them.
 *
 *   pnpm tsx scripts/lighthouse/report.ts
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { getPagesContext } from "../pages-context";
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
  const warnings = env<Assertion[]>("ASSERTIONS", []).filter(
    (assertion) => assertion.level === "warn",
  );
  if (runs.length === 0) throw new Error("No Lighthouse results to report.");

  const folder = `${slot}/${process.env.GITHUB_SHA ?? Date.now()}`;
  const imageUrl = (file: string) =>
    `https://raw.githubusercontent.com/${process.env.GITHUB_REPOSITORY}/${BRANCH}/${folder}/${file}`;

  const pages = runs.map((entry) => {
    const file = `${slugOf(entry.url)}.svg`;
    write(
      `${OUT}/gauges/${folder}/${file}`,
      gaugesSvg([
        { label: "Performance", score: entry.summary.performance },
        { label: "Accessibility", score: entry.summary.accessibility },
        { label: "Best Practices", score: entry.summary["best-practices"] },
        { label: "SEO", score: entry.summary.seo },
      ]),
    );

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
    return `#### ${page}${link}\n\n<img src="${imageUrl(file)}" width="560" alt="Lighthouse scores for ${pathOf(entry.url)}">\n\n${facts}`;
  });

  write(
    `${OUT}/comment.md`,
    [
      "### 🔦 Lighthouse — PR preview, mobile, median of 3",
      ...pages,
      warnings.length > 0
        ? `<details><summary>⚠️ ${warnings.length} threshold warning(s)</summary>\n\n${warnings.map(warning).join("\n")}\n</details>`
        : "✅ All thresholds in `lighthouserc.json` met.",
      "<sub>Lab data from GitHub's runners: the WebGL scene runs on software rendering, so Performance is lower than on a real device. SEO skips `is-crawlable`: previews are `noindex` on purpose, production isn't.</sub>",
    ].join("\n\n"),
  );
  console.log(`Wrote ${runs.length} gauge(s) and the comment to ${OUT}/.`);
};

main();
