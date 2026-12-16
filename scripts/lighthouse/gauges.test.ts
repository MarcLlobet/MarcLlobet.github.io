import { describe, expect, it } from "vitest";
import { colorFor, gaugesSvg } from "./gauges";

describe("colorFor", () => {
  it("uses Lighthouse's thresholds", () => {
    expect(colorFor(100)).toBe("#0cce6b");
    expect(colorFor(90)).toBe("#0cce6b");
    expect(colorFor(89)).toBe("#ffa400");
    expect(colorFor(50)).toBe("#ffa400");
    expect(colorFor(49)).toBe("#ff4e42");
  });
});

describe("gaugesSvg", () => {
  it("draws one ring per category with its rounded score", () => {
    const svg = gaugesSvg([
      { label: "Performance", score: 0.924 },
      { label: "SEO", score: undefined },
    ]);
    expect(svg).toContain('width="280"');
    expect(svg).toContain(">92</text>");
    expect(svg).toContain(">–</text>");
    expect(svg).toContain("<title>Performance 92 · SEO –</title>");
  });

  it("writes the change against production under a gauge, in its tone", () => {
    const svg = gaugesSvg([
      {
        label: "Performance",
        score: 0.95,
        change: { text: "+3 vs prod", tone: "better" },
      },
    ]);
    expect(svg).toContain('fill="#0cce6b">+3 vs prod</text>');
  });
});
