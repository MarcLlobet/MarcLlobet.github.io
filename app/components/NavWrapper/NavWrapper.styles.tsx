"use client";

import styled from "styled-components";
import { mono, visuallyHidden } from "../../styles";

/* Narrow, or held upright: the theme toggle swaps its text for an icon
 * (see ThemeIcon/ThemeText). Never the Design link: it keeps its name. */
const COMPACT_NAV = "(orientation: portrait), (max-width: 640px)";

/* Lands in Header's right grid track — links that leave the current page. */
export const RightNav = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.75rem;
  align-items: center;
  justify-content: flex-end;
`;

/* Text by default, visually hidden under COMPACT_NAV once ThemeIcon
 * (below) is there to read instead. */
export const ThemeText = styled.span`
  @media ${COMPACT_NAV} {
    ${visuallyHidden}
  }
`;

/* Sun/moon, drawn rather than an icon font — hidden until COMPACT_NAV,
 * where it replaces ThemeText. aria-hidden in the markup: ThemeText (or a
 * screen reader's own name for the button) is still the real label. */
export const ThemeIcon = styled.svg`
  display: none;
  inline-size: 1.125rem;
  block-size: 1.125rem;

  @media ${COMPACT_NAV} {
    display: block;
  }
`;

export const Button = styled.button`
  ${mono}
  display: inline-flex;
  align-items: center;
  min-block-size: var(--tap-target);
  padding: 0;
  background: none;
  border: none;
  appearance: none;
  cursor: pointer;
  font-weight: 400;
  line-height: 1;
  color: var(--color-text);

  /* The wipe-line reads fine under "Theme" the text (desktop) — under the
   * sun/moon icon it replaces (COMPACT_NAV), there's no word for it to run
   * under, so it's suppressed the same way the dots above suppress it. */
  &:has(${ThemeIcon}) {
    @media ${COMPACT_NAV} {
      &::after {
        content: none;
      }
    }
  }
`;
