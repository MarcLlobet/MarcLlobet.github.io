"use client";

import styled, { keyframes } from "styled-components";
import { mono } from "../../styles";

/*
 * The site's only chrome: one fixed button in the top corner, on every page,
 * lined up with the content's start edge. No header bar above the page.
 */
export const Root = styled.nav`
  ${mono}
  position: fixed;
  z-index: 40;
  inset-block-start: max(var(--space-s), env(safe-area-inset-top, 0px));
  inset-inline-start: max(
    var(--space-gutter),
    env(safe-area-inset-left, 0px),
    calc((100% - var(--page-max)) / 2 + var(--space-gutter))
  );
`;

export const Toggle = styled.button`
  ${mono}
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  min-block-size: var(--tap-target);
  padding-block: 0.375rem;
  padding-inline: 0.5rem 0.875rem;
  background: var(--color-bg);
  border: 1px solid var(--color-line);
  color: var(--color-text);
  cursor: pointer;
  transition: border-color 0.3s;

  /* The box is the affordance; no hover-wipe line under it */
  &::after {
    content: none;
  }

  &:hover,
  &[aria-expanded="true"] {
    border-color: var(--color-line-strong);
  }
`;

export const Where = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  color: var(--color-text);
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

const unfold = keyframes`
  from {
    clip-path: inset(0 100% 100% 0);
  }

  to {
    clip-path: inset(0);
  }
`;

/*
 * The menu, unfolding from the button's corner: the same index on every
 * page (sections and projects), then the design page and the theme.
 */
export const Panel = styled.div`
  position: absolute;
  inset-block-start: calc(100% + var(--space-3xs));
  inset-inline-start: 0;
  min-inline-size: 16rem;
  max-block-size: calc(100svh - var(--tap-target) - 3rem);
  overflow-block: auto;
  padding-block: 0.5rem;
  background: var(--color-bg);
  border: 1px solid var(--color-line-strong);
  box-shadow: 0 1.5rem 3rem -1.5rem var(--color-bg);
  transform-origin: 0 0;
  animation: ${unfold} 0.45s cubic-bezier(0.2, 0.8, 0.2, 1);

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }

  &:not([data-open]) {
    display: none;
  }

  ul,
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  ol ol {
    padding-inline-start: 1rem;
  }

  a,
  button {
    ${mono}
    display: flex;
    align-items: center;
    gap: 0.75rem;
    inline-size: 100%;
    min-block-size: 2.25rem;
    padding-block: 0;
    padding-inline: 1rem;
    background: none;
    border: none;
    color: var(--color-muted);
    text-align: start;
    cursor: pointer;
  }

  a::after,
  button::after {
    inset-inline: 1rem;
    inline-size: auto;
  }

  /*
   * Where you are: full ink, and a small accent pointer at the far end of
   * the row (a triangle, pointing back at the name). No underline: that
   * stays the hover and focus gesture.
   */
  a[aria-current="true"] {
    color: var(--color-text);
  }

  a[aria-current="true"]::before {
    content: "";
    order: 1;
    flex: none;
    margin-inline-start: auto;
    inline-size: 0.4375rem;
    block-size: 0.5rem;
    background: var(--accent-1);
    clip-path: polygon(0 50%, 100% 0, 100% 100%);
  }

  a[aria-current="true"]:dir(rtl)::before {
    clip-path: polygon(100% 50%, 0 0, 0 100%);
  }
`;

export const Divider = styled.hr`
  margin-block: 0.5rem;
  margin-inline: 1rem;
  border: none;
  border-block-start: 1px solid var(--color-line);
`;

export const Dot = styled.span<{ $accent: string }>`
  inline-size: 0.5rem;
  block-size: 0.5rem;
  background: ${({ $accent }) => $accent};
`;

/* The theme switch's state, read out and shown: Dark / Light */
export const State = styled.span`
  margin-inline-start: auto;
  color: var(--color-text);
`;
