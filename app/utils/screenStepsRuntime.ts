import { nearestStop, stepTarget, stopAt, stopPositions } from "./screenSteps";
import { hasModifier, isInteractiveTarget, isTypingTarget } from "./keyTargets";

/** Where scrollend isn't supported: a scroll is over after this much quiet. */
const SCROLL_QUIET_MS = 150;
/** Enter opens the project whose stop is within this share of a screen. */
const ENTER_REACH_RATIO = 0.25;

const STEP_ATTR = "data-step";
const ADDED_TABINDEX_ATTR = "data-step-tabindex";
const ACTIVE_ATTR = "data-screen-steps";

/**
 * Screen-by-screen navigation for the home page, mostly for the keyboard:
 *
 * - ↓ / ↑ go to the next / previous screen of `ids` (hero, each project,
 *   then the sections after them), one viewport at a time inside anything
 *   taller than the screen. Focus follows, so Tab carries on from there and
 *   a screen reader announces the section.
 * - Enter, on a project's screen, opens that project (the same link the
 *   frame is, so the page transition grows from the frame).
 *
 * A mouse wheel or trackpad is never touched: it scrolls freely. The stops
 * come from offsetTop, which useOverlapStack's pinning transforms never move.
 */
export const startScreenSteps = (
  ids: string[],
  first: KeyboardEvent,
): (() => void) => {
  const elements = ids
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => el !== null);
  if (elements.length === 0) return () => {};

  /* Lets the page's keyboard hint show that the keys now work. */
  document.documentElement.setAttribute(ACTIVE_ATTR, "");

  /* Focusable from script only (tabindex=-1): never an extra Tab stop. */
  elements.forEach((el) => {
    el.setAttribute(STEP_ATTR, "");
    if (!el.hasAttribute("tabindex")) {
      el.setAttribute("tabindex", "-1");
      el.setAttribute(ADDED_TABINDEX_ATTR, "");
    }
  });

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const headerHeight = () =>
    document.querySelector<HTMLElement>("body header")?.offsetHeight ?? 0;
  const screen = () => window.innerHeight - headerHeight();
  const stops = () =>
    stopPositions(
      elements,
      headerHeight(),
      document.documentElement.scrollHeight - window.innerHeight,
    );

  /* The scroll this hook started, if it's still on its way. */
  let pending: { top: number; fromKeys: boolean } | null = null;

  const focusStopAt = (y: number) => {
    const index = stopAt(stops(), y);
    if (index !== -1) elements[index].focus({ preventScroll: true });
  };

  const go = (top: number, fromKeys: boolean) => {
    if (Math.abs(window.scrollY - top) < 1) {
      pending = null;
      if (fromKeys) focusStopAt(top);
      return;
    }
    pending = { top, fromKeys };
    window.scrollTo({
      top,
      behavior: reducedMotion.matches ? "instant" : "smooth",
    });
  };

  /* A step's scroll is over: focus the screen it landed on. */
  const settle = () => {
    if (!pending) return;
    const { fromKeys } = pending;
    pending = null;
    if (fromKeys) focusStopAt(window.scrollY);
  };

  /* The user took over: whatever was being scrolled to is cancelled. */
  const onWheel = () => {
    pending = null;
  };

  const hasScrollEnd = "onscrollend" in window;
  let quiet = 0;
  const onScroll = () => {
    window.clearTimeout(quiet);
    quiet = window.setTimeout(settle, SCROLL_QUIET_MS);
  };

  const onKeyDown = (event: KeyboardEvent, replayed = false) => {
    if (
      (event.defaultPrevented && !replayed) ||
      hasModifier(event) ||
      isTypingTarget(event.target)
    )
      return;

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (!replayed) event.preventDefault();
      const from = pending?.top ?? window.scrollY;
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const target = stepTarget(stops(), from, direction, screen());
      if (target !== from) go(target, true);
      return;
    }

    if (event.key === "Enter" && !isInteractiveTarget(event.target)) {
      const all = stops();
      const y = pending?.top ?? window.scrollY;
      const index = nearestStop(all, y);
      if (Math.abs(all[index] - y) > screen() * ENTER_REACH_RATIO) return;
      const frame = elements[index].querySelector<HTMLElement>("[data-frame]");
      if (!frame) return;
      event.preventDefault();
      frame.click();
    }
  };

  const onKey = (event: KeyboardEvent) => onKeyDown(event);
  window.addEventListener("keydown", onKey);
  window.addEventListener("wheel", onWheel, { passive: true });
  if (hasScrollEnd) window.addEventListener("scrollend", settle);
  else window.addEventListener("scroll", onScroll, { passive: true });

  /* Act on the very key that loaded this module, as if it had been here all along. */
  onKeyDown(first, true);

  return () => {
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("scrollend", settle);
    window.removeEventListener("scroll", onScroll);
    window.clearTimeout(quiet);
    document.documentElement.removeAttribute(ACTIVE_ATTR);
    elements.forEach((el) => {
      el.removeAttribute(STEP_ATTR);
      if (el.hasAttribute(ADDED_TABINDEX_ATTR)) {
        el.removeAttribute("tabindex");
        el.removeAttribute(ADDED_TABINDEX_ATTR);
      }
    });
  };
};
