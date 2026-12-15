import type { Shape, Tone } from "../../mockups";

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

/** `percent`% of `size`, never under `min` or over `max` pixels. */
const pct = (size: number, percent: number, min: number, max: number) =>
  clamp((size * percent) / 100, min, max);

export type PipelineTool =
  | "graphql"
  | "repos"
  | "rebuild"
  | "tsOnly"
  | "lint"
  | "vitest"
  | "next"
  | "mockups"
  | "bundle"
  | "pages"
  | "previews"
  | "comment"
  | "lighthouse"
  | "tracking"
  | "vitals";

type Box = { x: number; y: number; w: number; h: number };
type RectExtra = Partial<Extract<Shape, { type: "rect" }>>;

/*
 * One small screen per tool the site is actually built with, drawn with the
 * same conventions as a project's own mockup (app/mockups/shapes.ts): the
 * Tone palette, margins as clamped percentages of the box, and a single
 * accent per screen on the thing that tool is about.
 */
export const buildPipelineScreen = (
  tool: PipelineTool,
  W: number,
  H: number,
): Shape[] => {
  const shapes: Shape[] = [];
  const m = Math.min(W, H);
  const p = pct(W, 9, 5, 12);
  const sw = pct(m, 2, 1.2, 2.4);
  const rx = pct(m, 3, 1.5, 4);

  const rect = (
    x: number,
    y: number,
    w: number,
    h: number,
    fill: Tone,
    extra: RectExtra = {},
  ) =>
    shapes.push({
      type: "rect",
      x,
      y,
      w: Math.max(0, w),
      h: Math.max(0, h),
      fill,
      ...extra,
    });
  const outline = (x: number, y: number, w: number, h: number, r = rx) =>
    shapes.push({
      type: "rect",
      x,
      y,
      w: Math.max(0, w),
      h: Math.max(0, h),
      rx: r,
      stroke: "bar2",
      strokeWidth: sw,
    });
  const dot = (
    cx: number,
    cy: number,
    r: number,
    fill: Tone,
    extra: Partial<Extract<Shape, { type: "circle" }>> = {},
  ) =>
    shapes.push({ type: "circle", cx, cy, r: Math.max(0, r), fill, ...extra });
  const path = (d: string, stroke: Tone, width = sw, draw = false) =>
    shapes.push({ type: "path", d, stroke, strokeWidth: width, draw });
  /** A text line: a rounded bar of the given tone. */
  const line = (
    x: number,
    y: number,
    w: number,
    tone: Tone,
    order?: number,
  ) => {
    const lh = clamp(m / 14, 2, 4);
    rect(x, y - lh / 2, w, lh, tone, { rx: lh / 2, order });
  };
  const tick = (x: number, y: number, s: number, tone: Tone) =>
    path(
      `M${x} ${y} L${x + s * 0.4} ${y + s * 0.4} L${x + s} ${y - s * 0.5}`,
      tone,
      sw * 1.2,
    );
  const cross = (x: number, y: number, s: number, tone: Tone) =>
    path(
      `M${x} ${y - s / 2} L${x + s} ${y + s / 2} M${x + s} ${y - s / 2} L${x} ${y + s / 2}`,
      tone,
      sw * 1.2,
    );
  /** A full ring as two half arcs, starting at the top. */
  const ring = (cx: number, cy: number, r: number, tone: Tone, width = sw) =>
    path(
      `M${cx} ${cy - r} A${r} ${r} 0 1 1 ${cx} ${cy + r} A${r} ${r} 0 1 1 ${cx} ${cy - r}`,
      tone,
      width,
    );
  /** `share` (0..1) of a ring, clockwise from the top, like a score gauge. */
  const arc = (
    cx: number,
    cy: number,
    r: number,
    share: number,
    tone: Tone,
  ) => {
    const a = share * 2 * Math.PI - Math.PI / 2;
    const ex = cx + r * Math.cos(a);
    const ey = cy + r * Math.sin(a);
    path(
      `M${cx} ${cy - r} A${r} ${r} 0 ${share > 0.5 ? 1 : 0} 1 ${ex} ${ey}`,
      tone,
      sw * 1.3,
    );
  };

  /** A browser window: header strip and three dots; returns the page area. */
  const browser = (x = 0, y = 0, w = W, h = H): Box => {
    const nh = pct(h, 16, 7, 14);
    rect(x, y, w, h, "surf", { rx: x || y ? rx : 0 });
    rect(x, y, w, nh, "head", { rx: x || y ? rx : 0 });
    const d = nh * 0.16;
    for (let i = 0; i < 3; i++)
      dot(x + p * 0.6 + d + i * d * 3, y + nh / 2, d, "bar2");
    return {
      x: x + p * 0.8,
      y: y + nh + p * 0.6,
      w: w - p * 1.6,
      h: h - nh - p * 1.2,
    };
  };
  /** The terminal panel the "terminal" mockup kind uses; returns its body. */
  const terminal = (): Box => {
    rect(p * 0.5, p * 0.5, W - p, H - p, "head", { rx: rx * 1.5 });
    const d = clamp(m / 28, 1.5, 3);
    for (let i = 0; i < 3; i++)
      dot(p + d + i * d * 3, p * 0.5 + d * 2.2, d, "bar2");
    const top = p * 0.5 + d * 4.4;
    return { x: p * 1.1, y: top, w: W - p * 2.2, h: H - top - p };
  };
  /** Evenly spaced row centers inside a box. */
  const rows = (box: Box, count: number) =>
    Array.from(
      { length: count },
      (_, i) => box.y + (box.h * (i + 0.5)) / count,
    );

  rect(0, 0, W, H, "surf");
  const page: Box = { x: p, y: p, w: W - p * 2, h: H - p * 2 };
  const cx = W / 2;
  const cy = H / 2;

  switch (tool) {
    /* Data */
    case "graphql": {
      const bw = page.w * 0.1;
      const top = page.y + page.h * 0.08;
      const bottom = page.y + page.h * 0.92;
      const brace = (x: number, dir: 1 | -1) =>
        path(
          `M${x + bw * dir} ${top} L${x} ${top} L${x} ${bottom} L${x + bw * dir} ${bottom} M${x - bw * 0.6 * dir} ${(top + bottom) / 2} L${x} ${(top + bottom) / 2}`,
          "bar2",
        );
      brace(page.x + bw * 0.6, 1);
      brace(page.x + page.w - bw * 0.6, -1);
      const lx = page.x + bw * 1.8;
      const lw = page.w - bw * 3.6;
      const ys = rows({ ...page, y: top, h: bottom - top }, 4);
      line(lx, ys[0], lw * 0.5, "ink", 0);
      line(lx + lw * 0.15, ys[1], lw * 0.7, "acc", 0.25);
      line(lx + lw * 0.15, ys[2], lw * 0.55, "bar", 0.5);
      line(lx + lw * 0.15, ys[3], lw * 0.4, "bar", 0.75);
      break;
    }
    case "repos": {
      const gap = p * 0.6;
      const w = (page.w - gap) / 2;
      const h = (page.h - gap) / 2;
      for (let i = 0; i < 4; i++) {
        const x = page.x + (i % 2) * (w + gap);
        const y = page.y + Math.floor(i / 2) * (h + gap);
        outline(x, y, w, h);
        line(x + p * 0.5, y + h * 0.4, w * 0.5, "ink", i / 4);
        line(x + p * 0.5, y + h * 0.7, w * 0.35, "bar", i / 4);
        dot(
          x + w - p * 0.6,
          y + h * 0.4,
          clamp(m / 30, 1.5, 3),
          i === 1 ? "acc" : "bar2",
          i === 1 ? { loop: "pulse" } : {},
        );
      }
      break;
    }
    case "rebuild": {
      /* A refresh arrow: an arc nearly all the way round, head at its end. */
      const r = Math.min(page.w, page.h) * 0.4;
      const start = -Math.PI / 2 + 0.6;
      const end = start + 2 * Math.PI - 1.2;
      const at = (a: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      const [sx, sy] = at(start);
      const [ex, ey] = at(end);
      path(`M${sx} ${sy} A${r} ${r} 0 1 1 ${ex} ${ey}`, "acc", sw * 1.2);
      const tx = -Math.sin(end);
      const ty = Math.cos(end);
      const a = r * 0.38;
      const back = (side: 1 | -1) =>
        `${ex - tx * a + side * ty * a * 0.6} ${ey - ty * a - side * tx * a * 0.6}`;
      path(`M${back(1)} L${ex} ${ey} L${back(-1)}`, "acc", sw * 1.2);
      dot(cx, cy, r * 0.2, "bar2", { loop: "pulse" });
      break;
    }

    /* Checks */
    case "tsOnly": {
      const body = terminal();
      const s = clamp(body.h / 7, 2.5, 6);
      rows(body, 4).forEach((y, i) => {
        const fail = i === 2;
        rect(body.x, y - s / 2, s, s, fail ? "bar2" : "ink", { rx: s * 0.2 });
        line(
          body.x + s * 1.8,
          y,
          body.w * (fail ? 0.4 : 0.55 - i * 0.05),
          fail ? "bar2" : "bar",
          i / 4,
        );
        if (fail) cross(body.x + body.w - s, y, s, "acc");
      });
      break;
    }
    case "lint": {
      const body = terminal();
      const ys = rows(body, 4);
      const indent = [0, 0.12, 0.12, 0];
      const width = [0.6, 0.7, 0.45, 0.3];
      ys.forEach((y, i) =>
        line(
          body.x + body.w * indent[i],
          y,
          body.w * width[i],
          i === 1 ? "ink" : "bar",
          i / 4,
        ),
      );
      const x0 = body.x + body.w * 0.12;
      const x1 = x0 + body.w * 0.7;
      const y = ys[1] + body.h / 8;
      const step = (x1 - x0) / 8;
      const amp = clamp(body.h / 30, 0.8, 1.6);
      let d = `M${x0} ${y}`;
      for (let i = 1; i <= 8; i++)
        d += ` L${x0 + step * i} ${y + (i % 2 ? amp : -amp)}`;
      path(d, "acc", sw);
      break;
    }
    case "vitest": {
      const body = terminal();
      const s = clamp(body.h / 7, 2.5, 6);
      const ys = rows({ ...body, h: body.h * 0.78 }, 3);
      ys.forEach((y, i) => {
        tick(body.x, y, s, "acc");
        line(body.x + s * 1.8, y, body.w * (0.6 - i * 0.1), "bar", i / 3);
      });
      rect(body.x, body.y + body.h * 0.9, body.w, clamp(m / 24, 2, 3), "acc", {
        rx: 1,
        opacity: 0.6,
      });
      break;
    }

    /* Build */
    case "next": {
      const tx = page.x + page.w * 0.12;
      const ys = rows(page, 3);
      dot(tx, page.y + page.h * 0.05, clamp(m / 22, 2, 3.5), "ink");
      path(`M${tx} ${page.y + page.h * 0.05} L${tx} ${ys[2]}`, "bar2");
      const sheetW = page.w * 0.6;
      const sheetH = (page.h / 3) * 0.72;
      ys.forEach((y, i) => {
        const sx = page.x + page.w * 0.36;
        path(`M${tx} ${y} L${sx} ${y}`, "bar2");
        rect(sx, y - sheetH / 2, sheetW, sheetH, i === 0 ? "acc" : "bar2", {
          rx: rx * 0.6,
          order: i / 3,
          opacity: i === 0 ? 1 : 0.8,
        });
        line(sx + sheetW * 0.15, y, sheetW * 0.5, "surf");
      });
      break;
    }
    case "mockups": {
      /* SVG: a curve with its anchors and handles, as in a vector editor. */
      const x0 = page.x + page.w * 0.05;
      const x1 = page.x + page.w * 0.95;
      const y0 = page.y + page.h * 0.8;
      const y1 = page.y + page.h * 0.25;
      const c0x = page.x + page.w * 0.35;
      const c1x = page.x + page.w * 0.6;
      const cTop = page.y + page.h * 0.02;
      path(
        `M${x0} ${y0} C${c0x} ${cTop} ${c1x} ${page.y + page.h} ${x1} ${y1}`,
        "acc",
        sw * 1.3,
      );
      path(
        `M${x0} ${y0} L${c0x} ${cTop} M${x1} ${y1} L${c1x} ${page.y + page.h}`,
        "bar2",
        sw * 0.7,
      );
      const s = clamp(m / 12, 3, 6);
      [
        [x0, y0],
        [x1, y1],
      ].forEach(([x, y]) => rect(x - s / 2, y - s / 2, s, s, "ink"));
      [
        [c0x, cTop],
        [c1x, page.y + page.h],
      ].forEach(([x, y]) => dot(x, y, s * 0.4, "bar2"));
      break;
    }
    case "bundle": {
      /* A bundle treemap: one big chunk, the rest split smaller and smaller. */
      const g = Math.max(1, p * 0.25);
      const w1 = page.w * 0.55;
      rect(page.x, page.y, w1 - g, page.h, "bar", { rx: rx * 0.6, order: 0 });
      const rx2 = page.x + w1;
      const w2 = page.w - w1;
      const h1 = page.h * 0.55;
      rect(rx2, page.y, w2, h1 - g, "acc", { rx: rx * 0.6, order: 0.3 });
      rect(rx2, page.y + h1, w2 * 0.6 - g, page.h - h1, "bar2", {
        rx: rx * 0.6,
        order: 0.6,
      });
      rect(
        rx2 + w2 * 0.6,
        page.y + h1,
        w2 * 0.4,
        (page.h - h1) / 2 - g / 2,
        "bar2",
        { rx: rx * 0.4, order: 0.8, opacity: 0.7 },
      );
      rect(
        rx2 + w2 * 0.6,
        page.y + h1 + (page.h - h1) / 2 + g / 2,
        w2 * 0.4,
        (page.h - h1) / 2 - g / 2,
        "bar2",
        { rx: rx * 0.4, order: 0.9, opacity: 0.5 },
      );
      break;
    }

    /* Deploy */
    case "pages": {
      const body = browser();
      line(body.x, body.y + body.h * 0.15, body.w * 0.6, "ink", 0);
      line(body.x, body.y + body.h * 0.45, body.w * 0.8, "bar", 0.3);
      line(body.x, body.y + body.h * 0.65, body.w * 0.5, "bar", 0.5);
      rect(
        body.x,
        body.y + body.h * 0.8,
        body.w * 0.3,
        clamp(body.h / 5, 3, 7),
        "acc",
        { rx: rx, order: 0.8 },
      );
      break;
    }
    case "previews": {
      /* A preview window in front of production's. */
      const off = p * 0.8;
      const w = W - off * 2;
      const h = H - off * 1.8;
      outline(off * 1.6, off * 0.4, w, h);
      const front = browser(off * 0.4, off * 1.4, w, h);
      outline(off * 0.4, off * 1.4, w, h);
      const nh = pct(h, 16, 7, 14);
      rect(
        off * 0.4 + w * 0.42,
        off * 1.4 + nh * 0.22,
        w * 0.22,
        nh * 0.56,
        "acc",
        { rx: nh * 0.28 },
      );
      line(front.x, front.y + front.h * 0.3, front.w * 0.6, "ink");
      line(front.x, front.y + front.h * 0.7, front.w * 0.4, "bar");
      break;
    }
    case "comment": {
      /* A PR comment: avatar, a bubble with the preview link and the scores. */
      const ar = clamp(m / 12, 2.5, 5);
      dot(page.x + ar, page.y + ar, ar, "bar2");
      const bx = page.x + ar * 3;
      const bw = page.w - ar * 3;
      const bh = page.h * 0.9;
      outline(bx, page.y, bw, bh);
      path(
        `M${bx} ${page.y + ar} L${bx - ar * 0.9} ${page.y + ar * 1.6} L${bx} ${page.y + ar * 2.2}`,
        "bar2",
      );
      line(bx + p * 0.5, page.y + bh * 0.25, bw * 0.55, "acc");
      const r = Math.min(bw / 11, bh / 6);
      for (let i = 0; i < 4; i++)
        ring(
          bx + p * 0.5 + r + i * r * 2.6,
          page.y + bh * 0.65,
          r,
          "bar2",
          sw * 0.8,
        );
      break;
    }

    /* Measure */
    case "lighthouse": {
      /* The four category gauges; the first one's score is drawn. */
      const r = Math.min(page.w / 10.5, page.h / 3.2);
      [0.96, 0.92, 0.96, 1].forEach((score, i) => {
        const x = page.x + page.w * ((i + 0.5) / 4);
        ring(x, cy, r, "bar2", sw * 1.1);
        if (i === 0) arc(x, cy, r, score, "acc");
        line(x - r * 0.45, cy, r * 0.9, i === 0 ? "acc" : "bar");
      });
      break;
    }
    case "tracking": {
      const n = W > 90 ? 7 : 5;
      const gap = Math.max(1.5, page.w / (n * 4));
      const bw = (page.w - gap * (n - 1)) / n;
      const heights = [0.35, 0.55, 0.45, 0.8, 0.6, 0.9, 0.5];
      for (let i = 0; i < n; i++) {
        const h = page.h * heights[i];
        const hot = i === n - 2;
        rect(
          page.x + i * (bw + gap),
          page.y + page.h - h,
          bw,
          h,
          hot ? "acc" : "bar2",
          { rx: bw * 0.2, order: i / n, loop: hot ? undefined : "wave" },
        );
      }
      break;
    }
    case "vitals": {
      const ty = page.y + page.h * 0.35;
      path(
        `M${page.x} ${ty} L${page.x + page.w} ${ty}`,
        "bar2",
        sw * 0.7,
        true,
      );
      const pts = [0.8, 0.6, 0.7, 0.45, 0.55, 0.4, 0.5];
      const step = page.w / (pts.length - 1);
      const d = pts
        .map(
          (v, i) =>
            `${i ? "L" : "M"}${page.x + i * step} ${page.y + page.h * v}`,
        )
        .join(" ");
      path(d, "acc", sw * 1.2);
      dot(
        page.x + page.w,
        page.y + page.h * pts[pts.length - 1],
        clamp(m / 18, 2, 3.5),
        "acc",
        { loop: "pulse" },
      );
      break;
    }
  }

  return shapes;
};
