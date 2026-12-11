"use client";

import { useEffect, useRef } from "react";

/**
 * Preloads `url` (a project's real screenshot, only ever shown on its own
 * page) the moment the returned ref's element scrolls into view — the same
 * just-in-time timing next/link already uses to prefetch that page's own
 * route, so by the time someone actually clicks through, both the route
 * and its hero image are already warm. Fires once per element; a card
 * scrolled past and back doesn't re-fetch it.
 */
export const useImagePreload = <T extends HTMLElement>(
  url: string | undefined,
) => {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!url || !el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        const image = new Image();
        image.src = url;
        observer.disconnect();
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [url]);

  return ref;
};
