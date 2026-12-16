"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../../utils/useMediaQuery";
import {
  axis,
  BEAMS,
  beamMatrix,
  beamStart,
  multiply,
  quat,
  sceneMatrix,
  type Vec3,
} from "./triangle";
import { createRenderer, type FaceColours, type Rgb } from "./renderer";
import { Canvas } from "./ScrollScene.styles";
import {
  SCENE_SLOT_HERO,
  SCENE_SLOT_END,
  PROJECTS,
  SITE_FOOTER,
  LOCATOR_DIGITS,
} from "./scene-ids";

const INTRO_DELAY = 0.35;
const INTRO_STAGGER = 0.18;
const INTRO_DURATION = 1.5;
const INTRO_END = INTRO_DELAY + 2 * INTRO_STAGGER + INTRO_DURATION;
/**
 * How the triangle comes apart as the hero scrolls away. Several ways to
 * compare on a preview with ?triangle=<name>; the first is the default.
 * - slide: no camera move; each beam slides out along its own axis, the
 *   same gesture as the menu button.
 * - stagger: the same slide, one beam after another, with a slight turn.
 * - turn: the camera alone swings off the one angle that closes it.
 * - orbit: the camera swings and the beams drift apart and spin a little.
 */
const VARIANTS = ["slide", "stagger", "turn", "orbit"] as const;
type Variant = (typeof VARIANTS)[number];

const readVariant = (): Variant => {
  const asked = new URLSearchParams(window.location.search).get("triangle");
  return VARIANTS.find((name) => name === asked) ?? VARIANTS[0];
};

/** Each beam's own axis in the model: x, then y, then z. */
const AXES: Vec3[] = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

/** How far, in model units, a beam slides out at most (L is 100). */
const SLIDE = 46;
/** Damping of the scroll progress: a little lag reads as weight, not jitter. */
const SETTLE = 0.12;

const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const easeInOut = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOutExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* Colours: three visible faces (top, side, front) plus the hidden ones */
const hex = (value: string): Rgb => {
  const n = parseInt(value.replace("#", "").slice(0, 6), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
const mix = (a: Rgb, b: Rgb, k: number): Rgb => [
  lerp(a[0], b[0], k),
  lerp(a[1], b[1], k),
  lerp(a[2], b[2], k),
];

/** Face order: ±x side, ±y top, ±z front (opposite faces share a colour). */
const faces = (top: Rgb, side: Rgb, front: Rgb): FaceColours => [
  side,
  side,
  top,
  top,
  front,
  front,
];
const MONO_DARK = faces(hex("#EDECE6"), hex("#8A8880"), hex("#2E2E2B"));
const MONO_LIGHT = faces(hex("#9A948A"), hex("#3F3B36"), hex("#1C1B19"));

type Anchor = { x: number; y: number; size: number };

const anchorOf = (element: Element | null): Anchor | null => {
  if (!element) return null;
  const r = element.getBoundingClientRect();
  return {
    x: r.left + r.width / 2,
    y: r.top + r.height / 2,
    size: Math.min(r.width, r.height * 1.1),
  };
};

/**
 * Directs the page while it scrolls: reveals each project (--p, --q), sets the
 * accent of the project in view, runs the locator's counter, and draws the
 * impossible triangle (WebGL): scrolling out of the hero reveals its trick,
 * and it closes again in the footer.
 */
export const ScrollScene = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof requestAnimationFrame === "undefined") return;
    const renderer = createRenderer(canvas);
    if (!renderer) return;

    const reduced = prefersReducedMotion();
    const html = document.documentElement;
    html.dataset.scene = "on";

    window.addEventListener("resize", renderer.resize);

    /* Mostly a swing around the screen's vertical, with a little lean */
    const orbitAxis = axis(0.25, 1);
    const finaleAxis = axis(1, -0.6);
    const starts = BEAMS.map((beam) => beamStart(beam.home, beam.from));

    const t0 = performance.now();
    let colours: FaceColours = MONO_DARK.map((c) => [...c]) as FaceColours;
    let pulse = 0;
    let lastActive = -2;
    let introPulsed = false;
    let frame = 0;
    let eased = 0;
    const variant = readVariant();
    let lastCovered = -1;

    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      const vh = window.innerHeight;

      /* Intro: the three beams fly in and lock */
      const intro = BEAMS.map((_, i) =>
        reduced
          ? 1
          : easeOutExpo(
              clamp((t - INTRO_DELAY - i * INTRO_STAGGER) / INTRO_DURATION),
            ),
      );
      const assembled = reduced || t > INTRO_END;
      if (assembled && !introPulsed) {
        introPulsed = true;
        pulse = reduced ? 0 : 1;
      }

      /* Projects: reveal progress, and which one is in the middle */
      const cases = [...document.querySelectorAll<HTMLElement>("[data-case]")];
      const centres = cases.map((element) => {
        const rect = (
          element.querySelector("[data-frame]") ?? element
        ).getBoundingClientRect();
        if (!reduced) {
          const p = clamp((vh - rect.top) / (vh * 0.55));
          const q = clamp((vh - rect.top) / (vh / 2 + rect.height / 2));
          element.style.setProperty("--p", p.toFixed(3));
          element.style.setProperty("--q", q.toFixed(3));
        }
        return rect.top + rect.height / 2;
      });
      let index = -1;
      centres.forEach((centre, i) => {
        if (centre <= vh / 2) index = i;
      });
      const frac =
        index >= 0 && index < centres.length - 1
          ? clamp(
              (vh / 2 - centres[index]) / (centres[index + 1] - centres[index]),
            )
          : 0;

      /* Counter and accent while the projects section is in view */
      const projects = document
        .getElementById(PROJECTS)
        ?.getBoundingClientRect();
      const inProjects =
        !!projects && projects.top < vh / 2 && projects.bottom > vh / 2;
      const active = inProjects
        ? Math.max(0, frac < 0.5 ? index : index + 1)
        : -1;
      if (active !== lastActive) {
        lastActive = active;
        if (active >= 0 && cases[active]) {
          html.style.setProperty(
            "--scene-accent",
            cases[active].dataset.accent ?? "",
          );
          document
            .getElementById(LOCATOR_DIGITS)
            ?.style.setProperty("transform", `translateY(${-active * 1.3}em)`);
        } else {
          html.style.removeProperty("--scene-accent");
        }
      }

      /* Where the triangle is: the hero, then the footer */
      const heroAnchor = anchorOf(document.getElementById(SCENE_SLOT_HERO));
      const endAnchor = anchorOf(document.getElementById(SCENE_SLOT_END));
      if (!heroAnchor) {
        frame = requestAnimationFrame(tick);
        return;
      }

      /*
       * The trick, revealed by scrolling: while Projects slides up over the
       * (pinned) hero, it comes apart (see VARIANTS for how). Scrolling back
       * closes it.
       */
      const projectsTop = document.getElementById(PROJECTS)?.offsetTop ?? vh;
      const raw = reduced
        ? 0
        : clamp(window.scrollY / Math.max(1, projectsTop * 0.75));
      /* Eases towards the scroll instead of jumping with every wheel step */
      eased += (raw - eased) * (reduced ? 1 : SETTLE);
      if (Math.abs(raw - eased) < 0.0005) eased = raw;
      const h = easeInOut(eased);
      const footerTop =
        document.getElementById(SITE_FOOTER)?.getBoundingClientRect().top ??
        Infinity;
      /* In the footer it comes back, closing again as it lands */
      const f =
        reduced || !endAnchor
          ? 0
          : easeInOut(clamp((vh - footerTop) / (vh * 0.85)));
      const apart = h * (1 - f);

      let x = heroAnchor.x;
      let y = heroAnchor.y;
      /* Seen from the side its beams reach further: it shrinks to stay in its slot */
      const turns = variant === "turn" || variant === "orbit";
      let size = heroAnchor.size * lerp(1, turns ? 0.7 : 0.82, h);
      if (endAnchor && f > 0) {
        /* From just above the screen, not from wherever the hero went */
        y = Math.max(y, -size);
        x = lerp(x, endAnchor.x, f);
        y = lerp(y, endAnchor.y, f);
        size = lerp(size, endAnchor.size, f);
      }

      const beams = BEAMS.map((beam, i) => {
        const k = intro[i];
        const landed = beam.home.map((v, j) => lerp(starts[i][j], v, k));
        let slide = 0;
        let drift = 0;
        let spinBy = 0;
        if (variant === "slide") slide = apart;
        if (variant === "stagger")
          slide = easeInOut(clamp((apart - i * 0.18) / 0.64));
        if (variant === "orbit") {
          drift = apart * 0.1;
          spinBy = apart * 0.18;
        }
        const position = landed.map(
          (v, j) =>
            v +
            AXES[i][j] * slide * SLIDE +
            (starts[i][j] - beam.home[j]) * drift * k,
        ) as Vec3;
        const spin = beam.spin.map(
          (angle) => angle * (1 - k) + angle * spinBy,
        ) as Vec3;
        return beamMatrix(position, spin);
      });

      const orbit =
        variant === "turn"
          ? apart * 1.5
          : variant === "orbit"
            ? apart * 1.25
            : variant === "stagger"
              ? apart * 0.35
              : 0;
      const rotation = [
        quat(finaleAxis, f * Math.PI * 2),
        quat(orbitAxis, orbit),
      ].reduce(multiply);

      /* Colour: the page's own ink, light or dark */
      const target = html.classList.contains("light-theme")
        ? MONO_LIGHT
        : MONO_DARK;
      colours = colours.map((c, i) => mix(c, target[i], 0.08)) as FaceColours;

      pulse *= 0.9;
      if (pulse < 0.001) pulse = 0;
      renderer.draw(
        sceneMatrix(x, y, size * (1 + pulse * 0.12), rotation),
        beams,
        colours,
      );
      /*
       * The canvas sits over the whole page, so the hero's triangle would
       * float over Projects as it slides up: clip it to above Projects' top
       * edge instead, so Projects covers it like it covers the rest of the
       * hero. In the footer it's drawn over the footer itself, unclipped.
       */
      const covered =
        f > 0 || !projects ? 0 : Math.round(clamp(vh - projects.top, 0, vh));
      if (covered !== lastCovered) {
        lastCovered = covered;
        canvas.style.clipPath = covered ? `inset(0 0 ${covered}px 0)` : "";
      }
      canvas.setAttribute("data-ready", "");

      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", renderer.resize);
      delete html.dataset.scene;
      html.style.removeProperty("--scene-accent");
    };
  }, []);

  return (
    <>
      <Canvas ref={canvasRef} aria-hidden="true" />
    </>
  );
};
