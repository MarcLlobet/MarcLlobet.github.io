/**
 * Lighthouse-style score gauges as one SVG: a ring per category, coloured
 * with Lighthouse's own thresholds (0–49 red, 50–89 orange, 90–100 green).
 * Transparent, so it reads on GitHub's light and dark themes alike.
 */
export type Gauge = {
  label: string;
  score: number | undefined;
  /** How it moved against production, shown under the label */
  change?: { text: string; tone: "better" | "worse" | "same" };
};

const RADIUS = 42;
const STROKE = 7;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const WIDTH = 140;
const HEIGHT = 176;

const TONE = { better: "#0cce6b", worse: "#ff4e42", same: "#9198a1" };

export const colorFor = (score: number) =>
  score >= 90 ? "#0cce6b" : score >= 50 ? "#ffa400" : "#ff4e42";

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const gauge = ({ label, score, change }: Gauge, index: number) => {
  const cx = WIDTH * index + WIDTH / 2;
  const cy = 60;
  const value = score === undefined ? undefined : Math.round(score * 100);
  const color = value === undefined ? "#9198a1" : colorFor(value);
  const arc = value === undefined ? 0 : (value / 100) * CIRCUMFERENCE;

  return `<g>
  <circle cx="${cx}" cy="${cy}" r="${RADIUS}" fill="${color}" fill-opacity="0.1" stroke="${color}" stroke-opacity="0.2" stroke-width="${STROKE}"/>
  <circle cx="${cx}" cy="${cy}" r="${RADIUS}" fill="none" stroke="${color}" stroke-width="${STROKE}" stroke-linecap="round" stroke-dasharray="${arc.toFixed(1)} ${CIRCUMFERENCE.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"/>
  <text x="${cx}" y="${cy + 10}" text-anchor="middle" font-family="Roboto Mono, Menlo, monospace" font-size="28" fill="${color}">${value ?? "–"}</text>
  <text x="${cx}" y="${cy + RADIUS + 34}" text-anchor="middle" font-family="-apple-system, Segoe UI, Roboto, sans-serif" font-size="15" fill="#9198a1">${escape(label)}</text>${
    change
      ? `
  <text x="${cx}" y="${cy + RADIUS + 58}" text-anchor="middle" font-family="Roboto Mono, Menlo, monospace" font-size="14" fill="${TONE[change.tone]}">${escape(change.text)}</text>`
      : ""
  }
</g>`;
};

export const gaugesSvg = (gauges: Gauge[]) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH * gauges.length}" height="${HEIGHT}" viewBox="0 0 ${WIDTH * gauges.length} ${HEIGHT}" role="img">
<title>${escape(gauges.map(({ label, score }) => `${label} ${score === undefined ? "–" : Math.round(score * 100)}`).join(" · "))}</title>
${gauges.map(gauge).join("\n")}
</svg>
`;
