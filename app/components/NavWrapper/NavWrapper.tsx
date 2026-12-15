"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { RightNav, Button, ThemeIcon, ThemeText } from "./NavWrapper.styles";
import { setTransitionOrigin } from "../../utils/pageTransition";
import { toggleTheme, useIsLightTheme } from "../../utils/theme";
import { useCopy } from "../../utils/copy";

const isModifiedClick = (event: MouseEvent) =>
  event.button !== 0 ||
  event.metaKey ||
  event.ctrlKey ||
  event.shiftKey ||
  event.altKey;

/** Records where a nav link was clicked, so the next page's reveal grows from there. */
const recordOrigin = (event: MouseEvent<HTMLAnchorElement>) => {
  if (isModifiedClick(event)) return; // a new tab doesn't need a transition
  setTransitionOrigin(event.currentTarget);
};

/* Sun (light theme active) or moon (dark) — Feather Icons' own paths, the
 * same thin-stroke drawn-not-iconfont style as the rest of the site. */
const ThemeGlyph = ({ isLight }: { isLight: boolean }) => (
  <ThemeIcon
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {isLight ? (
      <>
        <circle cx="12" cy="12" r="5" />
        <line x1="12" y1="1" x2="12" y2="3" />
        <line x1="12" y1="21" x2="12" y2="23" />
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
        <line x1="1" y1="12" x2="3" y2="12" />
        <line x1="21" y1="12" x2="23" y2="12" />
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
      </>
    ) : (
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    )}
  </ThemeIcon>
);

/**
 * Lives in the root layout, so it's never remounted between pages — every
 * link here is a real, basePath-aware next/link; PageReveal (also in the
 * layout) plays the actual page-to-page transition. Only what leaves the
 * page or changes it: the theme and the design page. Where you are on the
 * home page, and the way around it, is the Locator's job.
 */
export const NavWrapper = () => {
  const isLight = useIsLightTheme();
  const { t } = useCopy();

  return (
    <>
      <RightNav>
        <Button type="button" onClick={toggleTheme} aria-pressed={isLight}>
          <ThemeGlyph isLight={isLight} />
          <ThemeText>{t("nav.theme")}</ThemeText>
        </Button>
        <Button as={Link} href="/design" onClick={recordOrigin}>
          {t("nav.design")}
        </Button>
      </RightNav>
    </>
  );
};
