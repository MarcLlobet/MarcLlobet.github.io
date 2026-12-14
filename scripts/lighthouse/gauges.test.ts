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
});
