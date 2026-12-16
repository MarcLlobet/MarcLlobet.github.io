"use client";

import styled, { keyframes } from "styled-components";
import { mono } from "../../styles";

/* Lines the button up with the page content's start edge, at any width */
const CORNER = `
  inset-block-start: max(var(--space-s), env(safe-area-inset-top, 0px));
  inset-inline-start: max(
    var(--space-gutter),
    env(safe-area-inset-left, 0px),
    calc((100% - var(--page-max)) / 2 + var(--space-gutter))
  );
`;

/* The site's only chrome: one fixed button in the top corner, on every page. */
export const Root = styled.nav`
  ${mono}
  position: fixed;
  z-index: 40;
  ${CORNER}
`;

/*
 * At rest only the triangle, on a small square of its own so it reads
 * against any page. Where you are opens out of the button itself on hover,
 * on keyboard focus, and for a moment whenever it changes ([data-peek]).
 */
export const Toggle = styled.button`
  ${mono}
  display: inline-flex;
  align-items: center;
  /*
   * A square at rest: the triangle (1.75rem) plus exact padding and the
   * 1px borders make tap-target (2.75rem) wide and tall. The padding is
   * fixed, not centring, so the triangle never moves when the label opens
   * beside it. Split 3:5 rather than evenly: the triangle's weight sits on
   * its right-hand beam, so it's optically centred a little left.
   */
  min-inline-size: var(--tap-target);
  block-size: var(--tap-target);
  padding-block: 0;
  padding-inline: calc(0.375rem - 1px) calc(0.625rem - 1px);
  background: var(--color-bg);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-m);
  color: var(--color-text);
  cursor: pointer;
  transition: border-color 0.3s;

  /* The box is the affordance; no hover-wipe line under it */
  &::after {
    content: none;
  }

  &:hover {
    border-color: var(--color-line-strong);
  }
`;

/* The label's room: closed to nothing at rest, opening to the right */
const SHOWN = `
  max-inline-size: 18rem;
  margin-inline-start: 0.75rem;
  padding-inline-end: 0.375rem;
  opacity: 1;
`;

export const Where = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  max-inline-size: 0;
  overflow: hidden;
  white-space: nowrap;
  opacity: 0;
  color: var(--color-text);
  transition:
    max-inline-size 0.4s cubic-bezier(0.2, 0.8, 0.2, 1),
    margin 0.4s cubic-bezier(0.2, 0.8, 0.2, 1),
    padding 0.4s cubic-bezier(0.2, 0.8, 0.2, 1),
    opacity 0.25s ease;

  ${Toggle}:hover > &,
  ${Toggle}:focus-visible > &,
  ${Toggle}[data-peek] > & {
    ${SHOWN}
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

/* Only while a project is on screen; folded away otherwise. */
export const Counter = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.375em;
  color: var(--color-muted);

  &:not([data-on]) {
    display: none;
  }
`;

export const Count = styled.span`
  display: inline-block;
  block-size: 1.3em;
  line-height: 1.3em;
  overflow: hidden;
  color: var(--color-text);
`;

export const Digits = styled.span`
  display: flex;
  flex-direction: column;
  transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
`;

const fadeIn = keyframes`
  from { opacity: 0; }
`;
const fadeOut = keyframes`
  to { opacity: 0; }
`;
const rise = keyframes`
  from { opacity: 0; transform: translateY(0.75rem); }
`;

/*
 * The menu over the whole page, the same on a phone and a desktop: a modal
 * dialog, its backdrop dimming and blurring the page so where you were still
 * shows through. The rows rise in one after another.
 */
export const Overlay = styled.dialog`
  position: fixed;
  inset: 0;
  inline-size: 100%;
  max-inline-size: none;
  block-size: 100%;
  max-block-size: none;
  margin: 0;
  padding-block: calc(var(--menu-clearance) + var(--space-l)) var(--space-xl);
  padding-inline: max(
    var(--space-gutter),
    calc((100% - var(--page-max)) / 2 + var(--space-gutter))
  );
  overflow-block: auto;
  overscroll-behavior: contain;
  border: none;
  background: transparent;
  color: var(--color-text);
  animation: ${fadeIn} 0.35s ease;

  &::backdrop {
    background: color-mix(in srgb, var(--color-bg) 86%, transparent);
    backdrop-filter: blur(14px);
    animation: ${fadeIn} 0.35s ease;
  }

  &[data-closing],
  &[data-closing]::backdrop {
    animation: ${fadeOut} 0.28s ease forwards;
  }

  /* No hover-wipe line in here: hovering brightens the words instead */
  a::after,
  button::after {
    content: none;
  }

  li {
    animation: ${rise} 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) both;
  }

  ${Array.from(
    { length: 14 },
    (_, i) => `
      li:nth-of-type(${i + 1}) { animation-delay: ${60 + i * 35}ms; }
    `,
  ).join("")}

  @media (prefers-reduced-motion: reduce) {
    &,
    &::backdrop,
    li {
      animation: none;
    }
  }
`;

/* Its own copy of the button, in exactly the same corner, and how to leave */
export const Bar = styled.div`
  ${mono}
  position: fixed;
  ${CORNER}
  inset-inline-end: max(
    var(--space-gutter),
    env(safe-area-inset-right, 0px),
    calc((100% - var(--page-max)) / 2 + var(--space-gutter))
  );
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-m);
`;

/* Close, said in words at the other end of the bar, with its key */
export const Close = styled.button`
  ${mono}
  display: inline-flex;
  align-items: center;
  gap: 0.625rem;
  min-block-size: var(--tap-target);
  padding-block: 0;
  padding-inline: 0.75rem;
  background: var(--color-bg);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-m);
  color: var(--color-muted);
  cursor: pointer;
  transition:
    color 0.3s,
    border-color 0.3s;

  &:hover {
    color: var(--color-heading);
    border-color: var(--color-line-strong);
  }
`;

const row = `
  position: relative;
  display: flex;
  align-items: baseline;
  gap: 0.75rem 1rem;
  inline-size: 100%;
  border-block-end: 1px solid var(--color-line);
  color: var(--color-muted);
  transition: color 0.3s;

  &:hover,
  &[aria-current="true"] {
    color: var(--color-heading);
  }

  /* Where you are: a small accent pointer at the far end of the row */
  &[aria-current="true"]::before {
    content: "";
    order: 1;
    flex: none;
    align-self: center;
    margin-inline-start: auto;
    inline-size: 0.5625rem;
    block-size: 0.625rem;
    background: var(--accent-1);
    clip-path: polygon(0 50%, 100% 0, 100% 100%);
  }

  &[aria-current="true"]:dir(rtl)::before {
    clip-path: polygon(100% 50%, 0 0, 0 100%);
  }
`;

export const Sections = styled.ol`
  list-style: none;
  margin: 0;
  padding: 0;
  max-inline-size: 60rem;
  border-block-start: 1px solid var(--color-line);
`;

/* A section: in the display face, a step below a section title */
export const Section = styled.a`
  ${row}
  padding-block: clamp(0.5rem, 1.6svh, 1rem);
  font-family: var(--font-sans);
  font-size: clamp(1.75rem, min(5vw, 6svh), 3.25rem);
  text-transform: none;
  line-height: 1;
  font-weight: 500;
  letter-spacing: -0.02em;
`;

export const Projects = styled.ol`
  list-style: none;
  margin: 0;
  padding-block: 0.25rem 0.5rem;
  padding-inline: 0;
  border-block-end: 1px solid var(--color-line);
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
  column-gap: var(--space-l);
`;

export const Project = styled.a`
  ${row}
  ${mono}
  align-items: center;
  min-block-size: var(--tap-target);
  border-block-end: none;
`;

export const Dot = styled.span<{ $accent: string }>`
  flex: none;
  inline-size: 0.5rem;
  block-size: 0.5rem;
  background: ${({ $accent }) => $accent};
`;

/* The design page and the theme, small, after the index */
export const Extras = styled.ul`
  ${mono}
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 0 var(--space-l);
  margin: 0;
  margin-block-start: var(--space-l);
  padding: 0;

  a,
  button {
    ${mono}
    display: inline-flex;
    align-items: center;
    gap: 0.75rem;
    min-block-size: var(--tap-target);
    padding: 0;
    background: none;
    border: none;
    color: var(--color-muted);
    cursor: pointer;
    transition: color 0.3s;
  }

  a:hover,
  button:hover,
  a[aria-current="true"] {
    color: var(--color-heading);
  }
`;

/* The theme switch's state, shown: On / Off */
export const State = styled.span`
  color: var(--color-muted);
`;
