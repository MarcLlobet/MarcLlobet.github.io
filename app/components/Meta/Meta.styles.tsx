"use client";

import styled from "styled-components";
import { mono } from "../../styles";
import { DIAGRAM_MIN_BLOCK } from "./BuildDiagram.styles";

/*
 * At least a screen, never squeezed into exactly one: the title row, then
 * the diagram and the text beside it with room around both. The
 * position/z-index/background/overlap that let this cover Archive's tail
 * end are applied in JS, by useOverlapStack.
 */
export const Section = styled.section`
  display: flex;
  flex-direction: column;
  min-block-size: calc(100svh - var(--nav-block-size));
  padding-block-end: var(--space-section);
  scroll-margin-block-start: var(--nav-block-size);
`;

export const Lead = styled.p`
  max-inline-size: 46ch;
  font-size: clamp(1.125rem, 1.6vw, 1.375rem);
  line-height: 1.35;
  letter-spacing: -0.01em;
  color: var(--color-heading);
  text-wrap: balance;
`;

export const Detail = styled.p`
  max-inline-size: 46ch;
  color: var(--color-muted);
  text-wrap: balance;
`;

/*
 * Landscape: the text on the start side, the diagram on the end side.
 * Portrait: the diagram, then the text. Named grid areas rearrange the two
 * without touching their DOM order.
 */
export const Layout = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  grid-template-areas: "desc diagram";
  align-items: center;
  gap: var(--space-xl) clamp(2rem, 6vw, 6rem);
  flex: 1;

  @media (orientation: portrait) {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: "diagram" "desc";
    align-content: start;
  }
`;

export const DescSlot = styled.div`
  grid-area: desc;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: clamp(0.5rem, 2svh, 1rem);
  min-inline-size: 0;
`;

/*
 * A size container: the diagram picks how many screens to show from this
 * box (BuildDiagram). Its height is a share of the screen, capped, rather
 * than whatever the rest of the section leaves, so the screens stay small
 * with air around them. The name tells the diagram which layout suits the
 * page at a tie.
 */
export const DiagramSlot = styled.div`
  grid-area: diagram;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-inline-size: 0;
  block-size: clamp(${DIAGRAM_MIN_BLOCK}, 64svh, 34rem);
  container-type: size;
  container-name: wide;

  @media (orientation: portrait) {
    align-items: flex-start;
    justify-content: flex-start;
    block-size: clamp(${DIAGRAM_MIN_BLOCK}, 46svh, 26rem);
    container-name: tall;
  }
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
  }
`;
