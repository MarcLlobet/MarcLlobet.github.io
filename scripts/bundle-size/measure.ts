/**
 * Measures a static export the way a visitor pays for it: gzip sizes of
 * the JavaScript and CSS under _next/static, and of what the home page
 * loads first (its HTML plus the scripts and stylesheets it references).
 * Compares two builds and flags growth past the warning thresholds.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

/** Warn when a size grows by at least this share of its previous size… */
export const WARN_PERCENT = 10;
/** …and by at least this many gzip bytes, so tiny files can't trip it. */
export const WARN_MIN_BYTES = 1024;

export type Size = { raw: number; gzip: number };
export type Metric = "home" | "js" | "css";
export type BundleSizes = Record<Metric, Size>;

export const METRICS: { id: Metric; label: string; warns: boolean }[] = [
  { id: "home", label: "Home page first load", warns: true },
  { id: "js", label: "JavaScript, all chunks", warns: true },
  { id: "css", label: "CSS files", warns: false },
];

const ZERO: Size = { raw: 0, gzip: 0 };
const add = (a: Size, b: Size): Size => ({
  raw: a.raw + b.raw,
  gzip: a.gzip + b.gzip,
});
const sizeOf = (file: string): Size => {
  const content = readFileSync(file);
  return { raw: content.length, gzip: gzipSync(content, { level: 9 }).length };
};

/** Every file under `dir`, recursively; none if it doesn't exist. */
const filesIn = (dir: string): string[] =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
        entry.isDirectory()
          ? filesIn(join(dir, entry.name))
          : [join(dir, entry.name)],
      )
    : [];

/** The _next/static JS and CSS a page's HTML references, as paths in `root`. */
const assetsOf = (html: string, root: string, basePath: string): string[] => {
  const urls = html.matchAll(/(?:src|href)="([^"?#]+\.(?:js|css))[^"]*"/g);
  const prefix = `${basePath}/_next/static/`;
  const paths = [...urls]
    .map(([, url]) => url)
    .filter((url) => url.startsWith(prefix))
    .map((url) => join(root, url.slice(basePath.length)));
  return [...new Set(paths)].filter((path) => existsSync(path));
};

/**
 * Sizes of the build at `root`, whose URLs start with `basePath` ("" for
 * production, "/PR-<n>" for a preview). Only `root`'s own _next folder
 * counts, so the PR-<n> folders inside production's root are ignored.
 */
export const measureBuild = (root: string, basePath: string): BundleSizes => {
  const statics = filesIn(join(root, "_next", "static"));
  const total = (extension: string) =>
    statics
      .filter((file) => file.endsWith(extension))
      .map(sizeOf)
      .reduce(add, ZERO);

  const homeHtml = join(root, "index.html");
  const home = existsSync(homeHtml)
    ? [homeHtml, ...assetsOf(readFileSync(homeHtml, "utf8"), root, basePath)]
        .map(sizeOf)
        .reduce(add, ZERO)
    : ZERO;

  return { home, js: total(".js"), css: total(".css") };
};

export type Row = {
  metric: Metric;
  label: string;
  current: Size;
  previous: Size | null;
  /** gzip bytes gained (negative: saved); null without a previous build. */
  delta: number | null;
  /** delta as a percentage of the previous gzip size. */
  percent: number | null;
  warn: boolean;
};

export const compare = (
  current: BundleSizes,
  previous: BundleSizes | null,
): Row[] =>
  METRICS.map(({ id, label, warns }) => {
    const before = previous?.[id] ?? null;
    const delta = before ? current[id].gzip - before.gzip : null;
    const percent =
      before && delta !== null && before.gzip > 0
        ? (delta / before.gzip) * 100
        : null;
    return {
      metric: id,
      label,
      current: current[id],
      previous: before,
      delta,
      percent,
      warn:
        warns &&
        delta !== null &&
        percent !== null &&
        delta >= WARN_MIN_BYTES &&
        percent >= WARN_PERCENT,
    };
  });

export const formatBytes = (bytes: number) => `${(bytes / 1000).toFixed(1)} kB`;

const formatChange = ({ delta, percent }: Row) => {
  if (delta === null) return "–";
  if (Math.abs(delta) < 50) return "no change";
  const sign = delta > 0 ? "+" : "−";
  const share =
    percent === null ? "" : ` (${sign}${Math.abs(percent).toFixed(1)}%)`;
  return `${sign}${formatBytes(Math.abs(delta))}${share}`;
};

/** The PR comment and job summary: a table, then the verdict. */
export const renderReport = (rows: Row[]): string => {
  const compared = rows.some((row) => row.previous);
  const header = compared
    ? "| | This PR | Production | Change |\n| --- | --: | --: | --: |"
    : "| | Size |\n| --- | --: |";
  const lines = rows.map((row) => {
    const flag = row.warn ? " ⚠️" : "";
    return compared
      ? `| ${row.label}${flag} | ${formatBytes(row.current.gzip)} | ${row.previous ? formatBytes(row.previous.gzip) : "–"} | ${formatChange(row)} |`
      : `| ${row.label} | ${formatBytes(row.current.gzip)} |`;
  });
  const warned = rows.filter((row) => row.warn);
  const verdict = !compared
    ? ""
    : warned.length > 0
      ? `⚠️ ${warned.map((row) => row.label).join(" and ")} grew more than ${WARN_PERCENT}% compared with production.`
      : `✅ Nothing grew more than ${WARN_PERCENT}% compared with production.`;

  return [
    `### 📦 Bundle size${compared ? " — compared with production" : ""}`,
    "",
    header,
    ...lines,
    "",
    verdict,
    "",
    "<sub>gzip sizes, as GitHub Pages serves them. The home page's first load is its HTML plus the JavaScript and CSS it references.</sub>",
  ]
    .filter((line, i, all) => !(line === "" && all[i - 1] === ""))
    .join("\n");
};
