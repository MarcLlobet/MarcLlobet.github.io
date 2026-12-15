import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  compare,
  measureBuild,
  renderReport,
  type BundleSizes,
} from "./measure";

const dirs: string[] = [];
afterEach(() =>
  dirs.splice(0).forEach((dir) => rmSync(dir, { recursive: true })),
);

/** A minimal static export: files at paths relative to its root. */
const build = (files: Record<string, string>) => {
  const root = mkdtempSync(join(tmpdir(), "bundle-"));
  dirs.push(root);
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  return root;
};

const sizes = (home: number, js: number, css = 100): BundleSizes => ({
  home: { raw: home, gzip: home },
  js: { raw: js, gzip: js },
  css: { raw: css, gzip: css },
});

describe("measureBuild", () => {
  it("counts _next/static JS and CSS, and what the home page references", () => {
    const html =
      '<script src="/PR-7/_next/static/chunks/a.js"></script><link href="/PR-7/_next/static/css/s.css" rel="stylesheet">';
    const root = build({
      "index.html": html,
      "_next/static/chunks/a.js": "a".repeat(500),
      "_next/static/chunks/b.js": "b".repeat(500),
      "_next/static/css/s.css": "c".repeat(300),
    });
    const result = measureBuild(root, "/PR-7");

    expect(result.js.raw).toBe(1000);
    expect(result.css.raw).toBe(300);
    // index.html + a.js + s.css; b.js isn't referenced by the home page
    expect(result.home.raw).toBe(html.length + 500 + 300);
    expect(result.js.gzip).toBeLessThan(result.js.raw);
  });

  it("ignores the PR-<n> previews inside production's root", () => {
    const root = build({
      "_next/static/chunks/main.js": "m".repeat(200),
      "PR-3/_next/static/chunks/other.js": "o".repeat(900),
    });
    expect(measureBuild(root, "").js.raw).toBe(200);
  });
});

describe("compare", () => {
  it("warns when a size grows past both thresholds", () => {
    const rows = compare(sizes(60_000, 200_000), sizes(50_000, 199_000));
    const home = rows.find((row) => row.metric === "home")!;
    const js = rows.find((row) => row.metric === "js")!;

    expect(home.delta).toBe(10_000);
    expect(home.percent).toBeCloseTo(20);
    expect(home.warn).toBe(true);
    expect(js.warn).toBe(false);
  });

  it("doesn't warn for a big percentage of a tiny size", () => {
    const [home] = compare(sizes(900, 0), sizes(400, 0));
    expect(home.percent).toBeGreaterThan(100);
    expect(home.warn).toBe(false);
  });

  it("has no change without a previous build", () => {
    const [home] = compare(sizes(1000, 1000), null);
    expect(home.delta).toBeNull();
    expect(home.warn).toBe(false);
  });
});

describe("renderReport", () => {
  it("shows both sizes, the change and the verdict", () => {
    const report = renderReport(
      compare(sizes(60_000, 200_000), sizes(50_000, 210_000)),
    );
    expect(report).toContain(
      "| Home page first load ⚠️ | 60.0 kB | 50.0 kB | +10.0 kB (+20.0%) |",
    );
    expect(report).toContain(
      "| JavaScript, all chunks | 200.0 kB | 210.0 kB | −10.0 kB (−4.8%) |",
    );
    expect(report).toContain("⚠️ Home page first load grew more than 10%");
  });

  it("shows only the sizes when there's nothing to compare with", () => {
    const report = renderReport(compare(sizes(60_000, 200_000), null));
    expect(report).toContain("| Home page first load | 60.0 kB |");
    expect(report).not.toContain("Production");
  });
});
