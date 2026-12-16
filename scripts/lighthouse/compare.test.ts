import { describe, expect, it } from "vitest";
import {
  compareScores,
  compareVitals,
  formatScoreChange,
  formatVitalChange,
  renderComparison,
  type Snapshot,
} from "./compare";

const snapshot = (
  scores: [number, number, number, number],
  vitals: [number, number, number, number],
): Snapshot => ({
  scores: {
    performance: scores[0],
    accessibility: scores[1],
    "best-practices": scores[2],
    seo: scores[3],
  },
  vitals: { lcp: vitals[0], cls: vitals[1], tbt: vitals[2], js: vitals[3] },
});

const production = snapshot([0.92, 1, 1, 1], [2000, 0.01, 200, 150_000]);

describe("compareScores", () => {
  it("gives each category's change in points, with noise as no change", () => {
    const pr = snapshot([0.95, 0.99, 1, 0.9], [2000, 0.01, 200, 150_000]);
    const rows = compareScores(pr, production);
    expect(rows.map((row) => [row.label, row.delta, row.verdict])).toEqual([
      ["Performance", 3, "better"],
      ["Accessibility", -1, "same"],
      ["Best Practices", 0, "same"],
      ["SEO", -10, "worse"],
    ]);
  });

  it("warns on a drop of 5 points or more, never on a rise", () => {
    const pr = snapshot([0.87, 1, 1, 1], [2000, 0.01, 200, 150_000]);
    const [performance] = compareScores(pr, production);
    expect(performance.warn).toBe(true);
    expect(compareScores(production, pr)[0].warn).toBe(false);
  });

  it("has nothing to compare when production wasn't audited", () => {
    const [performance] = compareScores(production, null);
    expect(performance).toMatchObject({
      previous: undefined,
      verdict: "unknown",
    });
    expect(formatScoreChange(performance)).toBe("–");
  });
});

describe("compareVitals", () => {
  it("treats lower as better, and small wobbles as no change", () => {
    const pr = snapshot([0.92, 1, 1, 1], [1500, 0.015, 230, 160_000]);
    const rows = compareVitals(pr, production);
    expect(rows.map((row) => [row.label, row.verdict])).toEqual([
      ["LCP", "better"],
      ["CLS", "same"],
      ["TBT", "same"],
      ["JS transferred", "worse"],
    ]);
    expect(formatVitalChange(rows[0])).toBe("🟢 −0.50 s (−25%)");
    expect(formatVitalChange(rows[3])).toBe("🔴 +10.0 kB (+7%)");
  });
});

describe("renderComparison", () => {
  it("tables this PR against production, with a verdict", () => {
    const pr = snapshot([0.86, 1, 1, 1], [2000, 0.01, 200, 150_000]);
    const text = renderComparison(
      compareScores(pr, production),
      compareVitals(pr, production),
    );
    expect(text).toContain("| | This PR | Production | Change |");
    expect(text).toContain("| Performance ⚠️ | 86 | 92 | 🔴 −6 |");
    expect(text).toContain("| SEO | 100 | 100 | no change |");
    expect(text).toContain("⚠️ Performance dropped 5 or more points");
  });

  it("says so when there's no production run to compare with", () => {
    const text = renderComparison(
      compareScores(production, null),
      compareVitals(production, null),
    );
    expect(text).toContain("| | This PR |");
    expect(text).toContain("nothing to compare with");
  });
});
