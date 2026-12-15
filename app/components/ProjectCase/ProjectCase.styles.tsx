"use client";

import styled from "styled-components";
import { mono } from "../../styles";

const TWO_COLUMNS =
  "(min-width: 900px), (min-width: 600px) and (orientation: landscape)";
const WIDE = "(min-width: 1100px)";

/*
 * One project: its name with the counter and languages beside it, then the
 * frame and the text. As tall as its content, not pinned to one screen: the
 * frame keeps its own proportions and the text never gets cut short.
 * --p (reveal) and --q (mockup build) go from 0 to 1 as the project scrolls
 * in; the scene sets them.
 */
export const Case = styled.section<{ $accent: string }>`
  --c: ${({ $accent }) => $accent};
  --p: 1;
  display: flex;
  flex-direction: column;
  border-block-start: 1px solid var(--color-line);
  padding-block: clamp(var(--space-l), 9svh, 6rem) var(--space-section);
  scroll-margin-block-start: var(--nav-block-size);
`;

/* The name and, on its baseline at the end side, the counter and languages. */
export const Head = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: last baseline;
  gap: var(--space-xs) var(--space-l);
  margin-block-end: var(--space-head-end);
`;

export const Meta = styled.div`
  ${mono}
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.375rem;
  color: var(--color-muted);

  @media (max-width: 560px) {
    flex-basis: 100%;
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
  }
`;

export const Index = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
`;

export const Dot = styled.span`
  display: inline-block;
  inline-size: 0.625rem;
  block-size: 0.625rem;
  background: var(--c);
`;

/* A dot never starts a line: it is glued to the word before it, and it always shows. */
export const Languages = styled.span`
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.25rem;

  span:not(:first-child)::before {
    content: "· ";
  }
`;

export const Name = styled.h2`
  margin: 0;
  padding-block: 0;
  font-family: var(--font-sans);
  font-size: var(--text-project);
  line-height: 0.9;
  font-weight: 500;
  letter-spacing: -0.02em;
  color: var(--color-heading);
  overflow-wrap: anywhere;
  text-wrap: balance;
  text-align: start;
  transform: translateX(calc((1 - var(--p)) * 7%));
  opacity: calc(0.25 + var(--p) * 0.75);
`;

export const Body = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-l) clamp(2rem, 5vw, 5rem);
  align-items: end;

  @media ${TWO_COLUMNS} {
    grid-template-columns: repeat(12, minmax(0, 1fr));
  }
`;

/*
 * Every project lays out the same way: frame on the start side, text on the
 * end side. The frame is one thin line in the project's colour, the same on
 * all four sides; the mockup fills everything inside it.
 */
export const Frame = styled.a`
  /* The frame's own line is its border, not the global link underline */
  &::after {
    content: none;
  }

  position: relative;
  display: block;
  inline-size: 100%;
  aspect-ratio: 16 / 10;
  max-block-size: 68svh;
  overflow: hidden;
  border: 1px solid var(--c);
  background: var(--mk-surf);
  clip-path: inset(
    calc((1 - var(--p)) * 46%) calc((1 - var(--p)) * 3%) round 2px
  );

  @media ${TWO_COLUMNS} {
    grid-row: 1;
    grid-column: 1 / span 7;
    justify-self: start;
  }
`;

export const Shot = styled.div`
  position: absolute;
  inset: 0;
  overflow: hidden;
  transform: scale(calc(1.16 - var(--p) * 0.16));
  transform-origin: 50% 0;
`;

export const Text = styled.div`
  display: flex;
  flex-direction: column;
  gap: clamp(0.75rem, 2.5svh, 1.375rem);
  min-inline-size: 0;
  /* The counter floats over the bottom start: the links stay clear of it */
  padding-block-end: calc(2.5rem + env(safe-area-inset-bottom, 0px));

  @media ${TWO_COLUMNS} {
    grid-row: 1;
    grid-column: 8 / span 5;
    padding-block-end: 0;
  }

  @media ${WIDE} {
    grid-column: 9 / span 4;
  }
`;

export const Tagline = styled.p`
  font-size: clamp(1.25rem, 1.9vw, 1.75rem);
  line-height: 1.15;
  letter-spacing: -0.02em;
  color: var(--color-heading);
  text-wrap: balance;
`;

export const Detail = styled.p`
  max-inline-size: 46ch;
  color: var(--color-muted);
`;

export const Links = styled.p`
  ${mono}
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.75rem;

  a {
    display: inline-flex;
    align-items: center;
    min-block-size: var(--tap-target);
    color: var(--color-text);
    --line: var(--c);
  }
`;
