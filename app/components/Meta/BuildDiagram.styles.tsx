"use client";

import styled, { css } from "styled-components";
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
 * Where the section has no room for 15 screens (a phone in landscape, or a
 * short phone in portrait), they're hidden and each tool is just its name:
 * the stages and the rail stay.
 */
const COMPACT =
  "(orientation: landscape) and (max-height: 28rem), (orientation: portrait) and (max-height: 50rem)";

/*
 * Landscape: one row per stage, its label then its three tools. Portrait:
 * the same matrix transposed, one column per stage with its label on top.
 * Screens are sized from the viewport so all five stages fit the section.
 */
export const Matrix = styled.div`
  --gap: 0.625rem;
  --frame-max: calc(clamp(2.75rem, calc((100svh - 17rem) / 5), 5.5rem) * 4 / 3);
  display: grid;
  grid-template-columns: auto repeat(3, minmax(0, var(--frame-max)));
  grid-template-rows: repeat(5, auto);
  gap: var(--gap);
  align-items: center;
  inline-size: min(100%, calc(3 * var(--frame-max) + 3 * var(--gap) + 6rem));

  @media (orientation: portrait) {
    --gap: 0.375rem;
    --frame-max: 6rem;
    grid-template-columns: repeat(5, minmax(0, var(--frame-max)));
    grid-template-rows: auto repeat(3, auto);
    row-gap: 0.5rem;
    inline-size: min(100%, calc(5 * var(--frame-max) + 4 * var(--gap)));
  }

  @media ${COMPACT} {
    --gap: 0.375rem;
    row-gap: 0.25rem;
  }
`;

const RAIL = "var(--color-line-strong)";

/*
 * A stage's name on the rail: a dot per stage and a line on to the next
 * one, down the label column (landscape) or along the label row (portrait).
 */
export const Stage = styled.span<{ $stage: number; $last: boolean }>`
  ${mono}
  position: relative;
  grid-row: ${({ $stage }) => $stage + 1};
  grid-column: 1;
  align-self: stretch;
  display: flex;
  align-items: center;
  padding-inline: 1rem 0.5rem;
  font-size: 0.6875rem;
  color: var(--color-text);

  &::before {
    content: "";
    position: absolute;
    inset-inline-start: 0;
    inset-block-start: 50%;
    inline-size: 0.4375rem;
    block-size: 0.4375rem;
    border-radius: 50%;
    background: var(--color-accent);
    translate: 0 -50%;
  }

  ${({ $last }) =>
    !$last &&
    css`
      &::after {
        content: "";
        position: absolute;
        inset-inline-start: calc(0.4375rem / 2 - 0.5px);
        inset-block: 50% calc(-50% - var(--gap));
        inline-size: 1px;
        background: ${RAIL};
      }
    `}

  @media (orientation: portrait) {
    grid-row: 1;
    grid-column: ${({ $stage }) => $stage + 1};
    padding-block: 1rem 0;
    padding-inline: 0;
    justify-content: center;
    font-size: 0.5625rem;

    &::before {
      inset-inline-start: 50%;
      inset-block-start: 0;
      translate: -50% 0;
    }

    &::after {
      inset-block: calc(0.4375rem / 2 - 0.5px) auto;
      inset-inline: 50% calc(-50% - var(--gap));
      inline-size: auto;
      block-size: 1px;
    }
  }
`;

export const Cell = styled.div<{ $stage: number; $tool: number }>`
  grid-row: ${({ $stage }) => $stage + 1};
  grid-column: ${({ $tool }) => $tool + 2};
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-inline-size: 0;

  @media (orientation: portrait) {
    grid-row: ${({ $tool }) => $tool + 2};
    grid-column: ${({ $stage }) => $stage + 1};
  }
`;

/* The same bordered window a project's own mockup sits in. */
export const Frame = styled.div`
  position: relative;
  inline-size: 100%;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border-radius: 0.375rem;
  border: 1px solid var(--color-line-strong);

  @media ${COMPACT} {
    display: none;
  }
`;

export const Caption = styled.span`
  ${mono}
  font-size: 0.5625rem;
  color: var(--color-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  @media (orientation: portrait) {
    font-size: 0.5rem;
    letter-spacing: 0.02em;
    text-align: center;
  }

  @media ${COMPACT} {
    font-size: 0.625rem;
  }
`;
