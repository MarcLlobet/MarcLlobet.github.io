"use client";

import styled, { css, keyframes } from "styled-components";
import { mono } from "../../styles";

export const Figure = styled.figure`
  margin: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  inline-size: 100%;
  min-inline-size: 0;
  min-block-size: 0;

  @media (orientation: portrait) {
    align-items: flex-start;
  }
`;

/* The diagram's real, accessible content; the Matrix itself is aria-hidden. */
export const VisuallyHidden = styled.ol`
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
`;

/*
 * Sizes in rem. The container queries and the screens' own sizes are both
 * derived from these, so they agree on what fits.
 */
const CAPTION = 1.125; // a caption's line plus its gap to the screen
const STAGES = 5;
const DOT = 0.4375;
/** One row per stage: its label, then its screens. */
const ROWS = { label: 5.5, gap: 0.625, min: 4.5, max: 6.5 };
/** One column per stage: its label on top, then its screens. */
const COLUMNS = { head: 2, gap: 0.375, rowGap: 0.5, min: 3.25, max: 6.5 };
/** Columns with tool names but no screens: the label row and three names. */
const NAMES = { line: 0.875, gap: 0.375 };
/** Fewer screens than none: the stages and the rail only. */
const TIMELINE = -1;

const rem = (value: number) => `${Number(value.toFixed(4))}rem`;
const screenHeight = (width: number) => width * 0.75;

/** The room `n` screens per stage need at their smallest, in each layout. */
const rowsNeed = (n: number) => ({
  width: ROWS.label + n * (ROWS.min + ROWS.gap),
  height: STAGES * (screenHeight(ROWS.min) + CAPTION) + (STAGES - 1) * ROWS.gap,
});
const namesNeed = COLUMNS.head + 3 * (NAMES.line + NAMES.gap);
const columnsNeed = (n: number) => ({
  width: STAGES * COLUMNS.min + (STAGES - 1) * COLUMNS.gap,
  height:
    COLUMNS.head + n * (screenHeight(COLUMNS.min) + CAPTION + COLUMNS.rowGap),
});

export const Stage = styled.span`
  ${mono}
  position: relative;
  align-self: stretch;
  display: flex;
  align-items: center;
  color: var(--color-text);

  &::before {
    content: "";
    position: absolute;
    inline-size: ${rem(DOT)};
    block-size: ${rem(DOT)};
    border-radius: 50%;
    background: var(--color-accent);
  }

  /* The rail on to the next stage; the last one (four from the end, before its own three tools) has none. */
  &::after {
    content: "";
    position: absolute;
    background: var(--color-line-strong);
  }

  &:nth-last-child(4)::after {
    display: none;
  }
`;

export const Cell = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-inline-size: 0;
`;

/* The same bordered window a project's own mockup sits in, around a screen scaled to fit it. */
export const Frame = styled.div`
  position: relative;
  inline-size: 100%;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border-radius: var(--radius-m);
  border: 1px solid var(--color-line-strong);
  background: var(--mk-surf);

  path,
  [class^="stroke-"] {
    vector-effect: non-scaling-stroke;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
`;

export const Caption = styled.span`
  ${mono}
  line-height: 0.875rem;
  color: var(--color-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

/*
 * Tool j (0-based) shows while there's room for its screen; with no room
 * for screens all three names do, and below that (TIMELINE) none.
 */
const tools = (n: number) => {
  const shows = (j: number) => n === 0 || (n > 0 && n > j);
  return css`
    & ${Frame} {
      display: ${n > 0 ? "block" : "none"};
    }

    ${[0, 1, 2].map(
      (j) => css`
        & > [data-tool="${j}"] {
          display: ${shows(j) ? "flex" : "none"};
        }
      `,
    )}
  `;
};

/* One row per stage, the rail running down the label column. */
const rowsLayout = (n: number) => css`
  --rail-gap: ${rem(n > 0 ? ROWS.gap : 0.375)};
  --fw: min(
    ${rem(ROWS.max)},
    (100cqi - ${rem(ROWS.label + n * ROWS.gap)}) / ${Math.max(n, 1)},
    ((100cqb - ${rem((STAGES - 1) * ROWS.gap)}) / ${STAGES} - ${rem(CAPTION)}) *
      4 / 3
  );
  grid-template-columns: ${rem(ROWS.label)} ${n > 0
      ? `repeat(${n}, var(--fw))`
      : "repeat(3, minmax(0, max-content))"};
  grid-template-rows: none;
  grid-auto-flow: row;
  gap: var(--rail-gap) ${rem(n > 0 ? ROWS.gap : 1)};
  inline-size: fit-content;

  & > ${Stage} {
    justify-content: flex-start;
    padding-block: 0;
    padding-inline: 1rem 0.5rem;
    font-size: 0.6875rem;

    &::before {
      inset-inline-start: 0;
      inset-block-start: 50%;
      translate: 0 -50%;
    }

    &::after {
      inset-inline: calc(${rem(DOT / 2)} - 0.5px) auto;
      inset-block: 50% calc(-50% - var(--rail-gap));
      inline-size: 1px;
      block-size: auto;
    }
  }

  & ${Caption} {
    font-size: ${n > 0 ? "0.5625rem" : "0.625rem"};
    text-align: start;
  }

  ${tools(n)}
`;

/* One column per stage, the rail running along the label row. */
const columnsLayout = (n: number) => css`
  --rail-gap: ${rem(COLUMNS.gap)};
  --fw: min(
    ${rem(COLUMNS.max)},
    (100cqi - ${rem((STAGES - 1) * COLUMNS.gap)}) / ${STAGES},
    (
        (100cqb - ${rem(COLUMNS.head)}) / ${Math.max(n, 1)} -
          ${rem(CAPTION + COLUMNS.rowGap)}
      ) *
      4 / 3
  );
  grid-template-columns: repeat(
    ${STAGES},
    ${n > 0 ? "var(--fw)" : "minmax(0, 1fr)"}
  );
  grid-template-rows: ${rem(COLUMNS.head)} ${n === TIMELINE
      ? ""
      : `repeat(${n > 0 ? n : 3}, auto)`};
  grid-auto-flow: column;
  gap: ${rem(n > 0 ? COLUMNS.rowGap : NAMES.gap)} var(--rail-gap);
  inline-size: ${n > 0 ? "fit-content" : "100%"};

  & > ${Stage} {
    justify-content: center;
    padding-block: 1rem 0;
    padding-inline: 0;
    font-size: 0.5625rem;

    &::before {
      inset-inline-start: 50%;
      inset-block-start: 0;
      translate: -50% 0;
    }

    &::after {
      inset-block: calc(${rem(DOT / 2)} - 0.5px) auto;
      inset-inline: 50% calc(-50% - var(--rail-gap));
      inline-size: auto;
      block-size: 1px;
    }
  }

  & ${Caption} {
    font-size: ${n > 0 ? "0.5rem" : "0.5625rem"};
    text-align: center;
  }

  ${tools(n)}
`;

/*
 * The highlight walks the pipeline: each stage (its dot and label, its
 * screens' accents and its captions) lights up in turn, then the next, and
 * after the last it starts over. Each stage is lit for STEP seconds.
 *
 * One clock for all of it: the Matrix animates --beat from 0 to STAGES,
 * and every stage works out its own glow from it. Separate animations per
 * element would drift apart: a screen that a container query hides and
 * shows again (display: none) restarts its animation, and ends up lit a
 * stage late. The Matrix itself is never hidden, so the clock never stops.
 */
const STEP = 1.4;
const beat = keyframes`
  from {
    --beat: 0;
  }

  to {
    --beat: ${STAGES};
  }
`;

/*
 * How lit a stage is at a point x of its own cycle (x = beat - stage): fades
 * in over the first 0.2 of a step, holds until 0.9, fades out by 1.2.
 */
const glowAt = (x: string) =>
  `clamp(0, min((${x}) / 0.2, (1.2 - (${x})) / 0.3), 1)`;
const GLOW = `max(${glowAt("var(--beat) - var(--i)")}, ${glowAt(
  `var(--beat) - var(--i) + ${STAGES}`,
)})`;
const mix = (lit: string, rest: string) =>
  `color-mix(in srgb, ${lit} calc(var(--k) * 100%), ${rest})`;

const steps = css`
  @media (prefers-reduced-motion: no-preference) {
    animation: ${beat} ${STAGES * STEP}s linear infinite;

    ${Array.from(
      { length: STAGES },
      (_, i) => css`
        & > [data-stage="${i}"] {
          --i: ${i};
        }
      `,
    )}

    & > ${Stage}, & > ${Cell} {
      --k: ${GLOW};
    }

    & > ${Stage} {
      color: ${mix("var(--scene-accent)", "var(--color-muted)")};
    }

    & > ${Stage}::before {
      background: currentcolor;
    }

    /* A screen's accent shapes draw in its --c (Mockup), here the cell's color. */
    & > ${Cell} {
      --c: currentcolor;

      color: ${mix("var(--scene-accent)", "var(--mk-bar2)")};
    }

    & > ${Cell} > ${Caption} {
      color: ${mix("var(--color-text)", "var(--color-muted)")};
    }
  }
`;

const fits = ({ width, height }: { width: number; height: number }) =>
  `(min-width: ${rem(width)}) and (min-height: ${rem(height)})`;

/*
 * The timeline always shows; the screens show as many per stage (3, 2 or
 * 1) as fit the diagram's box, in whichever layout fits more of them; with
 * none the tools are just names, and with no room for those either, just
 * the stages. Later rules win: more screens beat fewer, and at a tie the
 * layout that suits the page — rows beside the text (container "wide"),
 * columns under it — beats the other.
 */
export const Matrix = styled.div`
  display: grid;
  align-items: center;
  max-inline-size: 100%;

  ${steps}
  ${rowsLayout(0)}

  @media (orientation: portrait) {
    ${columnsLayout(TIMELINE)}
  }

  @container tall (min-height: ${rem(namesNeed)}) {
    ${columnsLayout(0)}
  }

  ${[1, 2, 3].map(
    (n) => css`
      /* stylelint-disable at-rule-prelude-no-invalid -- the queries are built from the sizes above */
      @container ${fits(rowsNeed(n))} {
        ${rowsLayout(n)}
      }

      @container ${fits(columnsNeed(n))} {
        ${columnsLayout(n)}
      }

      @container wide ${fits(rowsNeed(n))} {
        ${rowsLayout(n)}
      }
      /* stylelint-enable at-rule-prelude-no-invalid */
    `,
  )}
`;

/** The smallest box the diagram needs: the timeline alone, as columns. */
export const DIAGRAM_MIN_BLOCK = rem(COLUMNS.head);
