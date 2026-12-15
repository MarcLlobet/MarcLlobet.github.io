"use client";

import { useEffect } from "react";
import { hasModifier, isDesktop, isTypingTarget } from "./keyTargets";

const STEP_KEYS = new Set(["ArrowDown", "ArrowUp"]);

/**
 * Screen-by-screen keyboard navigation for the home page (see
 * screenStepsRuntime), loaded only when it can be used: on a desktop, and
 * only once someone presses a key. A phone never loads it, and nor does a
 * visit that only scrolls or clicks. The mouse wheel and trackpad scroll
 * freely: nothing here snaps.
 *
 * The key that triggers the load isn't lost: an arrow key's own scroll is
 * held back right away, and the module acts on that same key as soon as it
 * arrives.
 */
export const useScreenSteps = (ids: string[]) => {
  const key = ids.join(",");

  useEffect(() => {
    if (!isDesktop()) return;

    let cancelled = false;
    let stop: (() => void) | null = null;

    const load = (event: KeyboardEvent) => {
      if (
        hasModifier(event) ||
        isTypingTarget(event.target) ||
        event.defaultPrevented
      )
        return;
      if (!STEP_KEYS.has(event.key) && event.key !== "Enter") return;
      window.removeEventListener("keydown", load);
      if (STEP_KEYS.has(event.key)) event.preventDefault();

      import("./screenStepsRuntime").then(({ startScreenSteps }) => {
        if (cancelled) return;
        stop = startScreenSteps(key.split(",").filter(Boolean), event);
      });
    };

    window.addEventListener("keydown", load);
    return () => {
      cancelled = true;
      window.removeEventListener("keydown", load);
      stop?.();
    };
  }, [key]);
};
