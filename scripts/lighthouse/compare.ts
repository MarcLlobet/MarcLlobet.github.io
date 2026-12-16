/**
 * Lighthouse, this PR against production: both are audited in the same job
 * (same runner, same throttling, median of 3 each), so the difference is
 * the change, not the machine. Pure functions, so they're tested on their
 * own (compare.test.ts); report.ts feeds them the runs.
 */

/** One audited page: its four category scores (0–1) and a few lab numbers. */
export type Snapshot = {
  scores: Record<CategoryId, number | undefined>;
  vitals: Record<VitalId, number | undefined>;
};

export type CategoryId =
  | "performance"
  | "accessibility"
  | "best-practices"
  | "seo";
export type VitalId = "lcp" | "cls" | "tbt" | "js";

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: "performance", label: "Performance" },
  { id: "accessibility", label: "Accessibility" },
  { id: "best-practices", label: "Best Practices" },
  { id: "seo", label: "SEO" },
];

/**
 * Lab runs wobble: a couple of points, a hundred milliseconds. Anything
 * inside `noise` reads as "no change"; lower is better for every vital.
 */
export const VITALS: {
  id: VitalId;
  label: string;
  noise: number;
  format: (value: number) => string;
}[] = [
  {
    id: "lcp",
    label: "LCP",
    noise: 100,
    format: (v) => `${(v / 1000).toFixed(2)} s`,
  },
  { id: "cls", label: "CLS", noise: 0.01, format: (v) => v.toFixed(3) },
  { id: "tbt", label: "TBT", noise: 50, format: (v) => `${Math.round(v)} ms` },
  {
    id: "js",
    label: "JS transferred",
    noise: 1000,
    format: (v) => `${(v / 1000).toFixed(1)} kB`,
  },
];

/** A score change of this many points or fewer is noise. */
export const NOISE_POINTS = 2;
/** A score that drops this many points or more raises a warning. */
export const WARN_DROP_POINTS = 5;

export type Verdict = "better" | "worse" | "same" | "unknown";

export type ScoreRow = {
  id: CategoryId;
  label: string;
  /** 0–100, rounded as Lighthouse shows them */
  current: number | undefined;
  previous: number | undefined;
  delta: number | undefined;
  verdict: Verdict;
  warn: boolean;
};

export type VitalRow = {
  id: VitalId;
  label: string;
  current: number | undefined;
  previous: number | undefined;
  delta: number | undefined;
  percent: number | undefined;
  verdict: Verdict;
  format: (value: number) => string;
};

const points = (score: number | undefined) =>
  score === undefined ? undefined : Math.round(score * 100);

export const compareScores = (
  current: Snapshot,
  previous: Snapshot | null,
): ScoreRow[] =>
  CATEGORIES.map(({ id, label }) => {
    const now = points(current.scores[id]);
    const before = previous ? points(previous.scores[id]) : undefined;
    const delta =
      now === undefined || before === undefined ? undefined : now - before;
    const verdict: Verdict =
      delta === undefined
        ? "unknown"
        : Math.abs(delta) <= NOISE_POINTS
          ? "same"
          : delta > 0
            ? "better"
            : "worse";
    return {
      id,
      label,
      current: now,
      previous: before,
      delta,
      verdict,
      warn: delta !== undefined && delta <= -WARN_DROP_POINTS,
    };
  });

export const compareVitals = (
  current: Snapshot,
  previous: Snapshot | null,
): VitalRow[] =>
  VITALS.map(({ id, label, noise, format }) => {
    const now = current.vitals[id];
    const before = previous?.vitals[id];
    const delta =
      now === undefined || before === undefined ? undefined : now - before;
    const percent =
      delta === undefined || !before ? undefined : (delta / before) * 100;
    const verdict: Verdict =
      delta === undefined
        ? "unknown"
        : Math.abs(delta) <= noise
          ? "same"
          : delta < 0
            ? "better"
            : "worse";
    return {
      id,
      label,
      current: now,
      previous: before,
      delta,
      percent,
      verdict,
      format,
    };
  });

const SIGN = (n: number) => (n > 0 ? "+" : "−");
const MARK: Record<Verdict, string> = {
  better: "🟢",
  worse: "🔴",
  same: "",
  unknown: "",
};

export const formatScoreChange = ({ delta, verdict }: ScoreRow) => {
  if (delta === undefined) return "–";
  if (delta === 0) return "no change";
  const text = `${SIGN(delta)}${Math.abs(delta)}`;
  return verdict === "same" ? `${text} (noise)` : `${MARK[verdict]} ${text}`;
};

export const formatVitalChange = (row: VitalRow) => {
  const { delta, percent, verdict, format } = row;
  if (delta === undefined) return "–";
  if (verdict === "same") return "no change";
  const share =
    percent === undefined
      ? ""
      : ` (${SIGN(delta)}${Math.abs(percent).toFixed(0)}%)`;
  return `${MARK[verdict]} ${SIGN(delta)}${format(Math.abs(delta))}${share}`;
};

/** The comparison tables and the verdict, for the comment and job summary. */
export const renderComparison = (
  scores: ScoreRow[],
  vitals: VitalRow[],
): string => {
  const compared = scores.some((row) => row.previous !== undefined);
  const show = (
    value: number | undefined,
    format: (value: number) => string = String,
  ) => (value === undefined ? "–" : format(value));

  if (!compared) {
    return [
      "| | This PR |",
      "| --- | --: |",
      ...scores.map((row) => `| ${row.label} | ${show(row.current)} |`),
      ...vitals.map(
        (row) => `| ${row.label} | ${show(row.current, row.format)} |`,
      ),
      "",
      "Production couldn't be audited this time, so there's nothing to compare with.",
    ].join("\n");
  }

  const warned = scores.filter((row) => row.warn);
  const verdict =
    warned.length > 0
      ? `⚠️ ${warned.map((row) => row.label).join(" and ")} dropped ${WARN_DROP_POINTS} or more points compared with production.`
      : `✅ No score dropped ${WARN_DROP_POINTS} or more points compared with production.`;

  return [
    "| | This PR | Production | Change |",
    "| --- | --: | --: | --: |",
    ...scores.map(
      (row) =>
        `| ${row.label}${row.warn ? " ⚠️" : ""} | ${show(row.current)} | ${show(row.previous)} | ${formatScoreChange(row)} |`,
    ),
    ...vitals.map(
      (row) =>
        `| ${row.label} | ${show(row.current, row.format)} | ${show(row.previous, row.format)} | ${formatVitalChange(row)} |`,
    ),
    "",
    verdict,
  ].join("\n");
};
