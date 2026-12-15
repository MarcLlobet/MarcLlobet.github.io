"use client";

import styled from "styled-components";
import { mono } from "../../styles";

/*
 * The one "you are here" on the home page, always in the same corner. Its
 * start holds the impossible triangle once it has flown down from the hero
 * (ScrollScene reads this box to aim it), then the section in view, and the
 * project counter while the projects are on screen. Pressed, it opens the
 * whole page as an index above itself.
 */
export const Root = styled.nav`
  ${mono}
  position: fixed;
  z-index: 30;
  inset-inline-start: max(1rem, env(safe-area-inset-left, 0px));
  inset-block-end: calc(1rem + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column-reverse;
  align-items: flex-start;
  gap: 0.5rem;
`;

export const Toggle = styled.button`
  ${mono}
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-block-size: 3rem;
  padding-block: 0.5rem;
  /* Widens to hold the triangle as it flies in (--dock, set by ScrollScene) */
  padding-inline: calc(0.875rem + var(--dock, 0) * 3.125rem) 0.875rem;
  background: var(--color-bg);
  border: 1px solid var(--color-line);
  color: var(--color-text);
  cursor: pointer;
  transition: border-color 0.3s;

  &::after {
    content: none;
  }

  &:hover,
  &[aria-expanded="true"] {
    border-color: var(--color-line-strong);
  }
`;

export const Where = styled.span`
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

/* A plus that turns into a cross while the index is open. */
export const Plus = styled.span`
  position: relative;
  inline-size: 0.625rem;
  block-size: 0.625rem;
  transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);

  &::before,
  &::after {
    content: "";
    position: absolute;
    inset-block-start: 50%;
    inset-inline: 0;
    block-size: 1px;
    background: currentcolor;
  }

  &::after {
    transform: rotate(90deg);
  }

  [aria-expanded="true"] > & {
    transform: rotate(45deg);
  }
`;

export const Panel = styled.div`
  min-inline-size: 16rem;
  max-block-size: calc(100svh - var(--nav-block-size) - 6rem);
  overflow-block: auto;
  padding-block: 0.5rem;
  background: var(--color-bg);
  border: 1px solid var(--color-line-strong);

  &:not([data-open]) {
    display: none;
  }

  ol {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  a {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    min-block-size: 2.25rem;
    padding-inline: 1rem;
    color: var(--color-muted);
  }

  a::after {
    inset-inline: 1rem;
    inline-size: auto;
  }

  a[aria-current="true"] {
    color: var(--color-text);
  }

  a[aria-current="true"]::after {
    transform: scaleX(1);
  }

  ol ol {
    padding-inline-start: 1rem;
  }
`;

/* The six projects, under Projects: numbered, each with its own colour. */
export const Projects = styled.ol``;

export const Dot = styled.span<{ $accent: string }>`
  inline-size: 0.5rem;
  block-size: 0.5rem;
  background: ${({ $accent }) => $accent};
`;
