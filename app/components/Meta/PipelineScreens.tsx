import type { ReactNode } from "react";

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

/** The canvas every screen is drawn on: the frames are always 4:3. */
export const SCREEN_VIEWBOX = "0 0 120 90";

/*
 * One small screen per tool the site is built with, as plain SVG: the
 * browser scales it to its frame, strokes stay a constant width
 * (vector-effect, in the frame's styles) and the tones are the shared
 * mockup classes, so themes apply. Each keeps one accent (fill-acc,
 * stroke-acc) on what that tool is about — what the stage highlight lights.
 */
export const SCREENS: Record<PipelineTool, ReactNode> = {
  graphql: (
    <>
      <path
        d="M26.5 16.3 L16.7 16.3 L16.7 73.7 L26.5 73.7 M10.8 45 L16.7 45"
        className="stroke-bar2"
        strokeWidth={1.5}
      />
      <path
        d="M93.5 16.3 L103.3 16.3 L103.3 73.7 L93.5 73.7 M109.2 45 L103.3 45"
        className="stroke-bar2"
        strokeWidth={1.5}
      />
      <rect
        x={28.5}
        y={21.5}
        width={31.5}
        height={4}
        rx={2}
        className="fill-ink"
      />
      <rect
        x={38}
        y={35.8}
        width={44.1}
        height={4}
        rx={2}
        className="fill-acc"
      />
      <rect
        x={38}
        y={50.2}
        width={34.6}
        height={4}
        rx={2}
        className="fill-bar"
      />
      <rect
        x={38}
        y={64.5}
        width={25.2}
        height={4}
        rx={2}
        className="fill-bar"
      />
    </>
  ),
  repos: (
    <>
      <rect
        x={10.8}
        y={10.8}
        width={46}
        height={31}
        rx={2.7}
        className="stroke-bar2"
        strokeWidth={1.5}
      />
      <rect
        x={16.2}
        y={21.2}
        width={23}
        height={4}
        rx={2}
        className="fill-ink"
      />
      <rect
        x={16.2}
        y={30.5}
        width={16.1}
        height={4}
        rx={2}
        className="fill-bar"
      />
      <circle cx={50.3} cy={23.2} r={3} className="fill-bar2" />
      <rect
        x={63.2}
        y={10.8}
        width={46}
        height={31}
        rx={2.7}
        className="stroke-bar2"
        strokeWidth={1.5}
      />
      <rect
        x={68.6}
        y={21.2}
        width={23}
        height={4}
        rx={2}
        className="fill-ink"
      />
      <rect
        x={68.6}
        y={30.5}
        width={16.1}
        height={4}
        rx={2}
        className="fill-bar"
      />
      <circle cx={102.7} cy={23.2} r={3} className="fill-acc" />
      <rect
        x={10.8}
        y={48.2}
        width={46}
        height={31}
        rx={2.7}
        className="stroke-bar2"
        strokeWidth={1.5}
      />
      <rect
        x={16.2}
        y={58.6}
        width={23}
        height={4}
        rx={2}
        className="fill-ink"
      />
      <rect
        x={16.2}
        y={67.9}
        width={16.1}
        height={4}
        rx={2}
        className="fill-bar"
      />
      <circle cx={50.3} cy={60.6} r={3} className="fill-bar2" />
      <rect
        x={63.2}
        y={48.2}
        width={46}
        height={31}
        rx={2.7}
        className="stroke-bar2"
        strokeWidth={1.5}
      />
      <rect
        x={68.6}
        y={58.6}
        width={23}
        height={4}
        rx={2}
        className="fill-ink"
      />
      <rect
        x={68.6}
        y={67.9}
        width={16.1}
        height={4}
        rx={2}
        className="fill-bar"
      />
      <circle cx={102.7} cy={60.6} r={3} className="fill-bar2" />
    </>
  ),
  rebuild: (
    <>
      <path
        d="M75.4 22.4 A27.4 27.4 0 1 1 44.6 22.4"
        className="stroke-acc"
        strokeWidth={2}
      />
      <path
        d="M32.4 23.1 L44.6 22.4 L39.5 33.4"
        className="stroke-acc"
        strokeWidth={2}
      />
      <circle cx={60} cy={45} r={5.5} className="fill-bar2" />
    </>
  ),
  tsOnly: (
    <>
      <rect
        x={5.4}
        y={5.4}
        width={109.2}
        height={79.2}
        rx={4.1}
        className="fill-head"
      />
      <circle cx={13.8} cy={12} r={3} className="fill-bar2" />
      <circle cx={22.8} cy={12} r={3} className="fill-bar2" />
      <circle cx={31.8} cy={12} r={3} className="fill-bar2" />
      <rect
        x={11.9}
        y={23.2}
        width={6}
        height={6}
        rx={1.2}
        className="fill-ink"
      />
      <rect
        x={22.7}
        y={24.2}
        width={52.9}
        height={4}
        rx={2}
        className="fill-bar"
      />
      <rect
        x={11.9}
        y={38.3}
        width={6}
        height={6}
        rx={1.2}
        className="fill-ink"
      />
      <rect
        x={22.7}
        y={39.3}
        width={48.1}
        height={4}
        rx={2}
        className="fill-bar"
      />
      <rect
        x={11.9}
        y={53.5}
        width={6}
        height={6}
        rx={1.2}
        className="fill-bar2"
      />
      <rect
        x={22.7}
        y={54.5}
        width={38.5}
        height={4}
        rx={2}
        className="fill-bar2"
      />
      <path
        d="M102.1 53.5 L108.1 59.5 M108.1 53.5 L102.1 59.5"
        className="stroke-acc"
        strokeWidth={2}
      />
      <rect
        x={11.9}
        y={68.6}
        width={6}
        height={6}
        rx={1.2}
        className="fill-ink"
      />
      <rect
        x={22.7}
        y={69.6}
        width={38.5}
        height={4}
        rx={2}
        className="fill-bar"
      />
    </>
  ),
  lint: (
    <>
      <rect
        x={5.4}
        y={5.4}
        width={109.2}
        height={79.2}
        rx={4.1}
        className="fill-head"
      />
      <circle cx={13.8} cy={12} r={3} className="fill-bar2" />
      <circle cx={22.8} cy={12} r={3} className="fill-bar2" />
      <circle cx={31.8} cy={12} r={3} className="fill-bar2" />
      <rect
        x={11.9}
        y={24.2}
        width={57.7}
        height={4}
        rx={2}
        className="fill-bar"
      />
      <rect
        x={23.4}
        y={39.3}
        width={67.4}
        height={4}
        rx={2}
        className="fill-ink"
      />
      <rect
        x={23.4}
        y={54.5}
        width={43.3}
        height={4}
        rx={2}
        className="fill-bar"
      />
      <rect
        x={11.9}
        y={69.6}
        width={28.9}
        height={4}
        rx={2}
        className="fill-bar"
      />
      <path
        d="M23.4 48.9 L31.8 50.5 L40.3 47.3 L48.7 50.5 L57.1 47.3 L65.5 50.5 L74 47.3 L82.4 50.5 L90.8 47.3"
        className="stroke-acc"
        strokeWidth={1.5}
      />
    </>
  ),
  vitest: (
    <>
      <rect
        x={5.4}
        y={5.4}
        width={109.2}
        height={79.2}
        rx={4.1}
        className="fill-head"
      />
      <circle cx={13.8} cy={12} r={3} className="fill-bar2" />
      <circle cx={22.8} cy={12} r={3} className="fill-bar2" />
      <circle cx={31.8} cy={12} r={3} className="fill-bar2" />
      <path
        d="M11.9 26.5 L14.3 28.9 L17.9 23.5"
        className="stroke-acc"
        strokeWidth={2}
      />
      <rect
        x={22.7}
        y={24.5}
        width={57.7}
        height={4}
        rx={2}
        className="fill-bar"
      />
      <path
        d="M11.9 42.2 L14.3 44.6 L17.9 39.2"
        className="stroke-acc"
        strokeWidth={2}
      />
      <rect
        x={22.7}
        y={40.2}
        width={48.1}
        height={4}
        rx={2}
        className="fill-bar"
      />
      <path
        d="M11.9 58 L14.3 60.4 L17.9 55"
        className="stroke-acc"
        strokeWidth={2}
      />
      <rect
        x={22.7}
        y={56}
        width={38.5}
        height={4}
        rx={2}
        className="fill-bar"
      />
      <rect
        x={11.9}
        y={73.1}
        width={96.2}
        height={3}
        rx={1}
        className="fill-acc"
        fillOpacity={0.6}
      />
    </>
  ),
  next: (
    <>
      <circle cx={22.6} cy={14.2} r={3.5} className="fill-ink" />
      <path
        d="M22.6 14.2 L22.6 67.8"
        className="stroke-bar2"
        strokeWidth={1.5}
      />
      <path
        d="M22.6 22.2 L46.2 22.2"
        className="stroke-bar2"
        strokeWidth={1.5}
      />
      <rect
        x={46.2}
        y={14}
        width={59}
        height={16.4}
        rx={1.6}
        className="fill-acc"
      />
      <rect
        x={55.1}
        y={20.2}
        width={29.5}
        height={4}
        rx={2}
        className="fill-surf"
      />
      <path d="M22.6 45 L46.2 45" className="stroke-bar2" strokeWidth={1.5} />
      <rect
        x={46.2}
        y={36.8}
        width={59}
        height={16.4}
        rx={1.6}
        className="fill-bar2"
        fillOpacity={0.8}
      />
      <rect
        x={55.1}
        y={43}
        width={29.5}
        height={4}
        rx={2}
        className="fill-surf"
      />
      <path
        d="M22.6 67.8 L46.2 67.8"
        className="stroke-bar2"
        strokeWidth={1.5}
      />
      <rect
        x={46.2}
        y={59.6}
        width={59}
        height={16.4}
        rx={1.6}
        className="fill-bar2"
        fillOpacity={0.8}
      />
      <rect
        x={55.1}
        y={65.8}
        width={29.5}
        height={4}
        rx={2}
        className="fill-surf"
      />
    </>
  ),
  mockups: (
    <>
      <path
        d="M15.7 65.5 C45.2 12.2 69.8 79.2 104.3 27.9"
        className="stroke-acc"
        strokeWidth={2}
      />
      <path
        d="M15.7 65.5 L45.2 12.2 M104.3 27.9 L69.8 79.2"
        className="stroke-bar2"
        strokeWidth={1}
      />
      <rect x={12.7} y={62.5} width={6} height={6} className="fill-ink" />
      <rect x={101.3} y={24.9} width={6} height={6} className="fill-ink" />
      <circle cx={45.2} cy={12.2} r={2.4} className="fill-bar2" />
      <circle cx={69.8} cy={79.2} r={2.4} className="fill-bar2" />
    </>
  ),
  bundle: (
    <>
      <rect
        x={10.8}
        y={10.8}
        width={51.4}
        height={68.4}
        rx={1.6}
        className="fill-bar"
      />
      <rect
        x={64.9}
        y={10.8}
        width={44.3}
        height={34.9}
        rx={1.6}
        className="fill-acc"
      />
      <rect
        x={64.9}
        y={48.4}
        width={23.9}
        height={30.8}
        rx={1.6}
        className="fill-bar2"
      />
      <rect
        x={91.5}
        y={48.4}
        width={17.7}
        height={14}
        rx={1.1}
        className="fill-bar2"
        fillOpacity={0.7}
      />
      <rect
        x={91.5}
        y={65.2}
        width={17.7}
        height={14}
        rx={1.1}
        className="fill-bar2"
        fillOpacity={0.5}
      />
    </>
  ),
  pages: (
    <>
      <rect x={0} y={0} width={120} height={90} className="fill-surf" />
      <rect x={0} y={0} width={120} height={14} className="fill-head" />
      <circle cx={8.7} cy={7} r={2.2} className="fill-bar2" />
      <circle cx={15.4} cy={7} r={2.2} className="fill-bar2" />
      <circle cx={22.2} cy={7} r={2.2} className="fill-bar2" />
      <rect
        x={8.6}
        y={27.9}
        width={61.6}
        height={4}
        rx={2}
        className="fill-ink"
      />
      <rect
        x={8.6}
        y={46.8}
        width={82.2}
        height={4}
        rx={2}
        className="fill-bar"
      />
      <rect
        x={8.6}
        y={59.5}
        width={51.4}
        height={4}
        rx={2}
        className="fill-bar"
      />
      <rect
        x={8.6}
        y={70.9}
        width={30.8}
        height={7}
        rx={2.7}
        className="fill-acc"
      />
    </>
  ),
  previews: (
    <>
      <rect
        x={13.8}
        y={3.5}
        width={102.7}
        height={74.4}
        rx={2.7}
        className="stroke-bar2"
        strokeWidth={1.5}
      />
      <rect
        x={3.5}
        y={12.1}
        width={102.7}
        height={74.4}
        rx={2.7}
        className="fill-surf"
      />
      <rect
        x={3.5}
        y={12.1}
        width={102.7}
        height={11.9}
        rx={2.7}
        className="fill-head"
      />
      <circle cx={11.8} cy={18.1} r={1.9} className="fill-bar2" />
      <circle cx={17.6} cy={18.1} r={1.9} className="fill-bar2" />
      <circle cx={23.3} cy={18.1} r={1.9} className="fill-bar2" />
      <rect
        x={3.5}
        y={12.1}
        width={102.7}
        height={74.4}
        rx={2.7}
        className="stroke-bar2"
        strokeWidth={1.5}
      />
      <rect
        x={46.6}
        y={14.7}
        width={22.6}
        height={6.7}
        rx={3.3}
        className="fill-acc"
      />
      <rect
        x={12.1}
        y={43.4}
        width={51.3}
        height={4}
        rx={2}
        className="fill-ink"
      />
      <rect
        x={12.1}
        y={63.2}
        width={34.2}
        height={4}
        rx={2}
        className="fill-bar"
      />
    </>
  ),
  comment: (
    <>
      <circle cx={15.8} cy={15.8} r={5} className="fill-bar2" />
      <rect
        x={25.8}
        y={10.8}
        width={83.4}
        height={61.6}
        rx={2.7}
        className="stroke-bar2"
        strokeWidth={1.5}
      />
      <path
        d="M25.8 15.8 L21.3 18.8 L25.8 21.8"
        className="stroke-bar2"
        strokeWidth={1.5}
      />
      <rect
        x={31.2}
        y={24.2}
        width={45.9}
        height={4}
        rx={2}
        className="fill-acc"
      />
      <path
        d="M38.8 43.2 A7.6 7.6 0 1 1 38.8 58.4 A7.6 7.6 0 1 1 38.8 43.2"
        className="stroke-bar2"
        strokeWidth={1.5}
      />
      <path
        d="M58.5 43.2 A7.6 7.6 0 1 1 58.5 58.4 A7.6 7.6 0 1 1 58.5 43.2"
        className="stroke-bar2"
        strokeWidth={1.5}
      />
      <path
        d="M78.2 43.2 A7.6 7.6 0 1 1 78.2 58.4 A7.6 7.6 0 1 1 78.2 43.2"
        className="stroke-bar2"
        strokeWidth={1.5}
      />
      <path
        d="M97.9 43.2 A7.6 7.6 0 1 1 97.9 58.4 A7.6 7.6 0 1 1 97.9 43.2"
        className="stroke-bar2"
        strokeWidth={1.5}
      />
    </>
  ),
  lighthouse: (
    <>
      <path
        d="M23.1 35.6 A9.4 9.4 0 1 1 23.1 54.4 A9.4 9.4 0 1 1 23.1 35.6"
        className="stroke-bar2"
        strokeWidth={1.5}
      />
      <path
        d="M23.1 35.6 A9.4 9.4 0 1 1 20.8 35.9"
        className="stroke-acc"
        strokeWidth={2}
      />
      <rect
        x={18.9}
        y={43}
        width={8.4}
        height={4}
        rx={2}
        className="fill-acc"
      />
      <path
        d="M47.7 35.6 A9.4 9.4 0 1 1 47.7 54.4 A9.4 9.4 0 1 1 47.7 35.6"
        className="stroke-bar2"
        strokeWidth={1.5}
      />
      <rect
        x={43.5}
        y={43}
        width={8.4}
        height={4}
        rx={2}
        className="fill-bar"
      />
      <path
        d="M72.3 35.6 A9.4 9.4 0 1 1 72.3 54.4 A9.4 9.4 0 1 1 72.3 35.6"
        className="stroke-bar2"
        strokeWidth={1.5}
      />
      <rect
        x={68.1}
        y={43}
        width={8.4}
        height={4}
        rx={2}
        className="fill-bar"
      />
      <path
        d="M96.9 35.6 A9.4 9.4 0 1 1 96.9 54.4 A9.4 9.4 0 1 1 96.9 35.6"
        className="stroke-bar2"
        strokeWidth={1.5}
      />
      <rect
        x={92.7}
        y={43}
        width={8.4}
        height={4}
        rx={2}
        className="fill-bar"
      />
    </>
  ),
  tracking: (
    <>
      <rect
        x={10.8}
        y={55.3}
        width={11}
        height={23.9}
        rx={2.2}
        className="fill-bar2"
      />
      <rect
        x={25.4}
        y={41.6}
        width={11}
        height={37.6}
        rx={2.2}
        className="fill-bar2"
      />
      <rect
        x={39.9}
        y={48.4}
        width={11}
        height={30.8}
        rx={2.2}
        className="fill-bar2"
      />
      <rect
        x={54.5}
        y={24.5}
        width={11}
        height={54.7}
        rx={2.2}
        className="fill-bar2"
      />
      <rect
        x={69}
        y={38.2}
        width={11}
        height={41}
        rx={2.2}
        className="fill-bar2"
      />
      <rect
        x={83.6}
        y={17.6}
        width={11}
        height={61.6}
        rx={2.2}
        className="fill-acc"
      />
      <rect
        x={98.2}
        y={45}
        width={11}
        height={34.2}
        rx={2.2}
        className="fill-bar2"
      />
    </>
  ),
  vitals: (
    <>
      <path
        d="M10.8 34.7 L109.2 34.7"
        className="stroke-bar2"
        strokeWidth={1}
      />
      <path
        d="M10.8 65.5 L27.2 51.8 L43.6 58.7 L60 41.6 L76.4 48.4 L92.8 38.2 L109.2 45"
        className="stroke-acc"
        strokeWidth={2}
      />
      <circle cx={109.2} cy={45} r={3.5} className="fill-acc" />
    </>
  ),
};
